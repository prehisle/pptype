import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function throttle<T extends (...args: any[]) => void>(fn: T, wait = 50) {
  let last = 0
  let pending: any = null
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - last >= wait) {
      last = now
      fn(...args)
    } else if (!pending) {
      pending = setTimeout(() => {
        last = Date.now()
        pending = null
        fn(...args)
      }, wait - (now - last))
    }
  }
}

export function shallowEqualProgress(a: any, b: any) {
  if (!a || !b) return false
  return a.position === b.position && a.wpm === b.wpm && a.accuracy === b.accuracy && a.errors === b.errors && !!a.isCompleted === !!b.isCompleted
}
