import Image from "next/image";
import {
  Armchair,
  Bath,
  Bug,
  Droplets,
  Paintbrush,
  Sparkles,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Service, ServiceIcon } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap: Record<ServiceIcon, LucideIcon> = {
  wind: Wind,
  sparkles: Sparkles,
  sofa: Armchair,
  bath: Bath,
  droplets: Droplets,
  zap: Zap,
  wrench: Wrench,
  paint: Paintbrush,
  bug: Bug,
};

const groupStyles: Record<Service["group"], string> = {
  Cleaning: "bg-teal-soft text-teal-dark",
  "Home systems": "bg-sand text-[#7a6030]",
  Repairs: "bg-[#eef0e7] text-[#56613b]",
  "Home refresh": "bg-[#f3ebe7] text-[#835644]",
};

export function ServiceIcon({
  service,
  size = "md",
}: {
  service: Service;
  size?: "sm" | "md";
}) {
  const Icon = iconMap[service.icon];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl",
        groupStyles[service.group],
        size === "sm" ? "h-9 w-9" : "h-11 w-11",
      )}
    >
      <Icon size={size === "sm" ? 17 : 20} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export function ServiceThumbnail({
  service,
  className,
  priority = false,
}: {
  service: Service;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-2xl bg-mist-deep",
        className,
      )}
    >
      <Image
        src={service.image}
        alt=""
        fill
        priority={priority}
        sizes="(max-width: 500px) 40vw, 200px"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-ink/5" />
    </div>
  );
}
