/**
 * Confetti utility for 2027-level celebrations
 * Uses canvas-confetti for success animations
 */

import confetti from 'canvas-confetti'

/**
 * Burst confetti from a specific element
 */
export function confettiFromElement(element: HTMLElement): void {
  const rect = element.getBoundingClientRect()
  const x = (rect.left + rect.width / 2) / window.innerWidth
  const y = (rect.top + rect.height / 2) / window.innerHeight

  confetti({
    particleCount: 50,
    spread: 70,
    origin: { x, y },
    colors: ['#00f2fe', '#4facfe', '#f093fb', '#00ff88'],
  })
}

/**
 * Success confetti burst
 */
export function successConfetti(): void {
  const duration = 2000
  const animationEnd = Date.now() + duration

  const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

  const interval = window.setInterval(() => {
    const timeLeft = animationEnd - Date.now()

    if (timeLeft <= 0) {
      clearInterval(interval)
      return
    }

    const particleCount = 50 * (timeLeft / duration)

    confetti({
      particleCount,
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      origin: {
        x: randomInRange(0.1, 0.3),
        y: Math.random() - 0.2,
      },
      colors: ['#00f2fe', '#4facfe', '#f093fb', '#00ff88', '#ffb800'],
    })

    confetti({
      particleCount,
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      origin: {
        x: randomInRange(0.7, 0.9),
        y: Math.random() - 0.2,
      },
      colors: ['#00f2fe', '#4facfe', '#f093fb', '#00ff88', '#ffb800'],
    })
  }, 250)
}

/**
 * Approval confetti with glow
 */
export function approvalConfetti(fromElement?: HTMLElement): void {
  if (fromElement) {
    confettiFromElement(fromElement)
    return
  }

  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#00ff88', '#00cc6a', '#4facfe'],
  })
}

/**
 * Subtle sparkle effect for minor wins
 */
export function sparkleEffect(x: number, y: number): void {
  confetti({
    particleCount: 10,
    spread: 30,
    startVelocity: 15,
    ticks: 50,
    origin: {
      x: x / window.innerWidth,
      y: y / window.innerHeight,
    },
    colors: ['#00f2fe', '#ffb800'],
    scalar: 0.8,
  })
}

/**
 * Error/rejection visual feedback (muted)
 */
export function rejectionEffect(): void {
  confetti({
    particleCount: 20,
    spread: 45,
    origin: { y: 0.7 },
    colors: ['#b35a5a', '#7d3f3f'],
    startVelocity: 20,
    gravity: 1.5,
  })
}

/**
 * Key minted celebration
 */
export function keyMintedConfetti(): void {
  const end = Date.now() + 1500

  const colors = ['#00f2fe', '#5b7a96', '#ffb800']

  const frame = () => {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    })

    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    })

    if (Date.now() < end) {
      requestAnimationFrame(frame)
    }
  }

  frame()
}

/**
 * Task completion trail
 */
export function taskCompleteTrail(from: { x: number; y: number }, to: { x: number; y: number }): void {
  const steps = 10
  const delay = 30

  for (let i = 0; i < steps; i++) {
    setTimeout(() => {
      const progress = i / steps
      const x = from.x + (to.x - from.x) * progress
      const y = from.y + (to.y - from.y) * progress

      confetti({
        particleCount: 3,
        spread: 20,
        startVelocity: 10,
        origin: {
          x: x / window.innerWidth,
          y: y / window.innerHeight,
        },
        colors: ['#6ea296', '#00ff88'],
        scalar: 0.6,
      })
    }, delay * i)
  }
}
