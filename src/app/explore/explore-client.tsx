"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Sparkles, X } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ServiceDetailSheet } from "@/components/services/service-detail-sheet";
import {
  ServiceIcon,
  ServiceThumbnail,
} from "@/components/services/service-visual";
import { buttonStyles } from "@/components/ui/button";
import { services, serviceGroups } from "@/lib/demo-data";
import { getRecommendations } from "@/lib/recommendations";
import { useDemo } from "@/lib/store";

export function ExploreClient() {
  const { customer } = useDemo();
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<(typeof serviceGroups)[number]>("All");
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    serviceParam,
  );
  const recommendations = useMemo(
    () => getRecommendations(customer),
    [customer],
  );
  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? null;

  const visibleServices = services.filter((service) => {
    const matchesGroup = group === "All" || service.group === group;
    const normalized = query.trim().toLowerCase();
    const matchesSearch =
      !normalized ||
      service.name.toLowerCase().includes(normalized) ||
      service.description.toLowerCase().includes(normalized) ||
      service.group.toLowerCase().includes(normalized);
    return matchesGroup && matchesSearch;
  });

  const selectedReason = selectedService
    ? recommendations.find(
        (recommendation) => recommendation.service.id === selectedService.id,
      )?.reason
    : undefined;

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Discover"
        title="Explore Services"
        subtitle="Search the demo catalogue or start with a service connected to your booking history."
      />

      <div className="mt-5 px-5">
        <div className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-mist px-4 focus-within:border-teal">
          <Search size={18} className="text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try AC, cleaning or plumbing"
            aria-label="Search services"
            className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink outline-none placeholder:text-ink-soft"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-paper text-muted"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5">
        {serviceGroups.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setGroup(item)}
            aria-pressed={group === item}
            className={
              group === item
                ? "shrink-0 rounded-full bg-ink px-3.5 py-2 text-[10px] font-bold text-paper"
                : "shrink-0 rounded-full border border-line bg-paper px-3.5 py-2 text-[10px] font-bold text-muted"
            }
          >
            {item}
          </button>
        ))}
      </div>

      {!query && group === "All" ? (
        <section className="mt-7">
          <div className="px-5">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-teal-dark" aria-hidden="true" />
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-teal-dark">
                From your booking history
              </p>
            </div>
            <h2 className="mt-1 text-[18px] font-extrabold tracking-[-0.025em] text-ink">
              Relevant to your home
            </h2>
            <p className="mt-1 text-[11px] leading-4 text-muted">
              Each reason uses only this demo customer’s own service history.
            </p>
          </div>
          <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
            {recommendations.map((recommendation) => (
              <button
                key={recommendation.service.id}
                type="button"
                onClick={() =>
                  setSelectedServiceId(recommendation.service.id)
                }
                className="w-[244px] shrink-0 rounded-[20px] border border-line bg-paper p-3 text-left transition-colors hover:border-muted-soft"
              >
                <div className="flex gap-3">
                  <ServiceThumbnail
                    service={recommendation.service}
                    className="h-[72px] w-[72px]"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[12px] font-extrabold leading-4 text-ink">
                      {recommendation.service.name}
                    </h3>
                    <p className="mt-1.5 text-[9px] leading-[14px] text-muted">
                      {recommendation.reason}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-7 px-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
              {group === "All" ? "All services" : group}
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              {visibleServices.length} sample service
              {visibleServices.length === 1 ? "" : "s"}
            </p>
          </div>
          <span className="rounded-full bg-mist px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
            Demo catalogue
          </span>
        </div>

        {visibleServices.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {visibleServices.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => setSelectedServiceId(service.id)}
                className="group rounded-[20px] border border-line bg-paper p-2.5 text-left transition-colors hover:border-muted-soft"
              >
                <ServiceThumbnail
                  service={service}
                  className="h-[104px] w-full rounded-[14px]"
                />
                <div className="mt-2.5 flex items-start gap-2">
                  <ServiceIcon service={service} size="sm" />
                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-[11px] font-extrabold leading-[15px] text-ink">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                      {service.group}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-muted-soft bg-mist px-5 py-10 text-center">
            <Search
              size={26}
              className="mx-auto text-muted-soft"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-[15px] font-extrabold text-ink">
              No demo services match
            </h2>
            <p className="mx-auto mt-1.5 max-w-[30ch] text-[11px] leading-4 text-muted">
              Try a shorter search or clear the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setGroup("All");
              }}
              className={buttonStyles("secondary", "sm") + " mt-4"}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <p className="mt-6 px-8 text-center text-[9px] leading-4 text-ink-soft">
        Recommendations explain their relevance using fictional booking
        history. They do not claim that a service is needed.
      </p>

      <ServiceDetailSheet
        service={selectedService}
        reason={selectedReason}
        onClose={() => setSelectedServiceId(null)}
      />
    </div>
  );
}
