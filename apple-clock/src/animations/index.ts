import type { Transition, TargetAndTransition } from 'framer-motion'

// Spring config — Apple-like feel: responsive but not bouncy
export const spring: Transition = {
  type: 'spring',
  stiffness: 120,
  damping: 18,
  mass: 0.8,
}

export const springGentle: Transition = {
  type: 'spring',
  stiffness: 80,
  damping: 22,
  mass: 1,
}

// Entrance animation
export const fadeScaleIn: TargetAndTransition = {
  opacity: 1,
  scale: 1,
}

export const fadeScaleOut: TargetAndTransition = {
  opacity: 0,
  scale: 0.92,
}

export const initialFadeScale: TargetAndTransition = {
  opacity: 0,
  scale: 0.88,
}

// Slide for panels
export const slideUpIn: TargetAndTransition = {
  opacity: 1,
  y: 0,
}

export const slideUpOut: TargetAndTransition = {
  opacity: 0,
  y: 20,
}

export const initialSlideUp: TargetAndTransition = {
  opacity: 0,
  y: 20,
}

// Breathing animation config
export const breatheTransition: Transition = {
  duration: 20,
  repeat: Infinity,
  repeatType: 'reverse',
  ease: 'easeInOut',
}

// Number flip animation
export const numberTransition: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 24,
  mass: 0.5,
}

// Stagger children
export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
}

export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: spring,
  },
}
