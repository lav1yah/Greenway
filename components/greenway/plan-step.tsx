"use client"

import { ArrowDownUp, ArrowRight, Check, ChevronDown, Clock, Leaf, Wallet } from "lucide-react"
import { CITIES, type City } from "@/lib/greenway/cities"
import { CAB_SURGE, ROAD_DELAY, type Priority } from "@/lib/greenway/compute"

const PRIORITIES: { id: Priority; label: string; icon: typeof Leaf }[] = [
  { id: "cheapest", label: "Cheapest", icon: Wallet },
  { id: "fastest", label: "Fastest", icon: Clock },
  { id: "greenest", label: "Greenest", icon: Leaf },
]

type Props = {
  city: City
  cityId: string
  fromId: string
  toId: string
  km: number
  rush: boolean
  rushIsPreview: boolean
  priorities: Priority[]
  onCity: (id: string) => void
  onFrom: (id: string) => void
  onTo: (id: string) => void
  onSwap: () => void
  onToggleRush: () => void
  onTogglePriority: (p: Priority) => void
  onSubmit: () => void
}

function Field({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full appearance-none rounded-lg border bg-card pl-4 pr-10 text-base text-foreground transition-colors hover:border-primary/50 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  )
}

export function PlanStep(p: Props) {
  const noCity = !p.cityId
  const noStops = noCity || !p.fromId || !p.toId
  const sameStop = !noStops && p.fromId === p.toId
  const blocked = noStops || sameStop

  return (
    <section aria-labelledby="plan-title" className="gw-rise flex flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 id="plan-title" className="font-serif text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          Plan your trip
        </h1>
        <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
          Compare time, rupees and carbon for every way across town.
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 md:p-6">
        <Field id="city" label="City" value={p.cityId} onChange={p.onCity}>
          <option value="" disabled>
            Select a city
          </option>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Field>

        <div className="relative flex flex-col gap-4">
          <Field id="from" label="From" value={noCity ? "" : p.fromId} onChange={p.onFrom}>
            {noCity ? (
              <option value="" disabled>
                Select a city first
              </option>
            ) : (
              p.city.localities.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))
            )}
          </Field>

          <button
            type="button"
            onClick={p.onSwap}
            disabled={noStops}
            aria-label="Swap from and to"
            className="absolute right-12 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-card text-primary transition hover:rotate-180 hover:bg-secondary disabled:opacity-40"
          >
            <ArrowDownUp className="size-4" aria-hidden />
          </button>

          <Field id="to" label="To" value={noCity ? "" : p.toId} onChange={p.onTo}>
            {noCity ? (
              <option value="" disabled>
                Select a city first
              </option>
            ) : (
              p.city.localities.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))
            )}
          </Field>
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-4 text-sm">
          <span className="text-muted-foreground">Estimated route</span>
          <span className="font-semibold tabular-nums">{blocked ? "—" : `${p.km} km`}</span>
        </div>

        <div
          className={`flex flex-col gap-2 rounded-xl px-4 py-3 text-sm ${
            p.rush ? "bg-marigold-soft text-foreground" : "bg-secondary text-foreground"
          }`}
          aria-live="polite"
        >
          <div className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${p.rush ? "bg-marigold" : "bg-primary"}`} aria-hidden />
            <span className="font-semibold">
              {p.rush ? "Rush hour active" : "Off-peak"}
              {p.rushIsPreview && <span className="font-normal text-muted-foreground"> · preview</span>}
            </span>
          </div>
          <p className="leading-relaxed text-muted-foreground">
            {p.rush
              ? `Cabs at ${CAB_SURGE}× surge, roads ~${ROAD_DELAY * 100}% slower.`
              : "No surge pricing. Roads flowing at normal speed."}{" "}
            <button
              type="button"
              onClick={p.onToggleRush}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {p.rush ? "View off-peak" : "Preview rush hour"}
            </button>
          </p>
        </div>
      </div>

      <fieldset className="flex flex-col items-center gap-3">
        <legend className="mb-3 w-full text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What matters most? <span className="normal-case tracking-normal">Pick any</span>
        </legend>
        <div className="flex flex-wrap justify-center gap-2">
          {PRIORITIES.map(({ id, label, icon: Icon }) => {
            const on = p.priorities.includes(id)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => p.onTogglePriority(id)}
                className={`flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all active:scale-95 ${
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:border-primary/50 hover:bg-secondary"
                }`}
              >
                {on ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
                {label}
              </button>
            )
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {p.priorities.length === 3 || p.priorities.length === 0 ? "Balanced across all three" : "Ranked by your picks"}
        </p>
      </fieldset>

      <button
        type="button"
        onClick={p.onSubmit}
        disabled={blocked}
        className="group flex h-14 items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {noCity ? "Select a city first" : sameStop ? "Pick two different places" : "Compare Routes"}
        {!blocked && <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />}
      </button>
    </section>
  )
}
