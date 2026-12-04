import { cn } from "@/lib/utils";

type Tone = "neutral" | "teal" | "sand" | "success" | "muted";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-mist text-ink-soft",
  teal: "border-[#c4e6e4] bg-teal-soft text-teal-dark",
  sand: "border-[#e1d5bf] bg-sand text-[#79623d]",
  success: "border-[#cfe4dc] bg-[#edf7f3] text-success",
  muted: "border-line bg-transparent text-muted",
};

export function StatusPill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
