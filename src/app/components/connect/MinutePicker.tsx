import { MEETING_OPTIONS } from "./types";

interface MinutePickerProps {
  value: number;
  onChange: (minutes: number) => void;
  label: string;
}

/** Row of meeting lengths. Used by mentors (preferred length) and students (requested length). */
export function MinutePicker({ value, onChange, label }: MinutePickerProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {MEETING_OPTIONS.map((minutes) => (
        <button
          key={minutes}
          type="button"
          aria-pressed={value === minutes}
          onClick={() => onChange(minutes)}
          className={`border px-3 py-1.5 text-sm transition-colors ${
            value === minutes
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground/80 hover:border-primary"
          }`}
        >
          {minutes} min
        </button>
      ))}
    </div>
  );
}
