import type { City } from "./cities"
import { CAB_SURGE, computeModes, impactProjection, inr, ROAD_DELAY, type ModeResult, type Priority } from "./compute"

export type TripContext = {
  city: City
  fromName: string
  toName: string
  km: number
  rush: boolean
  priorities: Priority[]
  modes: ModeResult[]
  days: number
  tripsLogged: number
  rupeesLogged: number
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w))

function priorityLabel(p: Priority[]) {
  if (p.length === 0 || p.length === 3) return "a balanced mix of time, cost and CO₂"
  return p.join(" + ")
}

export function answer(raw: string, c: TripContext): string {
  const q = raw.toLowerCase().trim()
  const top = c.modes[0]
  const cab = c.modes.find((m) => m.id === "cab")
  const metro = c.modes.find((m) => m.id === "metro")
  const fastest = [...c.modes].sort((a, b) => a.minutes - b.minutes)[0]
  const cheapest = [...c.modes].sort((a, b) => a.cost - b.cost)[0]
  const greenest = [...c.modes].sort((a, b) => a.co2 - b.co2)[0]
  const route = `${c.fromName} → ${c.toName} (${c.km} km)`
  const proj = impactProjection(c.modes, c.days)

  if (!q) return "Ask me anything about this trip — best mode, savings, surge, or emissions."

  if (/^(hi|hello|hey|namaste)\b/.test(q) && q.length < 16) {
    return `Namaste! I'm looking at ${route} in ${c.city.name}. Want the best mode, your yearly savings, or how rush hour changes things?`
  }

  if (has(q, "surge", "peak", "rush", "traffic", "delay")) {
    const other = computeModes(c.city, c.km, !c.rush, c.priorities)
    const cabOther = other.find((m) => m.id === "cab")
    const [peakCab, offCab] = c.rush ? [cab, cabOther] : [cabOther, cab]
    const busNow = c.modes.find((m) => m.id === "bus")
    const busOther = other.find((m) => m.id === "bus")
    const [peakBus, offBus] = c.rush ? [busNow, busOther] : [busOther, busNow]
    const lines = [
      c.rush ? "Rush hour is active right now." : "You're currently off-peak.",
      `At peak, cabs run ${CAB_SURGE}× surge and roads are ~${ROAD_DELAY * 100}% slower.`,
    ]
    if (peakCab && offCab) {
      lines.push(
        `For ${route}, a solo cab goes from ${inr(offCab.cost)} / ${offCab.minutes} min off-peak to ${inr(peakCab.cost)} / ${peakCab.minutes} min at peak — ${inr(peakCab.cost - offCab.cost)} extra.`,
      )
    }
    if (peakBus && offBus) lines.push(`Buses slow from ${offBus.minutes} to ${peakBus.minutes} min.`)
    if (metro) lines.push(`Metro barely changes (${metro.minutes} min, ${inr(metro.cost)}) — rail doesn't sit in traffic.`)
    return lines.join(" ")
  }

  if (has(q, "year", "month", "save", "saving", "money", "rupee", "₹")) {
    return `Switching from a solo cab to ${proj.target.name} saves ${inr(proj.perTrip.rupees)} per trip. At ${c.days} days/week (round trip) that's ${inr(proj.monthlyRupees)} a month and ${inr(proj.yearlyRupees)} a year, plus ${proj.yearlyCo2} kg CO₂ avoided — roughly ${proj.trees} trees' worth.`
  }

  if (has(q, "tree", "carbon", "co2", "co₂", "emission", "green", "eco", "planet")) {
    return `Greenest option is ${greenest.name} at ${greenest.co2.toFixed(2)} kg CO₂ per trip${cab ? `, versus ${cab.co2.toFixed(2)} kg by solo cab` : ""}. Over a year at ${c.days} days/week, switching avoids ${proj.yearlyCo2} kg — about ${proj.trees} mature trees absorbing for a full year.`
  }

  if (has(q, "fast", "quick", "time", "late", "hurry", "minute")) {
    return `Fastest is ${fastest.name} at about ${fastest.minutes} min for ${route}${c.rush ? " (rush-hour adjusted)" : ""}. ${fastest.id === "cab" && metro ? `Metro is ${metro.minutes} min for ${inr(metro.cost)} — only ${metro.minutes - fastest.minutes} min slower and far cheaper.` : ""}`.trim()
  }

  if (has(q, "cheap", "cost", "price", "fare", "budget", "afford")) {
    return `Cheapest is ${cheapest.name} at ${inr(cheapest.cost)}. ${cab ? `A solo cab would be ${inr(cab.cost)}${c.rush ? ` with ${CAB_SURGE}× surge` : ""}.` : ""}`
  }

  if (has(q, "distance", "far", "km", "how long")) {
    return `${route}. That's the straight-line distance scaled by ${c.city.name}'s road factor of ${c.city.roadFactor}× to reflect real roads and rail.`
  }

  if (has(q, "metro") && !metro) {
    return `${c.city.name} doesn't have a metro yet, so I've ranked bus, auto, cab${c.km <= 5 ? " and cycling" : ""} instead. ${top.name} comes out on top.`
  }

  if (has(q, "cab", "uber", "ola", "taxi") && cab) {
    return `A solo cab costs ${inr(cab.cost)}, takes ${cab.minutes} min and emits ${cab.co2.toFixed(2)} kg CO₂. ${top.id !== "cab" ? `${top.name} saves ${inr(cab.cost - top.cost)} and ${(cab.co2 - top.co2).toFixed(2)} kg on this trip.` : ""}`
  }

  if (has(q, "log", "history", "impact", "logged")) {
    return c.tripsLogged
      ? `You've logged ${c.tripsLogged} trip${c.tripsLogged > 1 ? "s" : ""}, saving ${inr(c.rupeesLogged)} so far. Check the My Impact tab for the full history.`
      : `No trips logged yet. Tap "Log This Trip" on any mode card and it'll show up under My Impact.`
  }

  if (has(q, "best", "recommend", "should", "which", "suggest", "mode", "option")) {
    return `For ${route}, ${top.name} is your best bet for ${priorityLabel(c.priorities)}: ${top.minutes} min, ${inr(top.cost)}, ${top.co2.toFixed(2)} kg CO₂.${c.modes[1] ? ` Runner-up is ${c.modes[1].name} (${c.modes[1].minutes} min, ${inr(c.modes[1].cost)}).` : ""}${c.rush ? " Rush hour is on, so road modes are slower." : ""}`
  }

  return `For ${route}, I'd go ${top.name}: ${top.minutes} min, ${inr(top.cost)}, ${top.co2.toFixed(2)} kg CO₂. Try asking about savings, surge, emissions, or the fastest option.`
}
