import { Suspense } from "react";
import { ExploreClient } from "./explore-client";

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 pt-8">
          <div className="h-8 w-40 animate-pulse rounded-full bg-mist" />
          <div className="mt-4 h-5 w-64 animate-pulse rounded-full bg-mist" />
          <div className="mt-8 h-12 w-full animate-pulse rounded-2xl bg-mist" />
        </div>
      }
    >
      <ExploreClient />
    </Suspense>
  );
}
