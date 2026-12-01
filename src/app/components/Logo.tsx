import "./logo.css";
import secondHalfMark from "@/assets/second-half-mark.jpeg";

export type LogoTheme = "auto" | "light" | "dark";

interface LogoProps {
  size?: number;
  theme?: LogoTheme;
  showWordmark?: boolean;
  className?: string;
}

export function Logo({
  size = 40,
  theme = "auto",
  showWordmark = true,
  className = "",
}: LogoProps) {
  return (
    <span
      className={`sh-logo inline-flex items-center gap-3 ${className}`}
      data-logo-theme={theme === "auto" ? undefined : theme}
    >
      <img
        src={secondHalfMark}
        alt={showWordmark ? "" : "Second Half"}
        aria-hidden={showWordmark ? true : undefined}
        className="rounded-md object-contain"
        style={{ width: size, height: size }}
      />
      {showWordmark && (
        <span
          style={{
            color: "var(--logo-word)",
            fontFamily: "Anton, Impact, system-ui, sans-serif",
            fontSize: size * 0.55,
            fontWeight: 400,
            letterSpacing: "0.03em",
            lineHeight: 1,
            textTransform: "uppercase",
          }}
        >
          Second <span style={{ color: "#36a3dc" }}>Half</span>
        </span>
      )}
    </span>
  );
}

export function LogoIcon(props: Omit<LogoProps, "showWordmark">) {
  return <Logo {...props} showWordmark={false} />;
}
