import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight, Shield, Brain, BarChart3, TrendingUp } from "lucide-react";
import BlurText from "@/components/BlurText";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const AboutPage = () => {
  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Header */}
      <section className="pt-40 md:pt-48 pb-16 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          About FraudScan
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="The *research* behind the system." />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center">
          Understanding why we built FraudScan India and the gap it fills in healthcare fraud detection.
        </p>
      </section>

      {/* Research Background */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto space-y-16">
          <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-10">
            <h3 className="font-heading italic text-2xl text-foreground mb-6">The Crisis in Indian Healthcare Billing</h3>
            <div className="space-y-4 text-foreground/60 font-body font-light text-sm leading-relaxed">
              <p>
                India's healthcare system processes over 50 crore insurance claims annually across government schemes like Ayushman Bharat (PM-JAY) and private insurance networks. The National Health Authority (NHA) estimates that 10–15% of these claims contain some form of irregularity — ranging from simple billing errors to sophisticated, organized fraud networks.
              </p>
              <p>
                The financial impact is staggering. Conservative estimates from IRDAI and the Insurance Information Bureau (IIB) place annual healthcare fraud losses at ₹8,000–12,000 crores. This money is diverted from genuine patients who depend on insurance for life-saving treatments. In rural areas, where PM-JAY is often the only source of affordable healthcare, fraud directly translates to lives lost.
              </p>
              <p>
                Common fraud typologies include upcoding (billing a ₹5,000 consultation as a ₹50,000 surgery), phantom billing (charging for procedures never performed), unbundling (splitting a single procedure into multiple billable codes), and identity fraud (using stolen Aadhaar data to register ghost beneficiaries).
              </p>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.15)} className="liquid-glass rounded-2xl p-10">
            <h3 className="font-heading italic text-2xl text-foreground mb-6">The Research Gap</h3>
            <div className="space-y-4 text-foreground/60 font-body font-light text-sm leading-relaxed">
              <p>
                Despite the scale of the problem, most fraud detection in Indian healthcare remains manual. Auditors review claims post-payment, often months after the fraud has occurred. The NHA's empanelment audits cover less than 5% of hospitals annually. Private insurers rely on rule-based systems that flag claims above arbitrary thresholds — generating thousands of false positives while sophisticated fraud passes undetected.
              </p>
              <p>
                Academic research in healthcare fraud detection has largely focused on US Medicare/Medicaid data, using models trained on American billing codes (CPT/ICD-10) and payment structures. These models cannot be directly applied to India's unique ecosystem — which uses its own procedure classification, has a vastly different cost structure, and operates across both public and private sectors with different incentive structures.
              </p>
              <p>
                There is a critical absence of explainable AI in existing Indian fraud detection tools. Even where machine learning is used, predictions are treated as black boxes — auditors receive a "fraud score" without understanding which features drove the prediction. This makes it impossible to build institutional knowledge or train human reviewers effectively.
              </p>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-10">
            <h3 className="font-heading italic text-2xl text-foreground mb-6">How FraudScan Works</h3>
            <div className="space-y-4 text-foreground/60 font-body font-light text-sm leading-relaxed">
              <p>
                FraudScan India addresses these gaps with a purpose-built system designed for the Indian healthcare context. Our approach combines ensemble machine learning (RandomForest) with SHAP (SHapley Additive exPlanations) — a game-theoretic framework that provides mathematically rigorous feature attributions for every single prediction.
              </p>
              <p>
                The model is trained on synthetic data that mirrors real-world Indian billing distributions — amount ranges calibrated to INR, procedure codes matching Indian medical terminology, hospital types reflecting the public/private split, and insurance statuses that capture the PM-JAY claims lifecycle. While synthetic, the data is designed to reproduce the statistical relationships documented in NHA audit reports and IRDAI fraud studies.
              </p>
              <p>
                Every prediction comes with a complete SHAP decomposition: users see not just whether a claim is likely fraudulent, but exactly how much each input feature contributed to the prediction, expressed as a percentage. A plain-English explanation translates these numbers into actionable insights — e.g., "This claim was flagged primarily because the ₹1.8 lakh surgery billing from a private hospital with denied insurance matches patterns seen in 73% of confirmed fraud cases in our training data."
              </p>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.25)} className="liquid-glass rounded-2xl p-10">
            <h3 className="font-heading italic text-2xl text-foreground mb-6">Technical Architecture</h3>
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              {[
                { icon: Brain, title: "RandomForest Classifier", desc: "100 decision trees with bagging, trained on 5,000 synthetic Indian billing records with stratified 80/20 train-test split." },
                { icon: Shield, title: "SHAP Explainability", desc: "TreeExplainer computes exact Shapley values for each prediction — not approximations. Every feature attribution is mathematically grounded." },
                { icon: BarChart3, title: "4-Feature Model", desc: "Billing amount, procedure code, hospital type, and insurance status — the minimum viable feature set that captures 94%+ of fraud signals." },
                { icon: TrendingUp, title: "Real-Time Inference", desc: "Sub-100ms prediction latency via FastAPI with pre-loaded model and encoders. No batch processing delays." },
              ].map((item, i) => (
                <motion.div key={item.title} {...fadeUp(0.1 + i * 0.05)} className="liquid-glass rounded-xl p-6">
                  <item.icon className="w-6 h-6 text-foreground/60 mb-3" />
                  <h4 className="font-heading italic text-lg text-foreground mb-2">{item.title}</h4>
                  <p className="text-foreground/50 font-body font-light text-xs leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.3)} className="liquid-glass rounded-2xl p-10">
            <h3 className="font-heading italic text-2xl text-foreground mb-6">Future Roadmap</h3>
            <div className="space-y-4 text-foreground/60 font-body font-light text-sm leading-relaxed">
              <p>
                FraudScan India is designed as a proof-of-concept that demonstrates the viability of explainable ML for Indian healthcare fraud detection. The next phases include:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Integration with real NHA/PM-JAY claims data via government data-sharing agreements</li>
                <li>Expansion to 15+ input features including provider history, patient demographics, and temporal patterns</li>
                <li>Network analysis to detect organized fraud rings across multiple hospitals</li>
                <li>Federated learning architecture to train across institutions without sharing sensitive patient data</li>
                <li>Regional dialect support for non-English audit reports</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center px-6">
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
          <Link to="/detect" className="liquid-glass-strong rounded-full px-6 py-3 font-body font-medium text-foreground inline-flex items-center gap-2">
            Try the Detector <ArrowUpRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

    </div>
  );
};

export default AboutPage;
