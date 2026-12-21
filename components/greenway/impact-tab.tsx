"use client"

import { useState } from "react"
import { RotateCcw, Sprout } from "lucide-react"
import { inr, KG_CO2_PER_TREE_YEAR } from "@/lib/greenway/compute"
import type { LoggedTrip } from "@/lib/greenway/trip-log"

export function ImpactTab({ trips, onReset, onPlan }: { trips: LoggedTrip[]; onReset: () => void; onPlan: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const rupees = trips.reduce((s, t) => s + t.rupeesSaved, 0)
  const co2 = trips.reduce((s, t) => s + t.co2Saved, 0)
  const km = trips.reduce((s, t) => s + t.km, 0)

  return (
    <section aria-labelledby="impact-tab-title" className="gw-rise flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 id="impact-tab-title" className="font-serif text-4xl font-semibold tracking-tight">My Impact</h1>
        <p className="text-muted-foreground">Every greener trip you log, added up.</p>
      </div>

      <dl className="grid grid-cols-3 divide-x rounded-2xl border bg-card">
        <div className="flex flex-col items-center gap-1 px-2 py-5">
          <dt className="text-xs text-muted-foreground">Trips</dt>
          <dd className="font-serif text-3xl font-semibold tabular-nums">{trips.length}</dd>
        </div>
        <div className="flex flex-col items-center gap-1 px-2 py-5">
          <dt className="text-xs text-muted-foreground">₹ saved</dt>
          <dd className="font-serif text-3xl font-semibold tabular-nums text-primary">{inr(rupees)}</dd>
        </div>
        <div className="flex flex-col items-center gap-1 px-2 py-5">
          <dt className="text-xs text-muted-foreground">CO₂ avoided</dt>
          <dd className="font-serif text-3xl font-semibold tabular-nums">
            {co2.toFixed(1)}
            <span className="ml-0.5 font-sans text-sm font-medium text-muted-foreground">kg</span>
          </dd>
        </div>
      </dl>

      {trips.length > 0 && (
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          {km.toFixed(1)} km travelled greener — about {((co2 / KG_CO2_PER_TREE_YEAR) * 365).toFixed(0)} tree-days of absorption.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">History</h2>
          {trips.length > 0 &&
            (confirming ? (
              <div className="flex items-center gap-2 text-sm">
                <button type="button" onClick={() => setConfirming(false)} className="h-8 rounded-lg px-3 font-medium text-muted-foreground hover:text-foreground">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset()
                    setConfirming(false)
                  }}
                  className="h-8 rounded-lg bg-marigold px-3 font-semibold text-primary-foreground"
                >
                  Clear all
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:border-marigold hover:text-marigold"
              >
                <RotateCcw className="size-3.5" aria-hidden />
                Reset
              </button>
            ))}
        </div>

        {trips.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Sprout className="size-6" aria-hidden />
            </span>
            <p className="max-w-xs leading-relaxed text-muted-foreground">
              No trips yet. Compare a route and tap “Log This Trip” to start growing your impact.
            </p>
            <button type="button" onClick={onPlan} className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Plan a trip
            </button>
          </div>
        ) : (
          <ul className="flex flex-col divide-y rounded-2xl border bg-card">
            {trips.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {t.from} → {t.to}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t.mode} · {t.km} km · {t.city} ·{" "}
                    {new Date(t.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums text-primary">+{inr(t.rupeesSaved)}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">−{t.co2Saved.toFixed(2)} kg</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
