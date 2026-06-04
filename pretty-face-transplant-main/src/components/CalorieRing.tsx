import { useMemo } from "react";

interface Props {
  consumed: number;
  limit: number;
  burned: number;
  size?: number;
}

const CalorieRing = ({ consumed, limit, burned, size = 220 }: Props) => {
  const pct = useMemo(() => Math.max(0, Math.min(1, consumed / Math.max(1, limit))), [
    consumed,
    limit,
  ]);
  const stroke = 14;
  const r = size / 2 - stroke;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  const remaining = Math.max(0, limit - consumed + burned);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--primary-glow))" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="hsl(var(--secondary))"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            Remaining
          </p>
          <p className="text-4xl font-extrabold tracking-tight">
            {remaining.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">of {limit.toLocaleString()} kcal</p>
        </div>
      </div>
    </div>
  );
};

export default CalorieRing;
