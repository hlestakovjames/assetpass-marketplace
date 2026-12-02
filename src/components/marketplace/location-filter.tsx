"use client";

import { useEffect, useState } from "react";

type Region = {
  id: string;
  countryCode: string;
  name: string;
  regionType: string;
  isVerified: boolean;
};

type LocationFilterProps = {
  defaultValue: string;
};

export function LocationFilter({ defaultValue }: LocationFilterProps) {
  const [regions, setRegions] = useState<Region[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "empty" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRegions() {
      try {
        const response = await fetch("/api/v1/locations/countries/KE/regions", {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Location lookup failed.");
        const payload: unknown = await response.json();
        if (!Array.isArray(payload)) throw new Error("Invalid location response.");
        const verified = payload.filter((item): item is Region =>
          typeof item === "object" && item !== null &&
          "id" in item && typeof item.id === "string" &&
          "name" in item && typeof item.name === "string" &&
          "countryCode" in item && item.countryCode === "KE" &&
          "isVerified" in item && item.isVerified === true
        );
        setRegions(verified);
        setStatus(verified.length > 0 ? "ready" : "empty");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    void loadRegions();
    return () => controller.abort();
  }, []);

  return (
    <>
      <select
        name="location"
        defaultValue={defaultValue}
        disabled={status !== "ready"}
        className="mt-2 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-3 text-xs font-medium text-slate-700 outline-none focus:border-[var(--teal)] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        aria-describedby="location-filter-status"
      >
        <option value="">Anywhere</option>
        {regions.map((region) => (
          <option key={region.id} value={region.name}>{region.name}</option>
        ))}
      </select>
      <span id="location-filter-status" className="mt-1 block text-[10px] font-medium text-slate-500" aria-live="polite">
        {status === "loading" && "Loading verified counties…"}
        {status === "empty" && "No verified counties are currently available."}
        {status === "error" && "County options are temporarily unavailable."}
      </span>
    </>
  );
}
