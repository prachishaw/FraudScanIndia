import { motion, useScroll, useTransform } from "motion/react";

const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const width = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-foreground/10">
      <motion.div className="h-full bg-foreground" style={{ width }} />
    </div>
  );
};

export default ScrollProgressBar;
