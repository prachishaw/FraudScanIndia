import { useRef } from "react";
import { motion, useInView } from "motion/react";

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const BlurText = ({ text, className = "", delay = 0 }: BlurTextProps) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const words = text.split(" ");

  return (
    <span ref={ref} className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 ${className}`}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ filter: "blur(10px)", opacity: 0, y: 20 }}
          animate={inView ? { filter: "blur(0px)", opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: delay + i * 0.08, ease: "easeOut" }}
        >
          {word.includes("*") ? (
            <em className="text-foreground">{word.replace(/\*/g, "")}</em>
          ) : (
            word
          )}
        </motion.span>
      ))}
    </span>
  );
};

export default BlurText;
