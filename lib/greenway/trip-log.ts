"use client"

import { useCallback, useSyncExternalStore } from "react"

export type LoggedTrip = {
  id: string
  at: number
  city: string
  from: string
  to: string
  km: number
  mode: string
  cost: number
  co2: number
  rupeesSaved: number
  co2Saved: number
}

const KEY = "greenway:trips:v1"
const EMPTY: LoggedTrip[] = []
const listeners = new Set<() => void>()
let cache: LoggedTrip[] | null = null

function read(): LoggedTrip[] {
  if (cache) return cache
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    cache = Array.isArray(parsed) ? parsed : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: LoggedTrip[]) {
  cache = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      cb()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("storage", onStorage)
  }
}

export function useTripLog() {
  const trips = useSyncExternalStore(subscribe, read, () => EMPTY)
  const add = useCallback((t: Omit<LoggedTrip, "id" | "at">) => {
    write([{ ...t, id: crypto.randomUUID(), at: Date.now() }, ...read()])
  }, [])
  const reset = useCallback(() => write([]), [])
  return { trips, add, reset }
}
