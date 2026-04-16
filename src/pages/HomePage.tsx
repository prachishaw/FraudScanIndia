import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, FileWarning, Copy, ClipboardList, Brain, ShieldCheck } from "lucide-react";
import TrueFocus from "@/components/TrueFocus";
import ScrollVelocity from "@/components/ScrollVelocity";
import BlurText from "@/components/BlurText";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

function AnimatedCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <motion.span
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        {prefix}
        <motion.span>{value.toLocaleString()}</motion.span>
        {suffix}
      </motion.span>
    </motion.span>
  );
}

function MissionParagraph() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  
  const words = "In India healthcare fraud drains thousands of crores annually through inflated bills ghost procedures and identity theft Our mission is to expose every hidden pattern and protect honest patients".split(" ");
  const highlighted = ["inflated", "ghost", "identity"];

  return (
    <div ref={ref} className="max-w-2xl mx-auto text-center text-2xl md:text-4xl font-heading italic leading-relaxed">
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        const opacity = useTransform(scrollYProgress, [start, end], [0.3, 1]);
        const isHighlighted = highlighted.includes(word.toLowerCase());
        return (
          <motion.span
            key={i}
            style={{ opacity: isHighlighted ? 1 : opacity }}
            className={`inline-block mr-2 ${isHighlighted ? "text-foreground" : ""}`}
          >
            {word}
          </motion.span>
        );
      })}
    </div>
  );
}

