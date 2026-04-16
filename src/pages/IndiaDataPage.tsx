import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight, UserX, FileX, TrendingUp } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import BlurText from "@/components/BlurText";
import ScrollVelocity from "@/components/ScrollVelocity";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const barData = [
  { sector: "Cardiology", value: 3200 },
  { sector: "Orthopaedics", value: 2800 },
  { sector: "Surgery", value: 4100 },
  { sector: "Diagnostics", value: 1900 },
  { sector: "Obstetrics", value: 1500 },
];

const lineData = [
  { year: "2018", cases: 12000 },
  { year: "2019", cases: 15500 },
  { year: "2020", cases: 21000 },
  { year: "2021", cases: 28000 },
  { year: "2022", cases: 35000 },
  { year: "2023", cases: 42000 },
  { year: "2024", cases: 51000 },
];


const IndiaDataPage = () => {
  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <section className="pt-40 md:pt-48 pb-16 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          India Healthcare Data
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="The *scale* of the problem." />
        </h2>
        <p className="max-w-sm mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center">
          Data-driven insights into medical billing fraud across India's healthcare system.
        </p>
      </section>

      {/* Command Center */}
      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-8 max-w-4xl mx-auto mb-16 grid grid-cols-2 md:grid-cols-4 gap-6 mx-6 md:mx-auto">
        {[
          { value: "₹8,000 Cr", label: "Annual fraud loss" },
          { value: "1 in 10", label: "Claims flagged" },
          { value: "2.4 Lakh", label: "PMJAY suspicions" },
          { value: "45%", label: "Private hospitals" },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="font-heading italic text-2xl md:text-3xl text-foreground">{stat.value}</div>
            <div className="text-xs text-foreground/40 font-body uppercase tracking-widest mt-1">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* ScrollVelocity */}
      <ScrollVelocity
        texts={[
          "₹8,000 Crore · 2.4 Lakh Claims · 45% Private Hospitals · 1 in 10 Claims Suspicious ·",
          "IRDAI Data · PMJAY Audit · NHA Reports · IIB Statistics · Health Ministry 2024 ·",
        ]}
      />

      {/* Fraud Growth Chart */}
      <section className="py-20 px-6">
        <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-10 max-w-4xl mx-auto mb-8">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h3 className="font-heading italic text-xl text-foreground">Fraud Cases Rising Year-on-Year</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="year" stroke="#666" fontSize={12} fontFamily="Barlow" />
              <YAxis stroke="#666" fontSize={12} fontFamily="Barlow" />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: "12px", fontFamily: "Barlow" }} />
              <Line type="monotone" dataKey="cases" stroke="#fff" strokeWidth={2} dot={{ fill: "#fff", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-foreground/30 text-xs font-body mt-4 text-right">Source: Simulated · NHA / IRDAI reference data</p>
        </motion.div>

        {/* Bar Chart */}
        <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-10 max-w-4xl mx-auto">
          <h3 className="font-heading italic text-xl text-foreground mb-6">Fraudulent Claims by Sector</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="sector" stroke="#666" fontSize={12} fontFamily="Barlow" />
              <YAxis stroke="#666" fontSize={12} fontFamily="Barlow" />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: "12px", fontFamily: "Barlow" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.value === Math.max(...barData.map(d => d.value)) ? "#fff" : "#555"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-foreground/30 text-xs font-body mt-4 text-right">Source: Simulated · NHA / IRDAI reference data</p>
        </motion.div>
      </section>

      {/* Fraud Patterns */}
      <section className="py-20 px-6">
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {[
            { icon: UserX, title: "Fake Patient Registrations", desc: "Stolen identities used to create ghost beneficiaries for claiming government insurance funds." },
            { icon: FileX, title: "Ghost Procedures", desc: "Hospitals billing for surgeries and treatments that were never actually performed on any patient." },
          ].map((card, i) => (
            <motion.div key={card.title} {...fadeUp(0.1 + i * 0.1)} whileHover={{ scale: 1.02, y: -4 }} className="liquid-glass rounded-2xl p-10">
              <card.icon className="w-8 h-8 text-foreground/70 mb-4" />
              <h3 className="font-heading italic text-xl text-foreground mb-2">{card.title}</h3>
              <p className="text-foreground/50 font-body font-light text-sm">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-40 md:py-56 px-6 text-center">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          Impact
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Why this *matters.*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base mb-16">
          Every fraudulent claim diverts money from genuine patients who need care.
        </p>
        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {[
            { value: "60%", label: "Of fraud goes undetected in public hospitals" },
            { value: "4.2x", label: "Growth in digital health fraud since 2019" },
            { value: "₹340", label: "Average loss per genuine patient per year" },
          ].map((stat, i) => (
            <motion.div key={stat.label} {...fadeUp(0.1 + i * 0.1)} className="liquid-glass rounded-2xl p-8 text-center">
              <div className="font-heading italic text-3xl md:text-4xl text-foreground mb-2">{stat.value}</div>
              <div className="text-xs text-foreground/40 font-body">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center px-6">
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
          <Link to="/detect" className="liquid-glass-strong rounded-full px-6 py-3 font-body font-medium text-foreground inline-flex items-center gap-2">
            Detect a Claim Now <ArrowUpRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

    </div>
  );
};

export default IndiaDataPage;
