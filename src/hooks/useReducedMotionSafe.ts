import { useReducedMotion } from "framer-motion";

export function getAnimationConfig(prefersReducedMotion: boolean) {
  if (prefersReducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0 },
    };
  }

  return null;
}

export function useOptimizedAnimation(animation: any, disabled = false) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || disabled) {
    return {
      initial: undefined,
      animate: undefined,
      transition: { duration: 0 },
    };
  }

  return animation;
}