const HomePage = () => {
  return (
    <div className="bg-background min-h-screen">
      {/* Hero */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        
        <div className="z-10 flex flex-col items-center gap-6 px-6 max-w-3xl mx-auto">
          <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body flex items-center gap-2">
            <span className="bg-foreground text-background rounded-full px-2 py-0.5 text-[10px] font-medium">Live</span>
            <span className="text-foreground/70">AI-Powered Fraud Detection</span>
          </motion.div>

          <div className="text-5xl md:text-7xl">
            <TrueFocus
              sentence="Detect Fraud Before It Costs You"
              borderColor="rgba(255,255,255,0.6)"
              glowColor="rgba(255,255,255,0.2)"
              blurAmount={4}
              animationDuration={0.6}
              pauseBetweenAnimations={1.5}
            />
          </div>

          <motion.p {...fadeUp(0.6)} className="max-w-sm text-foreground/60 font-body font-light text-base">
            FraudScan India uses machine learning to flag suspicious medical billing claims in real time.
          </motion.p>

          <motion.div {...fadeUp(0.8)} className="flex items-center gap-4 flex-wrap justify-center">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/detect" className="liquid-glass-strong rounded-full px-7 py-3.5 font-body font-medium flex items-center gap-2 text-foreground">
                Try the Detector <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <Link to="/india" className="text-foreground/60 hover:text-foreground font-body text-sm underline underline-offset-4 transition-colors">
              See India's Data
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ScrollVelocity */}
      <ScrollVelocity
        texts={[
          "Medical Billing Fraud · Phantom Claims · Upcoding · Duplicate Billing · PMJAY Abuse ·",
          "Ayushman Bharat · Insurance Fraud · Ghost Procedures · RandomForest · Real-Time Detection ·",
        ]}
      />

      {/* The Problem */}
      <section className="py-40 md:py-56 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          The Problem
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Billing has *changed.*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center mb-16">
          Modern fraud looks like a legitimate claim. That's the problem.
        </p>
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {[
            { icon: FileWarning, title: "Upcoding", desc: "Billing for more expensive procedures than performed." },
            { icon: Copy, title: "Phantom Billing", desc: "Charging for treatments the patient never received." },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              {...fadeUp(0.1 + i * 0.1)}
              whileHover={{ scale: 1.02, y: -4 }}
              className="liquid-glass rounded-2xl p-10 text-left"
            >
              <card.icon className="w-8 h-8 text-foreground/70 mb-4" />
              <h3 className="font-heading italic text-xl text-foreground mb-2">{card.title}</h3>
              <p className="text-foreground/50 font-body font-light text-sm">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="py-40 md:py-56 px-6">
        <MissionParagraph />
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto mt-20">
          {[
            { value: "₹8,000 Cr", label: "Annual fraud loss in Indian healthcare" },
            { value: "1 in 10", label: "Claims flagged as suspicious" },
          ].map((stat, i) => (
            <motion.div key={stat.label} {...fadeUp(0.1 + i * 0.1)} className="liquid-glass rounded-2xl p-10 text-center">
              <div className="font-heading italic text-4xl md:text-5xl text-foreground mb-2">{stat.value}</div>
              <div className="text-xs text-foreground/40 font-body uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </div>
        <motion.div {...fadeUp(0.3)} className="mt-12 text-center">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <Link to="/india" className="liquid-glass-strong rounded-full px-6 py-3 font-body font-medium text-foreground inline-flex items-center gap-2">
              Explore India's Data <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="py-40 md:py-56 relative overflow-hidden px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none z-[1]" />
        <div className="relative z-10 text-center max-w-xl mx-auto">
          <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
            How It Works
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
            <BlurText text="You submit it. We *detect* it." />
          </h2>
          <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center mb-16">
            Three steps. One truth.
          </p>
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: ClipboardList, title: "Submit", desc: "Enter claim details into the secure form." },
              { icon: Brain, title: "AI Analysis", desc: "RandomForest model with SHAP explainability." },
              { icon: ShieldCheck, title: "Instant Result", desc: "Get fraud probability and plain-English reasoning." },
            ].map((step, i) => (
              <motion.div key={step.title} {...fadeUp(0.1 + i * 0.1)} whileHover={{ scale: 1.02, y: -4 }} className="liquid-glass rounded-2xl p-8">
                <step.icon className="w-8 h-8 text-foreground/70 mb-4 mx-auto" />
                <h3 className="font-heading italic text-lg text-foreground mb-2">{step.title}</h3>
                <p className="text-foreground/50 font-body font-light text-xs">{step.desc}</p>
              </motion.div>
            ))}
          </div>
          <motion.div {...fadeUp(0.4)} className="mt-12">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Link to="/detect" className="liquid-glass-strong rounded-full px-6 py-3 font-body font-medium text-foreground inline-flex items-center gap-2">
                Try It Now <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Famous Frauds */}
      <section className="py-40 md:py-56 px-6 text-center">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          Real Cases
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Fraud that made *headlines.*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base mb-16">
          These are not hypothetical scenarios — they happened in India.
        </p>
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {[
            { title: "CGHS Scam (2022)", desc: "Government employees' health scheme defrauded of ₹200+ crores through fake bills and phantom surgeries across Delhi-NCR hospitals." },
            { title: "Ayushman Bharat Fraud (2023)", desc: "Multiple private hospitals in Rajasthan & Jharkhand caught claiming money for procedures never performed on ghost patients." },
            { title: "Insurance Overbilling Ring (2021)", desc: "A network of clinics in Maharashtra inflated surgical costs by 300-500%, splitting proceeds with corrupt insurance agents." },
            { title: "PMJAY Identity Fraud (2024)", desc: "Stolen Aadhaar identities used to register fake beneficiaries across 5 states, draining ₹150+ crores from the national scheme." },
          ].map((c, i) => (
            <motion.div key={c.title} {...fadeUp(0.1 + i * 0.1)} whileHover={{ scale: 1.02, y: -4 }} className="liquid-glass rounded-2xl p-10 text-left">
              <h3 className="font-heading italic text-xl text-foreground mb-3">{c.title}</h3>
              <p className="text-foreground/50 font-body font-light text-sm leading-relaxed">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-40 md:py-56 relative overflow-hidden px-6">
        <div className="relative z-10 text-center max-w-md mx-auto">
          <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
            <BlurText text="Start *detecting* fraud today." />
          </h2>
          <p className="max-w-sm mx-auto text-foreground/60 font-body font-light text-sm md:text-base mb-8">
            Protect your institution. Protect your patients.
          </p>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <Link to="/detect" className="bg-foreground text-background rounded-full px-7 py-3.5 font-body font-medium inline-flex items-center gap-2">
              Try the Detector <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
