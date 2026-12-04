import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref?: string;
  action?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  backHref,
  action,
}: PageHeaderProps) {
  return (
    <header className="px-5 pb-1 pt-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {backHref ? (
            <Link
              href={backHref}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back
            </Link>
          ) : null}
          {eyebrow ? (
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-dark">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.03em] text-ink text-balance">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-[40ch] text-[13px] leading-5 text-muted text-pretty">
              {subtitle}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0 pt-1">{action}</div> : null}
      </div>
    </header>
  );
}
