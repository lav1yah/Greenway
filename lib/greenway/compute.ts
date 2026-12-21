import type { City, Locality } from "./cities"

export type Priority = "cheapest" | "fastest" | "greenest"
export type ModeId = "metro" | "bus" | "auto" | "cab" | "active"

export type ModeResult = {
  id: ModeId
  name: string
  detail: string
  minutes: number
  cost: number
  co2: number
  score: number
}

export const CAB_SURGE = 1.35
export const ROAD_DELAY = 0.4
export const KG_CO2_PER_TREE_YEAR = 21
export const WEEKS_PER_MONTH = 4.33

export function haversineKm(a: Locality, b: Locality) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function routeDistanceKm(city: City, a: Locality, b: Locality) {
  return Math.round(haversineKm(a, b) * city.roadFactor * 10) / 10
}

export function isRushHourNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  const weekday = get("weekday")
  if (weekday === "Sat" || weekday === "Sun") return false
  const mins = Number(get("hour")) * 60 + Number(get("minute"))
  const morning = mins >= 8 * 60 + 30 && mins <= 11 * 60
  const evening = mins >= 17 * 60 + 30 && mins <= 20 * 60 + 30
  return morning || evening
}

function round(n: number, d = 0) {
  const f = 10 ** d
  return Math.round(n * f) / f
}

export function computeModes(city: City, km: number, rush: boolean, priorities: Priority[]): ModeResult[] {
  const delay = rush ? 1 + ROAD_DELAY : 1
  const modes: Omit<ModeResult, "score">[] = []

  if (city.hasMetro && km >= 2) {
    modes.push({
      id: "metro",
      name: "Metro",
      detail: `${city.metroName} + last-mile walk`,
      minutes: round((km / 34) * 60 + 14 + (rush ? 4 : 0)),
      cost: round(Math.min(10 + km * 2.4, 64)),
      co2: round(km * 0.025, 2),
    })
  }

  modes.push({
    id: "bus",
    name: "City Bus",
    detail: "AC/ordinary city bus",
    minutes: round((km / 18) * 60 * delay + 10),
    cost: round(Math.min(10 + km * 1.1, 50)),
    co2: round(km * 0.035, 2),
  })

  modes.push({
    id: "auto",
    name: "Auto",
    detail: "CNG auto-rickshaw, metered",
    minutes: round((km / 24) * 60 * delay + 4),
    cost: round(30 + Math.max(0, km - 1.5) * 15),
    co2: round(km * 0.07, 2),
  })

  const cabMinutes = (km / 27) * 60 * delay + 6
  modes.push({
    id: "cab",
    name: "Solo Cab",
    detail: rush ? `App cab · ${CAB_SURGE}× surge` : "App cab, single rider",
    minutes: round(cabMinutes),
    cost: round((60 + km * 16 + cabMinutes * 1.5) * (rush ? CAB_SURGE : 1)),
    co2: round(km * 0.15, 2),
  })

  if (km <= 5) {
    const walk = km <= 2
    modes.push({
      id: "active",
      name: walk ? "Walk" : "Bike / Cycle",
      detail: walk ? "Short hop on foot" : "Pedal or public cycle share",
      minutes: round((km / (walk ? 5 : 14)) * 60),
      cost: 0,
      co2: 0,
    })
  }

  const keys: Record<Priority, "cost" | "minutes" | "co2"> = {
    cheapest: "cost",
    fastest: "minutes",
    greenest: "co2",
  }
  const active = priorities.length ? priorities : (["cheapest", "fastest", "greenest"] as Priority[])
  const ranges = Object.fromEntries(
    (["cost", "minutes", "co2"] as const).map((k) => {
      const vals = modes.map((m) => m[k])
      return [k, [Math.min(...vals), Math.max(...vals)]]
    }),
  ) as Record<"cost" | "minutes" | "co2", [number, number]>

  return modes
    .map((m) => {
      const score =
        active.reduce((s, p) => {
          const k = keys[p]
          const [lo, hi] = ranges[k]
          return s + (hi === lo ? 0 : (m[k] - lo) / (hi - lo))
        }, 0) / active.length
      return { ...m, score }
    })
    .sort((a, b) => a.score - b.score)
}

export function savingsVsCab(modes: ModeResult[], mode: ModeResult) {
  const cab = modes.find((m) => m.id === "cab")
  if (!cab) return { rupees: 0, co2: 0 }
  return {
    rupees: Math.max(0, cab.cost - mode.cost),
    co2: Math.max(0, round(cab.co2 - mode.co2, 2)),
  }
}

export function bestSwitch(modes: ModeResult[]) {
  return modes.find((m) => m.id !== "cab") ?? modes[0]
}

export function impactProjection(modes: ModeResult[], daysPerWeek: number) {
  const target = bestSwitch(modes)
  const perTrip = savingsVsCab(modes, target)
  const tripsPerMonth = daysPerWeek * 2 * WEEKS_PER_MONTH
  const monthlyRupees = perTrip.rupees * tripsPerMonth
  const monthlyCo2 = perTrip.co2 * tripsPerMonth
  const yearlyRupees = monthlyRupees * 12
  const yearlyCo2 = monthlyCo2 * 12
  return {
    target,
    perTrip,
    monthlyRupees: round(monthlyRupees),
    monthlyCo2: round(monthlyCo2, 1),
    yearlyRupees: round(yearlyRupees),
    yearlyCo2: round(yearlyCo2, 1),
    trees: round(yearlyCo2 / KG_CO2_PER_TREE_YEAR, 1),
  }
}

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`
