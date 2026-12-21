"use client"

import { useState } from "react"
import { ArrowLeft, Bike, Bus, Car, Check, Footprints, Plus, TrainFront, TreeDeciduous } from "lucide-react"
import { impactProjection, inr, savingsVsCab, type ModeResult } from "@/lib/greenway/compute"

const ICONS = { metro: TrainFront, bus: Bus, auto: Car, cab: Car, active: Bike }

type Props = {
  fromName: string
  toName: string
  km: number
  rush: boolean
  modes: ModeResult[]
  days: number
  onDays: (d: number) => void
  onEdit: () => void
  onLog: (m: ModeResult) => void
}

function Bar({ label, value, display, max, warn }: { label: string; value: number; display: string; max: number; warn?: boolean }) {
  const pct = max > 0 ? Math.max(3, (value / max) * 100) : 3
  return (
    <div className="grid grid-cols-[3.25rem_1fr_4.25rem] items-center gap-3 text-sm">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div className={`gw-bar h-full rounded-full ${warn ? "bg-marigold" : "bg-primary"}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-right font-semibold tabular-nums">{display}</span>
    </div>
  )
}

function ModeCard({ mode, rank, max, rush, saving, onLog }: {
  mode: ModeResult
  rank: number
  max: { minutes: number; cost: number; co2: number }
  rush: boolean
  saving: { rupees: number; co2: number }
  onLog: () => void
}) {
  const [logged, setLogged] = useState(false)
  const top = rank === 0
  const Icon = mode.id === "active" && mode.name === "Walk" ? Footprints : ICONS[mode.id]
  return (
    <li
      className={`gw-rise flex flex-col gap-4 rounded-2xl border bg-card p-5 ${top ? "border-primary ring-1 ring-primary" : ""}`}
      style={{ animationDelay: `${rank * 70}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex size-11 items-center justify-center rounded-xl ${top ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col">
            <h3 className="font-serif text-xl font-semibold leading-tight">{mode.name}</h3>
            <p className="text-sm text-muted-foreground">{mode.detail}</p>
          </div>
        </div>
        {top ? (
          <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">Top match</span>
        ) : (
          <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">#{rank + 1}</span>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        <Bar label="Time" value={mode.minutes} display={`${mode.minutes} min`} max={max.minutes} />
        <Bar label="Cost" value={mode.cost} display={inr(mode.cost)} max={max.cost} warn={mode.id === "cab" && rush} />
        <Bar label="CO₂" value={mode.co2} display={`${mode.co2.toFixed(2)} kg`} max={max.co2} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t pt-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {mode.id === "cab"
            ? "Baseline for savings"
            : saving.rupees > 0 || saving.co2 > 0
              ? `Saves ${inr(saving.rupees)} · ${saving.co2.toFixed(2)} kg CO₂ vs cab`
              : "Same as cab"}
        </p>
        <button
          type="button"
          onClick={() => {
            onLog()
            setLogged(true)
            window.setTimeout(() => setLogged(false), 1800)
          }}
          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition active:scale-95 ${
            logged ? "bg-secondary text-primary" : "border bg-card text-foreground hover:border-primary hover:text-primary"
          }`}
        >
          {logged ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {logged ? "Logged" : "Log This Trip"}
        </button>
      </div>
    </li>
  )
}

function ImpactCard({ modes, days, onDays }: { modes: ModeResult[]; days: number; onDays: (d: number) => void }) {
  const p = impactProjection(modes, days)
  return (
    <section aria-labelledby="impact-title" className="flex flex-col gap-5 rounded-2xl bg-pine p-6 text-pine-foreground">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-pine-foreground/60">Switch &amp; Save</p>
        <h2 id="impact-title" className="font-serif text-2xl font-semibold leading-snug text-balance">
          Swap the solo cab for {p.target.name}
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm text-pine-foreground/70" id="days-label">Commute days per week (round trip)</span>
        <div role="radiogroup" aria-labelledby="days-label" className="grid grid-cols-5 gap-1.5">
          {[2, 3, 4, 5, 6].map((d) => (
            <button
              key={d}
              role="radio"
              aria-checked={d === days}
              type="button"
              onClick={() => onDays(d)}
              className={`h-10 rounded-lg text-sm font-semibold transition ${
                d === days ? "bg-pine-foreground text-pine" : "bg-pine-foreground/10 text-pine-foreground hover:bg-pine-foreground/20"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-pine-foreground/60">Saved monthly</dt>
          <dd className="font-serif text-2xl font-semibold tabular-nums">{inr(p.monthlyRupees)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-pine-foreground/60">Saved yearly</dt>
          <dd className="font-serif text-2xl font-semibold tabular-nums">{inr(p.yearlyRupees)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-pine-foreground/60">CO₂ avoided / year</dt>
          <dd className="font-serif text-2xl font-semibold tabular-nums">{p.yearlyCo2.toLocaleString("en-IN")} kg</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-pine-foreground/60">Tree equivalent</dt>
          <dd className="flex items-center gap-1.5 font-serif text-2xl font-semibold tabular-nums">
            <TreeDeciduous className="size-5 text-pine-foreground/70" aria-hidden />
            {p.trees}
          </dd>
        </div>
      </dl>
      <p className="text-xs leading-relaxed text-pine-foreground/60">
        Like {p.trees} mature trees absorbing ~21 kg CO₂ each for a year. Based on {days * 2} trips/week.
      </p>
    </section>
  )
}

export function ResultsStep(p: Props) {
  const max = {
    minutes: Math.max(...p.modes.map((m) => m.minutes)),
    cost: Math.max(...p.modes.map((m) => m.cost)),
    co2: Math.max(...p.modes.map((m) => m.co2)),
  }
  return (
    <section aria-labelledby="results-title" className="gw-rise flex flex-col gap-6">
      <div className="sticky top-2 z-20 flex items-center justify-between gap-3 rounded-xl border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="min-w-0">
          <h1 id="results-title" className="truncate text-sm font-semibold">
            {p.fromName} → {p.toName}
          </h1>
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
            <span className="tabular-nums">{p.km} km</span>
            <span aria-hidden>·</span>
            <span className={p.rush ? "font-semibold text-marigold" : ""}>{p.rush ? "Rush Hour Active" : "Off-peak"}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={p.onEdit}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Edit Route
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">Recommended modes</h2>
        <p className="text-sm text-muted-foreground">Ranked for your priorities. Bars are relative to the highest value.</p>
      </div>

      <ol className="flex flex-col gap-3">
        {p.modes.map((m, i) => (
          <ModeCard
            key={m.id}
            mode={m}
            rank={i}
            max={max}
            rush={p.rush}
            saving={savingsVsCab(p.modes, m)}
            onLog={() => p.onLog(m)}
          />
        ))}
      </ol>

      <ImpactCard modes={p.modes} days={p.days} onDays={p.onDays} />
    </section>
  )
}
