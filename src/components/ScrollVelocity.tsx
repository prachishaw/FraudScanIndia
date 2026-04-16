import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useMotionValue, useAnimationFrame } from "motion/react";
import { wrap } from "@motionone/utils";

interface ScrollVelocityProps {
  texts: string[];
  baseVelocities?: number[];
  className?: string;
}

function ParallaxRow({ text, baseVelocity = 5 }: { text: string; baseVelocity: number }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useSpring(
    useTransform(scrollY, (v) => v),
    { damping: 50, stiffness: 400 }
  );
  const directionFactor = useRef(1);
  const prevScrollY = useRef(0);

  useAnimationFrame((_, delta) => {
    const currentScroll = scrollY.get();
    if (currentScroll > prevScrollY.current) {
      directionFactor.current = 1;
    } else if (currentScroll < prevScrollY.current) {
      directionFactor.current = -1;
    }
    prevScrollY.current = currentScroll;

    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v % 100)}%`);

  return (
    <div className="overflow-hidden whitespace-nowrap">
      <motion.div className="inline-flex gap-8" style={{ x }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="font-heading italic text-foreground/20 text-2xl md:text-3xl tracking-tight whitespace-nowrap">
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

const ScrollVelocity = ({ texts, baseVelocities = [5, -5], className = "" }: ScrollVelocityProps) => {
  return (
    <div className={`py-12 space-y-4 select-none ${className}`}>
      {texts.map((text, i) => (
        <ParallaxRow key={i} text={text} baseVelocity={baseVelocities[i] ?? (i % 2 === 0 ? 5 : -5)} />
      ))}
    </div>
  );
};

export default ScrollVelocity;
