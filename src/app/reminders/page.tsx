import { Suspense } from "react";
import { RemindersClient } from "./reminders-client";

export default function RemindersPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 pt-8">
          <div className="h-8 w-48 animate-pulse rounded-full bg-mist" />
          <div className="mt-4 h-5 w-64 animate-pulse rounded-full bg-mist" />
          <div className="mt-8 h-24 w-full animate-pulse rounded-2xl bg-mist" />
        </div>
      }
    >
      <RemindersClient />
    </Suspense>
  );
}
