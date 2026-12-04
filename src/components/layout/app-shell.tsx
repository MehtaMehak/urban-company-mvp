import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#e9e7e0]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[500px] flex-col bg-paper shadow-[0_0_70px_rgba(34,33,30,0.10)]">
        <main className="flex-1 pb-[calc(86px+env(safe-area-inset-bottom))]">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
