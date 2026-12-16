import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

const TICK_MS = 30;
const TOKENS_PER_TICK = 4;

/**
 * Reveals text a few words at a time to mimic a streamed response. Shows the
 * full text immediately when inactive or when the user prefers reduced motion.
 */
export function useStreamedText(text: string, active: boolean, onDone: () => void) {
  const reduceMotion = useReducedMotion();
  const tokens = useMemo(() => text.split(/(\s+)/), [text]);
  const animate = active && !reduceMotion;
  const [shown, setShown] = useState(animate ? 0 : tokens.length);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!active) return;
    if (!animate) {
      onDoneRef.current();
      return;
    }
    const timer = window.setInterval(() => {
      setShown((current) => Math.min(current + TOKENS_PER_TICK, tokens.length));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [active, animate, tokens.length]);

  const done = !animate || shown >= tokens.length;

  useEffect(() => {
    if (animate && shown >= tokens.length) onDoneRef.current();
  }, [animate, shown, tokens.length]);

  if (done) return { text, done: true };
  let partial = tokens.slice(0, shown).join("");
  // Close an unfinished bold marker so partial markdown still renders cleanly.
  if ((partial.match(/\*\*/g)?.length ?? 0) % 2 === 1) partial += "**";
  return { text: partial, done: false };
}
