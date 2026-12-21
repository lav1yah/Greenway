"use client"

import { useEffect, useRef, useState } from "react"
import { Leaf, Send, X } from "lucide-react"
import type { City } from "@/lib/greenway/cities"
import type { ModeResult, Priority } from "@/lib/greenway/compute"

interface AssistantProps {
  ctx: {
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
}

interface Message {
  id: number
  role: "assistant" | "user"
  text: string
}

const SUGGESTIONS = [
  "Which option saves the most money?",
  "What's the greenest choice right now?",
  "How much do I save in a month?",
  "Is rush hour affecting this route?",
]

function replyFor(query: string, ctx: AssistantProps["ctx"]): string {
  const q = query.toLowerCase()
  const sortedByCost = [...ctx.modes].sort((a, b) => a.cost - b.cost)
  const sortedByCo2 = [...ctx.modes].sort((a, b) => a.co2 - b.co2)
  const sortedByTime = [...ctx.modes].sort((a, b) => a.minutes - b.minutes)
  const cab = ctx.modes.find((m) => m.name.toLowerCase().includes("cab")) ?? ctx.modes[ctx.modes.length - 1]
  const cheapest = sortedByCost[0]
  const greenest = sortedByCo2[0]
  const fastest = sortedByTime[0]

  if (q.includes("cheap") || q.includes("money") || q.includes("cost") || q.includes("save") && !q.includes("month")) {
    const diff = cab ? Math.max(0, Math.round(cab.cost - cheapest.cost)) : 0
    return `For ${ctx.fromName} to ${ctx.toName} (${ctx.km.toFixed(1)} km), ${cheapest.name} is the cheapest at ₹${Math.round(cheapest.cost)}${diff > 0 ? `, saving about ₹${diff} compared to a cab.` : "."}`
  }

  if (q.includes("green") || q.includes("co2") || q.includes("carbon") || q.includes("eco")) {
    const co2Diff = cab ? Math.max(0, cab.co2 - greenest.co2).toFixed(2) : "0"
    return `${greenest.name} is your lowest-carbon option at ${greenest.co2.toFixed(2)} kg CO₂${Number(co2Diff) > 0 ? ` — that cuts about ${co2Diff} kg compared to taking a cab.` : "."}`
  }

  if (q.includes("fast") || q.includes("time") || q.includes("quick")) {
    return `${fastest.name} gets you there fastest right now in about ${Math.round(fastest.minutes)} mins${ctx.rush ? " even with rush-hour traffic." : " in normal traffic."}`
  }

  if (q.includes("month") || q.includes("week")) {
    const perTrip = cab ? Math.max(0, cab.cost - cheapest.cost) : 0
    const monthly = Math.round(perTrip * ctx.days * 2 * 4)
    return `Switching from a cab to ${cheapest.name} for ${ctx.days} round-trips a week saves roughly ₹${monthly.toLocaleString("en-IN")} a month.`
  }

  if (q.includes("rush") || q.includes("traffic") || q.includes("surge")) {
    return ctx.rush
      ? `Yes — rush hour is active in ${ctx.city.name}. Road modes face higher travel times and surge pricing, so rail/metro or cycling will be more predictable.`
      : `Roads in ${ctx.city.name} are off-peak right now with normal travel speeds and no surge pricing.`
  }

  if (q.includes("impact") || q.includes("log") || q.includes("trip")) {
    return ctx.tripsLogged > 0
      ? `You've logged ${ctx.tripsLogged} trip${ctx.tripsLogged === 1 ? "" : "s"} so far and saved ₹${Math.round(ctx.rupeesLogged).toLocaleString("en-IN")} total. Keep it going!`
      : `You haven't logged any trips yet. Pick a route in the planner and tap Log Trip to start tracking your savings.`
  }

  return `For ${ctx.fromName} → ${ctx.toName} (${ctx.km.toFixed(1)} km), ${fastest.name} is fastest (${Math.round(fastest.minutes)} min), ${cheapest.name} is cheapest (₹${Math.round(cheapest.cost)}), and ${greenest.name} is greenest (${greenest.co2.toFixed(2)} kg CO₂).`
}

export function Assistant({ ctx }: AssistantProps) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: `Hi, I'm Fern. Ask me anything about your ${ctx.city.name} commute — cost, speed, CO₂, or monthly savings.`,
    },
  ])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, open])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    const nextId = Date.now()
    setMessages((cur) => [
      ...cur,
      { id: nextId, role: "user", text: trimmed },
      { id: nextId + 1, role: "assistant", text: replyFor(trimmed, ctx) },
    ])
    setInput("")
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Ask Fern"
          className="fixed bottom-20 right-5 z-40 flex h-[430px] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#dce3dc] bg-[#f7f9f6] shadow-2xl shadow-[#122019]/15"
        >
          <div className="flex items-center justify-between border-b border-[#dce3dc] bg-[#122019] px-4 py-3 text-[#f7f9f6]">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#1f7a52]/30 text-[#d9f0e4]">
                <Leaf className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#d97706] ring-2 ring-[#122019]" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">Fern</p>
                <p className="text-[11px] text-[#f7f9f6]/70">Greenway commute guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Fern"
              className="rounded-full p-1 text-[#f7f9f6]/70 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#1f7a52] text-white"
                      : "border border-[#dce3dc] bg-white text-[#122019]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-[#dce3dc]/70 bg-white/60 px-3 py-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="shrink-0 rounded-full border border-[#dce3dc] bg-white px-2.5 py-1 text-[11px] font-medium text-[#122019] transition hover:border-[#1f7a52] hover:text-[#1f7a52]"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2 border-t border-[#dce3dc] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cost, time, or CO₂..."
              className="flex-1 rounded-full bg-[#f7f9f6] px-3.5 py-2 text-sm text-[#122019] outline-none placeholder:text-[#4d5e55]/70 focus:ring-2 focus:ring-[#1f7a52]/20"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#122019] text-[#f7f9f6] transition hover:bg-[#1f7a52]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Ask Fern, your commute assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#122019] px-4 py-2.5 text-sm font-medium text-[#f7f9f6] shadow-lg shadow-[#122019]/20 ring-4 ring-[#1f7a52]/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1a2e24] active:translate-y-0"
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#1f7a52]/25 text-[#d9f0e4]">
          <Leaf className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#d97706] ring-2 ring-[#122019]" />
        </span>
        <span className="tracking-tight">Ask Fern</span>
      </button>
    </>
  )
}