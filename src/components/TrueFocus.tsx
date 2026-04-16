import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TrueFocusProps {
  sentence: string;
  separator?: string;
  manualMode?: boolean;
  blurAmount?: number;
  borderColor?: string;
  glowColor?: string;
  animationDuration?: number;
  pauseBetweenAnimations?: number;
  className?: string;
}

const TrueFocus = ({
  sentence,
  separator = " ",
  manualMode = false,
  blurAmount = 4,
  borderColor = "rgba(255,255,255,0.6)",
  glowColor = "rgba(255,255,255,0.2)",
  animationDuration = 0.6,
  pauseBetweenAnimations = 1.5,
  className = "",
}: TrueFocusProps) => {
  const words = sentence.split(separator);
  const [focusIndex, setFocusIndex] = useState(0);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [frameStyle, setFrameStyle] = useState({ left: 0, top: 0, width: 0, height: 0 });

  const updateFrame = useCallback(() => {
    const el = wordRefs.current[focusIndex];
    const container = containerRef.current;
    if (el && container) {
      const cRect = container.getBoundingClientRect();
      const wRect = el.getBoundingClientRect();
      setFrameStyle({
        left: wRect.left - cRect.left - 8,
        top: wRect.top - cRect.top - 4,
        width: wRect.width + 16,
        height: wRect.height + 8,
      });
    }
  }, [focusIndex]);

  useEffect(() => {
    updateFrame();
    window.addEventListener("resize", updateFrame);
    return () => window.removeEventListener("resize", updateFrame);
  }, [updateFrame]);

  useEffect(() => {
    if (manualMode) return;
    const interval = setInterval(() => {
      setFocusIndex((prev) => (prev + 1) % words.length);
    }, (animationDuration + pauseBetweenAnimations) * 1000);
    return () => clearInterval(interval);
  }, [manualMode, words.length, animationDuration, pauseBetweenAnimations]);

  return (
    <div ref={containerRef} className={`relative inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 ${className}`}>
      {words.map((word, i) => (
        <span
          key={i}
          ref={(el) => { wordRefs.current[i] = el; }}
          className="relative font-heading italic tracking-tight transition-all duration-500"
          style={{
            filter: i === focusIndex ? "blur(0px)" : `blur(${blurAmount}px)`,
            opacity: i === focusIndex ? 1 : 0.4,
            cursor: manualMode ? "pointer" : "default",
          }}
          onClick={() => manualMode && setFocusIndex(i)}
        >
          {word}
        </span>
      ))}
      <motion.div
        className="absolute pointer-events-none"
        animate={{
          left: frameStyle.left,
          top: frameStyle.top,
          width: frameStyle.width,
          height: frameStyle.height,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        style={
          {
            "--border-color": borderColor,
            "--glow-color": glowColor,
          } as React.CSSProperties
        }
      >
        {/* Corners */}
        {[
          "top-0 left-0 border-t border-l",
          "top-0 right-0 border-t border-r",
          "bottom-0 left-0 border-b border-l",
          "bottom-0 right-0 border-b border-r",
        ].map((pos, i) => (
          <span
            key={i}
            className={`absolute w-3 h-3 ${pos}`}
            style={{ borderColor: borderColor }}
          />
        ))}
        {/* Glow */}
        <div
          className="absolute inset-0 rounded-sm"
          style={{ boxShadow: `0 0 20px 4px ${glowColor}` }}
        />
      </motion.div>
    </div>
  );
};

export default TrueFocus;
