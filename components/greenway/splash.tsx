'use client'

import { useEffect, useState } from 'react'

interface SplashProps {
  onDone?: () => void
  onComplete?: () => void
}

export function Splash({ onDone, onComplete }: SplashProps) {
  const [exiting, setExiting] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setExiting(true)
      onDone?.()
      onComplete?.()
    }, 1200)

    const doneTimer = setTimeout(() => {
      setHidden(true)
    }, 1600)

    return () => {
      clearTimeout(exitTimer)
      clearTimeout(doneTimer)
    }
  }, [onDone, onComplete])

  if (hidden) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f7f9f6] transition-opacity duration-300 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="gw-pulse-ring absolute h-16 w-16 rounded-full border border-[#1f7a52]/30" />
        <svg
          viewBox="0 0 64 64"
          className="h-14 w-14 text-[#1f7a52]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M32 8C20 8 12 18.5 12 29.5C12 42.5 32 56 32 56C32 56 52 42.5 52 29.5C52 18.5 44 8 32 8Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="gw-pin-draw"
          />
          <path
            d="M32 19V42M32 28C27.5 28 24.5 25.5 24 22.5M32 33C36.5 33 39.5 30.5 40 27.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="gw-vein-draw"
          />
        </svg>
      </div>
      <h1 className="gw-text-rise mt-4 font-serif text-4xl font-semibold tracking-tight text-[#122019]">
        Greenway
      </h1>
      <p className="gw-text-rise-delay mt-1.5 font-sans text-sm text-[#4d5e55]">
        Greener commutes for Indian cities
      </p>
    </div>
  )
}

export default Splash