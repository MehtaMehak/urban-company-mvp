import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export function buttonStyles(variant: Variant = "primary", size: Size = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
    size === "sm" ? "h-9 px-4 text-xs" : "h-11 px-5 text-[13px]",
    variant === "primary" &&
      "bg-ink text-paper hover:bg-ink-soft active:bg-ink",
    variant === "secondary" &&
      "border border-line bg-paper text-ink hover:border-muted-soft hover:bg-mist",
    variant === "ghost" && "bg-transparent text-ink hover:bg-mist",
    variant === "danger" &&
      "border border-[#e8c9c1] bg-[#fbf1ee] text-danger hover:bg-[#f7e8e4]",
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonStyles(variant, size), className)}
      {...props}
    />
  );
}
