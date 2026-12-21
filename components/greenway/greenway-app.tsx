"use client"

import { useEffect, useMemo, useState } from "react"
import { getCity } from "@/lib/greenway/cities"
import { computeModes, isRushHourNow, routeDistanceKm, savingsVsCab, type ModeResult, type Priority } from "@/lib/greenway/compute"
import { useTripLog } from "@/lib/greenway/trip-log"
import { Assistant } from "./assistant"
import { ImpactTab } from "./impact-tab"
import { PlanStep } from "./plan-step"
import { ResultsStep } from "./results-step"
import { Splash } from "./splash"

type Phase = "intro" | "exiting" | "done"
type Tab = "planner" | "impact"

export function GreenwayApp() {
  const [phase, setPhase] = useState<Phase>("intro")

  useEffect(() => {
    const a = window.setTimeout(() => setPhase("exiting"), 1100)
    const b = window.setTimeout(() => setPhase("done"), 1500)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [])

  return (
    <>
      <Planner />
      {phase !== "done" && <Splash onDone={() => setPhase("done")} />}
    </>
  )
}

function Planner() {
  const [tab, setTab] = useState<Tab>("planner")
  const [step, setStep] = useState<"plan" | "results">("plan")
  const [cityId, setCityId] = useState("")
  const [fromId, setFromId] = useState("")
  const [toId, setToId] = useState("")
  const [priorities, setPriorities] = useState<Priority[]>(["greenest"])
  const [detectedRush] = useState(() => isRushHourNow())
  const [rushOverride, setRushOverride] = useState<boolean | null>(null)
  const [days, setDays] = useState(5)
  const { trips, add, reset } = useTripLog()

  const city = getCity(cityId)
  const from = city.localities.find((l) => l.id === fromId) ?? city.localities[0]
  const to = city.localities.find((l) => l.id === toId) ?? city.localities[1]
  const km = routeDistanceKm(city, from, to)
  const rush = rushOverride ?? detectedRush
  const modes = useMemo(() => computeModes(city, km, rush, priorities), [city, km, rush, priorities])

  function changeCity(id: string) {
    const c = getCity(id)
    setCityId(id)
    setFromId(c.localities[0].id)
    setToId(c.localities[c.localities.length - 1].id)
  }

  function logTrip(m: ModeResult) {
    const s = savingsVsCab(modes, m)
    add({
      city: city.name,
      from: from.name,
      to: to.name,
      km,
      mode: m.name,
      cost: m.cost,
      co2: m.co2,
      rupeesSaved: s.rupees,
      co2Saved: s.co2,
    })
  }

  function go(next: () => void) {
    next()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-5 pb-2 pt-8">
        <div className="flex flex-col items-center">
          <p className="font-serif text-2xl font-semibold tracking-tight text-primary">Greenway</p>
          <p className="text-xs text-muted-foreground">Greener commutes for Indian cities</p>
        </div>
        <nav aria-label="Sections" className="grid w-full max-w-xs grid-cols-2 rounded-full border bg-card p-1">
          {(["planner", "impact"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => go(() => setTab(t))}
              className={`h-9 rounded-full text-sm font-semibold transition ${
                tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "planner" ? "Planner" : `My Impact${trips.length ? ` · ${trips.length}` : ""}`}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-xl px-5 pb-32 pt-6">
        {tab === "impact" ? (
          <ImpactTab trips={trips} onReset={reset} onPlan={() => go(() => { setTab("planner"); setStep("plan") })} />
        ) : step === "plan" ? (
          <PlanStep
            city={city}
            cityId={cityId}
            fromId={from.id}
            toId={to.id}
            km={km}
            rush={rush}
            rushIsPreview={rushOverride !== null && rushOverride !== detectedRush}
            priorities={priorities}
            onCity={changeCity}
            onFrom={setFromId}
            onTo={setToId}
            onSwap={() => {
              setFromId(to.id)
              setToId(from.id)
            }}
            onToggleRush={() => setRushOverride(!rush)}
            onTogglePriority={(p) =>
              setPriorities((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]))
            }
            onSubmit={() => go(() => setStep("results"))}
          />
        ) : (
          <ResultsStep
            fromName={from.name}
            toName={to.name}
            km={km}
            rush={rush}
            modes={modes}
            days={days}
            onDays={setDays}
            onEdit={() => go(() => setStep("plan"))}
            onLog={logTrip}
          />
        )}
      </main>

      <Assistant
        ctx={{
          city,
          fromName: from.name,
          toName: to.name,
          km,
          rush,
          priorities,
          modes,
          days,
          tripsLogged: trips.length,
          rupeesLogged: trips.reduce((s, t) => s + t.rupeesSaved, 0),
        }}
      />
    </div>
  )
}
