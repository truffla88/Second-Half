import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";

const FRAME_W = 240;
const FRAME_H = 300; // 4:5, same shape as the card photo
const OUT_W = 400;
const OUT_H = 500;

interface PhotoCropperProps {
  /** Object URL or data URL of the picture to crop. */
  src: string;
  onCancel: () => void;
  /** Receives the cropped picture as a JPEG data URL. */
  onDone: (dataUrl: string) => void;
}

/** Drag to reposition and use the slider to zoom. What's inside the frame is what lands on the card. */
export function PhotoCropper({ src, onCancel, onDone }: PhotoCropperProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // top-left of the image inside the frame
  const [error, setError] = useState("");

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      const base = Math.max(FRAME_W / img.width, FRAME_H / img.height);
      setSize({ w: img.width, h: img.height });
      setZoom(1);
      // Start centered horizontally and leaning to the top so faces stay in frame.
      setPos({ x: (FRAME_W - img.width * base) / 2, y: (FRAME_H - img.height * base) * 0.2 });
    };
    img.onerror = () => setError("Couldn't read that image.");
    img.src = src;
  }, [src]);

  const base = size ? Math.max(FRAME_W / size.w, FRAME_H / size.h) : 1;
  const scale = base * zoom;

  /** Keeps the image covering the whole frame. */
  const clamp = (x: number, y: number, s: number) => {
    if (!size) return { x, y };
    return {
      x: Math.min(0, Math.max(FRAME_W - size.w * s, x)),
      y: Math.min(0, Math.max(FRAME_H - size.h * s, y)),
    };
  };

  const changeZoom = (next: number) => {
    if (!size) return;
    const newScale = base * next;
    // Zoom around the center of the frame.
    const cx = (FRAME_W / 2 - pos.x) / scale;
    const cy = (FRAME_H / 2 - pos.y) / scale;
    setZoom(next);
    setPos(clamp(FRAME_W / 2 - cx * newScale, FRAME_H / 2 - cy * newScale, newScale));
  };

  const apply = () => {
    const img = imgRef.current;
    if (!img || !size) return;
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Couldn't process that image.");
      return;
    }
    ctx.drawImage(img, -pos.x / scale, -pos.y / scale, FRAME_W / scale, FRAME_H / scale, 0, 0, OUT_W, OUT_H);
    onDone(canvas.toDataURL("image/jpeg", 0.85));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Drag the picture to position it. Use the slider to zoom.</p>

      <div
        className="relative mx-auto touch-none select-none overflow-hidden bg-card-raised cursor-grab active:cursor-grabbing"
        style={{ width: FRAME_W, height: FRAME_H }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setPos(clamp(drag.current.ox + e.clientX - drag.current.x, drag.current.oy + e.clientY - drag.current.y, scale));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {size && (
          <img
            src={src}
            alt="Photo to crop"
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={{ left: pos.x, top: pos.y, width: size.w * scale, height: size.h * scale }}
          />
        )}
        <div className="pointer-events-none absolute inset-0 border border-white/60" />
      </div>

      <div className="mx-auto flex max-w-xs items-center gap-3">
        <span className="text-xs text-muted">Zoom</span>
        <input
          type="range"
          min={1}
          max={4}
          step={0.01}
          value={zoom}
          onChange={(e) => changeZoom(Number(e.target.value))}
          className="flex-1"
          aria-label="Zoom"
        />
      </div>

      {error && <p className="text-center text-xs text-destructive">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="button" size="sm" onClick={apply} disabled={!size}>Use this crop</Button>
      </div>
    </div>
  );
}
