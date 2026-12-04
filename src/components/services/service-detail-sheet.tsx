"use client";

import Image from "next/image";
import Link from "next/link";
import { BellPlus, Check, Info } from "lucide-react";
import type { Service } from "@/lib/types";
import { getReminderHref } from "@/lib/utils";
import { buttonStyles } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { ServiceIcon } from "./service-visual";

export function ServiceDetailSheet({
  service,
  reason,
  onClose,
}: {
  service: Service | null;
  reason?: string;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={Boolean(service)}
      onClose={onClose}
      title={service?.name ?? "Service details"}
      description={
        service
          ? `${service.group} · A sample service catalogue entry for this demo.`
          : undefined
      }
    >
      {service ? (
        <div className="space-y-5">
          <div className="relative h-44 overflow-hidden rounded-[22px] bg-mist-deep">
            <Image
              src={service.image}
              alt=""
              fill
              sizes="500px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-paper/95 px-2.5 py-1.5 text-[10px] font-bold text-ink shadow-sm backdrop-blur">
              <ServiceIcon service={service} size="sm" />
              {service.group}
            </div>
          </div>

          <p className="text-[13px] leading-5 text-ink-soft text-pretty">
            {service.description}
          </p>

          {reason ? (
            <div className="rounded-2xl border border-[#cce6e3] bg-teal-soft px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-teal-dark">
                Why you are seeing this
              </p>
              <p className="mt-1.5 text-[12px] leading-[18px] text-[#345e5c]">
                {reason}
              </p>
            </div>
          ) : null}

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              What this sample service covers
            </h3>
            <ul className="mt-3 space-y-2.5">
              {service.includes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[12px] leading-5 text-ink-soft"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal-dark">
                    <Check size={10} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-mist px-4 py-3 text-[11px] leading-[17px] text-ink-soft">
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              This prototype does not book services or contact professionals.
              You can add a personal reminder or explore related services.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className={buttonStyles("secondary")}
            >
              Close
            </button>
            <Link
              href={getReminderHref(service.id)}
              className={buttonStyles("primary")}
            >
              <BellPlus size={15} aria-hidden="true" />
              Add reminder
            </Link>
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
