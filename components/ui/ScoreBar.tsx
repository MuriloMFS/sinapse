import { cn } from "@/lib/cn";

interface ScoreBarProps {
  label: string;
  /** Valor de 0 a 1. */
  ratio: number;
  valueText?: string;
  barClassName?: string;
  className?: string;
}

export function ScoreBar({
  label,
  ratio,
  valueText,
  barClassName,
  className,
}: ScoreBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        {valueText ? (
          <span className="font-medium tabular-nums">{valueText}</span>
        ) : null}
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={cn(
            "h-full rounded-full bg-primary transition-[width] duration-200",
            barClassName
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
