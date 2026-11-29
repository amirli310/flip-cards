import { useEffect, useMemo, useState } from "react";
import { Globe2, Plus, X } from "lucide-react";

const TIME_ZONES = [
  { name: "Los Angeles", zone: "America/Los_Angeles" },
  { name: "New York", zone: "America/New_York" },
  { name: "London", zone: "Europe/London" },
  { name: "Paris", zone: "Europe/Paris" },
  { name: "Dubai", zone: "Asia/Dubai" },
  { name: "Tokyo", zone: "Asia/Tokyo" },
  { name: "Singapore", zone: "Asia/Singapore" },
  { name: "Sydney", zone: "Australia/Sydney" },
];

const DEFAULT_ZONES = ["America/New_York", "Europe/London", "Asia/Tokyo"];

function formatTime(date: Date, zone: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function formatDate(date: Date, zone: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatOffset(date: Date, zone: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: zone,
    timeZoneName: "shortOffset",
  })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value ?? "UTC";
}

export default function WorldClock() {
  const [now, setNow] = useState(() => new Date());
  const [zones, setZones] = useState(DEFAULT_ZONES);
  const [selectedZone, setSelectedZone] = useState("");
  const localZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    []
  );
  const allZones = useMemo(() => [localZone, ...zones.filter((zone) => zone !== localZone)], [localZone, zones]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const addZone = () => {
    if (selectedZone && !allZones.includes(selectedZone)) {
      setZones((current) => [...current, selectedZone]);
      setSelectedZone("");
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 px-4 py-10 text-white sm:py-14">
      <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-purple-300">
              <Globe2 className="h-4 w-4" /> World clock
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Time, everywhere.</h2>
            <p className="mt-2 text-sm text-slate-400">Local time and the cities you care about, updated live.</p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <label className="sr-only" htmlFor="clock-time-zone">Choose a time zone</label>
            <select
              id="clock-time-zone"
              value={selectedZone}
              onChange={(event) => setSelectedZone(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-purple-400 sm:w-52 sm:flex-none"
            >
              <option value="" className="bg-slate-900">Add a city…</option>
              {TIME_ZONES.filter(({ zone }) => !allZones.includes(zone)).map(({ name, zone }) => (
                <option key={zone} value={zone} className="bg-slate-900">{name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={addZone}
              disabled={!selectedZone}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {allZones.map((zone) => {
            const city = TIME_ZONES.find((item) => item.zone === zone)?.name ?? zone.split("/").pop()?.replaceAll("_", " ") ?? zone;
            const isLocal = zone === localZone;
            return (
              <article key={zone} className={`group rounded-2xl border p-5 backdrop-blur transition ${isLocal ? "border-purple-400/40 bg-purple-500/10" : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"}`}>
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <span className={`h-2 w-2 rounded-full ${isLocal ? "bg-emerald-400" : "bg-purple-400"}`} />
                    {city}
                    {isLocal && <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-emerald-300">Local</span>}
                  </div>
                  {!isLocal && (
                    <button
                      type="button"
                      onClick={() => setZones((current) => current.filter((item) => item !== zone))}
                      aria-label={`Remove ${city}`}
                      className="rounded-lg p-1 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus:opacity-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="font-mono text-4xl font-semibold tabular-nums tracking-tight sm:text-[2.6rem]" aria-label={`${formatTime(now, zone)} in ${city}`}>
                  {formatTime(now, zone)}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{formatDate(now, zone)}</span>
                  <span className="shrink-0 rounded-md bg-white/5 px-2 py-1 font-medium text-slate-300">{formatOffset(now, zone)}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
