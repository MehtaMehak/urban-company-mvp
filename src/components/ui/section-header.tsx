import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function SectionHeader({
  title,
  hint,
  actionLabel,
  actionHref,
}: {
  title: string;
  hint?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-[18px] font-extrabold leading-6 tracking-[-0.025em] text-ink">
          {title}
        </h2>
        {hint ? (
          <p className="mt-0.5 text-[11px] leading-4 text-muted">{hint}</p>
        ) : null}
      </div>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-teal-dark transition-colors hover:text-ink"
        >
          {actionLabel}
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function InlineNotice({
  children,
  icon,
}: {
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-mist px-3.5 py-3 text-[11px] leading-[17px] text-ink-soft">
      {icon ? <span className="mt-0.5 shrink-0 text-teal-dark">{icon}</span> : null}
      <p>{children}</p>
    </div>
  );
}
