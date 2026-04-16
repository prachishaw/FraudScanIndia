import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, ShieldCheck, ShieldQuestion, AlertTriangle, Loader2, HelpCircle, ChevronDown, MessageCircle, Mail } from "lucide-react";
import { useFraud } from "@/context/FraudContext";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import TrueFocus from "@/components/TrueFocus";
import BlurText from "@/components/BlurText";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

interface PredictionResult {
  fraud: boolean;
  confidence: number;
  shap_values: Record<string, number>;
  explanation: string;
}

interface HistoryItem {
  amount: number;
  procedure: string;
  hospital: string;
  insurance: string;
  result: PredictionResult;
}

const onboardingSteps = [
  { field: "amount", text: "Enter the total billed amount in Indian Rupees. Claims above ₹1 lakh are more likely to be flagged." },
  { field: "procedure", text: "The procedure type affects fraud probability. Surgeries have higher fraud rates than consultations." },
  { field: "hospital", text: "Private hospitals account for 45% of flagged claims in our training data." },
  { field: "insurance", text: "Denied claims submitted for reimbursement are a key fraud signal." },
];

const API_BASE = "https://detect-with-heart.onrender.com";

const shapReasons: Record<string, Record<string, string>> = {
  amount: {
    high: "High billing amounts are the strongest predictor of fraud in private hospital claims.",
    low: "Low billing amounts are consistent with legitimate outpatient procedures.",
  },
  procedure_code: {
    high: "This procedure type has historically higher fraud rates in our training data.",
    low: "This procedure type has a low baseline fraud rate.",
  },
  hospital_type: {
    high: "Private and specialty hospitals show elevated fraud patterns in PMJAY data.",
    low: "Public hospitals have lower fraud incidence in the training data.",
  },
  insurance_status: {
    high: "Denied or pending insurance claims are a strong fraud indicator.",
    low: "Approved insurance claims are less likely to be fraudulent.",
  },
};

function getConfidenceColor(c: number) {
  if (c < 30) return "#22c55e";
  if (c < 70) return "#eab308";
  return "#ef4444";
}
function getConfidenceLabel(c: number) {
  if (c < 30) return "Low Risk";
  if (c < 70) return "Moderate Risk";
  return "High Risk";
}
function getConfidenceExplainer(c: number) {
  if (c < 30) return "Confidence below 30% suggests the claim aligns with legitimate patterns in our training data.";
  if (c < 70) return "Confidence between 30–70% indicates mixed signals — manual review is recommended.";
  return "Confidence above 70% indicates strong alignment with known fraud patterns in our training data.";
}

function getAmountContext(amount: number) {
  if (!amount || amount <= 0) return null;
  if (amount < 10000) return { text: "Typical for outpatient consultations", color: "text-confidence-low/60" };
  if (amount <= 100000) return { text: "Moderate range — review procedure type", color: "text-confidence-mid/60" };
  return { text: "High-value claim — elevated scrutiny", color: "text-confidence-high/60" };
}

const DetectPage = () => {
  const { addPrediction } = useFraud();
  const [amount, setAmount] = useState("");
  const [procedure, setProcedure] = useState("");
  const [hospital, setHospital] = useState("");
  const [insurance, setInsurance] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [onboardStep, setOnboardStep] = useState(-1);
  const [showWhyExpanded, setShowWhyExpanded] = useState(false);

  // Model stats
  const [modelStats, setModelStats] = useState<{ accuracy: number; samples: number } | null>(null);
  useEffect(() => {
    fetch(`${API_BASE}/stats`)
      .then((r) => r.json())
      .then((d) => setModelStats({ accuracy: d.accuracy, samples: d.training_samples }))
      .catch(() => {});
  }, []);

  // Onboarding
  useEffect(() => {
    const done = localStorage.getItem("fraudscan_onboarded");
    if (!done) setOnboardStep(0);
  }, []);

  const advanceOnboard = () => {
    if (onboardStep < onboardingSteps.length - 1) {
      setOnboardStep(onboardStep + 1);
    } else {
      setOnboardStep(-1);
      localStorage.setItem("fraudscan_onboarded", "true");
    }
  };

  const resetOnboard = () => {
    localStorage.removeItem("fraudscan_onboarded");
    setOnboardStep(0);
  };

  // What-if simulator
  const [simAmount, setSimAmount] = useState(50000);
  const [simDenial, setSimDenial] = useState(50);
  const simScore = ((simAmount / 500000) * 0.6 + (simDenial / 100) * 0.4) * 100;

  const loadSample = (type: "fraud" | "legit") => {
    if (type === "fraud") {
      setAmount("180000"); setProcedure("Surgery"); setHospital("Private"); setInsurance("Denied");
    } else {
      setAmount("3500"); setProcedure("Consultation"); setHospital("Public"); setInsurance("Approved");
    }
    setErrors({});
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!amount) e.amount = "Amount is required";
    if (!procedure) e.procedure = "Procedure is required";
    if (!hospital) e.hospital = "Hospital type is required";
    if (!insurance) e.insurance = "Insurance status is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          procedure_code: procedure,
          hospital_type: hospital,
          insurance_status: insurance,
        }),
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setResult(data);
      addPrediction({
        amount: parseFloat(amount), procedureCode: procedure, hospitalType: hospital,
        insuranceStatus: insurance, fraud: data.fraud, confidence: data.confidence,
        shapValues: data.shap_values, explanation: data.explanation,
      });
      toast(data.fraud ? `🔴 Fraud detected — confidence ${data.confidence.toFixed(1)}%` : `✅ Claim appears legitimate — confidence ${data.confidence.toFixed(1)}%`);
      setHistory((prev) => [
        { amount: parseFloat(amount), procedure, hospital, insurance, result: data },
        ...prev.slice(0, 9),
      ]);
    } catch {
      setError("Could not reach detection server. Make sure the backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const amountCtx = getAmountContext(parseFloat(amount));
  const sortedShap = result?.shap_values
    ? Object.entries(result.shap_values).sort((a, b) => b[1] - a[1])
    : [];
  const maxShapKey = sortedShap.length > 0 ? sortedShap[0][0] : "";

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Header */}
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          AI Detection Engine
        </motion.div>
        <div className="text-3xl md:text-5xl mb-4">
          <TrueFocus
            sentence="Submit a Claim Get the Truth"
            borderColor="rgba(255,100,100,0.7)"
            glowColor="rgba(255,80,80,0.25)"
            blurAmount={5}
          />
        </div>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center">
          Our RandomForest model analyses four inputs and returns a fraud probability with a plain-English explanation.
        </p>
      </section>

      {/* Model Trust Bar */}
      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-6 max-w-xl mx-auto mb-12 flex items-center justify-between gap-6 px-6 flex-wrap">
        {modelStats ? (
          <>
            <div className="flex items-center gap-3">
              <div>
                <div className="text-xs text-foreground/40 font-body">Model Accuracy</div>
                <div className="font-heading italic text-2xl md:text-3xl text-foreground">
                  {(modelStats.accuracy * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="w-px h-8 bg-foreground/20 hidden md:block" />

            <div>
              <div className="text-xs text-foreground/40 font-body">Training Samples</div>
              <div className="font-heading italic text-2xl md:text-3xl text-foreground">
                {modelStats?.samples?.toLocaleString() || "0"}
              </div>
            </div>

            <div className="w-px h-8 bg-foreground/20 hidden md:block" />

            <div>
              <div className="text-xs text-foreground/40 font-body">Features Used</div>
              <div className="font-heading italic text-2xl md:text-3xl text-foreground">4</div>
            </div>
          </>
        ) : (
          <span className="text-foreground/30 text-xs font-body">Model status unavailable</span>
        )}
      </motion.div>

      {/* Sample Buttons */}
      <motion.div {...fadeUp(0.15)} className="flex gap-3 justify-center mb-10 px-6 flex-wrap">
        {[
          { label: "Load Fraud Example", type: "fraud" as const },
          { label: "Load Legitimate Example", type: "legit" as const },
        ].map((btn) => (
          <motion.button
            key={btn.type}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => loadSample(btn.type)}
            className="liquid-glass rounded-full px-4 py-2 text-sm font-body text-foreground/80 cursor-pointer"
          >
            {btn.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Form Card */}
      <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-10 max-w-xl mx-auto relative mx-6 md:mx-auto">
        {/* Help button */}
        <button onClick={resetOnboard} className="absolute top-4 right-4 liquid-glass rounded-full w-7 h-7 flex items-center justify-center cursor-pointer">
          <HelpCircle className="w-4 h-4 text-foreground/50" />
        </button>

        <div className="space-y-6">
          {/* Amount */}
          <div className="relative">
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">Billing Amount in INR</label>
            <Input
              type="number"
              placeholder="e.g. 45000"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setErrors((p) => ({ ...p, amount: "" })); }}
              className="bg-secondary border-foreground/10 text-foreground font-body"
            />
            {errors.amount && <p className="text-accent text-xs mt-1">{errors.amount}</p>}
            <AnimatePresence>
              {amountCtx && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${amountCtx.color} text-xs mt-1 font-body`}>
                  {amountCtx.text}
                </motion.p>
              )}
            </AnimatePresence>
            {onboardStep === 0 && (
              <OnboardTooltip text={onboardingSteps[0].text} onNext={advanceOnboard} onSkip={() => { setOnboardStep(-1); localStorage.setItem("fraudscan_onboarded", "true"); }} />
            )}
          </div>

          {/* Procedure */}
          <div className="relative">
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">Procedure Code</label>
            <Select value={procedure} onValueChange={(v) => { setProcedure(v); setErrors((p) => ({ ...p, procedure: "" })); }}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body">
                <SelectValue placeholder="Select procedure" />
              </SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {["Consultation", "Surgery", "Lab Test", "Imaging", "Therapy"].map((p) => (
                  <SelectItem key={p} value={p} className="text-foreground font-body">{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.procedure && <p className="text-accent text-xs mt-1">{errors.procedure}</p>}
            {onboardStep === 1 && (
              <OnboardTooltip text={onboardingSteps[1].text} onNext={advanceOnboard} onSkip={() => { setOnboardStep(-1); localStorage.setItem("fraudscan_onboarded", "true"); }} />
            )}
          </div>

          {/* Hospital */}
          <div className="relative">
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">Hospital Type</label>
            <Select value={hospital} onValueChange={(v) => { setHospital(v); setErrors((p) => ({ ...p, hospital: "" })); }}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body">
                <SelectValue placeholder="Select hospital type" />
              </SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {["Public", "Private", "Clinic", "Specialty"].map((h) => (
                  <SelectItem key={h} value={h} className="text-foreground font-body">{h}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.hospital && <p className="text-accent text-xs mt-1">{errors.hospital}</p>}
            {onboardStep === 2 && (
              <OnboardTooltip text={onboardingSteps[2].text} onNext={advanceOnboard} onSkip={() => { setOnboardStep(-1); localStorage.setItem("fraudscan_onboarded", "true"); }} />
            )}
          </div>

          {/* Insurance */}
          <div className="relative">
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">Insurance Claim Status</label>
            <Select value={insurance} onValueChange={(v) => { setInsurance(v); setErrors((p) => ({ ...p, insurance: "" })); }}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {["Approved", "Denied", "Pending"].map((s) => (
                  <SelectItem key={s} value={s} className="text-foreground font-body">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.insurance && <p className="text-accent text-xs mt-1">{errors.insurance}</p>}
            {onboardStep === 3 && (
              <OnboardTooltip text={onboardingSteps[3].text} onNext={advanceOnboard} onSkip={() => { setOnboardStep(-1); localStorage.setItem("fraudscan_onboarded", "true"); }} />
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={loading}
            className="bg-foreground text-background rounded-full px-8 py-3.5 w-full font-body font-medium mt-6 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Analyse Claim <ArrowUpRight className="w-4 h-4" /></>}
          </motion.button>
        </div>

        {error && (
          <div className="liquid-glass rounded-xl p-4 mt-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-accent shrink-0" />
            <p className="text-foreground/60 font-body text-sm">{error}</p>
          </div>
        )}
      </motion.div>

      {/* Result Panel */}
      <div className="max-w-xl mx-auto mt-8 px-6">
        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="liquid-glass rounded-2xl p-10 text-center">
              <ShieldQuestion className="w-12 h-12 text-foreground/30 mx-auto mb-3" />
              <p className="text-foreground/40 font-body text-sm">Submit a claim to see the analysis.</p>
            </motion.div>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="liquid-glass rounded-2xl p-10"
            >
              {/* Badge */}
              <div className="flex items-center justify-between mb-6">
                {result.fraud ? (
                  <span className="bg-accent/10 text-accent border border-accent/30 rounded-full px-4 py-1 text-sm font-body">FRAUD</span>
                ) : (
                  <span className="bg-foreground/10 text-foreground border border-foreground/20 rounded-full px-4 py-1 text-sm font-body">LEGITIMATE</span>
                )}
                <span className="text-xs font-body" style={{ color: getConfidenceColor(result.confidence) }}>
                  {getConfidenceLabel(result.confidence)}
                </span>
              </div>

              {/* Confidence */}
              <div className="font-heading italic text-5xl text-foreground mb-3">
                {result.confidence !== undefined ? `${result.confidence.toFixed(1)}%` : "N/A"}
              </div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mb-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: getConfidenceColor(result.confidence) }}
                />
              </div>
              <div className="liquid-glass rounded-xl p-4 mt-4 text-xs font-body text-foreground/50">
                {getConfidenceExplainer(result.confidence)}
              </div>

              {/* SHAP */}
              <div className="mt-6 space-y-3">
                {sortedShap.map(([key, value], i) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="flex items-center justify-between text-xs font-body text-foreground/60 mb-1">
                      <span className="capitalize">{key.replace("_", " ")}</span>
                      <span className="flex items-center gap-1">
                        {value.toFixed(1)}%
                        {key === maxShapKey && <span className="text-foreground text-xs font-medium ml-1">Primary factor</span>}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 0.6, delay: i * 0.1 }}
                        className="h-full bg-foreground rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Explanation */}
              <p className="text-foreground/60 text-sm italic mt-6 font-body">{result.explanation}</p>

              {/* Why this result */}
              <button onClick={() => setShowWhyExpanded(!showWhyExpanded)} className="flex items-center gap-1 text-foreground/50 text-sm font-body mt-4 hover:text-foreground transition-colors cursor-pointer">
                Why this result? <ChevronDown className={`w-4 h-4 transition-transform ${showWhyExpanded ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {showWhyExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <ul className="mt-3 space-y-2 text-sm font-body text-foreground/50">
                      {sortedShap.slice(0, 3).map(([key, value]) => (
                        <li key={key}>
                          • <span className="capitalize">{key.replace("_", " ")}</span> contributed {value.toFixed(1)}% —{" "}
                          {shapReasons[key]?.[value > 25 ? "high" : "low"] || "This feature influenced the prediction."}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* WhatsApp/Email Alert */}
              {result.fraud && result.confidence > 80 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="liquid-glass rounded-xl p-4 mt-6">
                  <p className="text-foreground/60 font-body text-sm mb-3">Alert Investigators</p>
                  <div className="flex gap-3 flex-wrap">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`🚨 FraudScan Alert: High-confidence fraud detected. Claim amount: ₹${amount}, Procedure: ${procedure}, Confidence: ${result.confidence.toFixed(1)}%. Review immediately.`)}`, "_blank")}
                      className="liquid-glass-strong rounded-full px-4 py-2 text-sm font-body text-foreground cursor-pointer flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" /> Send WhatsApp Alert
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={() => window.open(`mailto:?subject=${encodeURIComponent("FraudScan Alert: High-Confidence Fraud Detected")}&body=${encodeURIComponent(`🚨 FraudScan Alert\n\nHigh-confidence fraud detected.\nClaim amount: ₹${amount}\nProcedure: ${procedure}\nHospital: ${hospital}\nConfidence: ${result.confidence.toFixed(1)}%\n\nReview immediately.`)}`, "_blank")}
                      className="liquid-glass-strong rounded-full px-4 py-2 text-sm font-body text-foreground cursor-pointer flex items-center gap-2">
                      <Mail className="w-4 h-4" /> Send Email Alert
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* What-If Simulator */}
      <section className="mt-20 px-6">
        <div className="liquid-glass rounded-2xl p-10 max-w-xl mx-auto">
          <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-4 text-foreground/70">
            Simulator
          </motion.div>
          <h3 className="text-2xl md:text-3xl font-heading italic text-foreground mb-6">
            <BlurText text="See how fraud *hides* in plain sight." />
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs font-body text-foreground/50 mb-2">
                <span>Billing Amount</span>
                <span>₹{simAmount.toLocaleString()}</span>
              </div>
              <Slider value={[simAmount]} onValueChange={([v]) => setSimAmount(v)} max={500000} step={5000} className="[&_[role=slider]]:bg-foreground" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-body text-foreground/50 mb-2">
                <span>Claim Denial Rate</span>
                <span>{simDenial}%</span>
              </div>
              <Slider value={[simDenial]} onValueChange={([v]) => setSimDenial(v)} max={100} step={1} className="[&_[role=slider]]:bg-foreground" />
            </div>
            <div className="text-center mt-6">
              <motion.div
                className="font-heading italic text-4xl mb-2"
                style={{ color: getConfidenceColor(simScore) }}
                key={simScore}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {simScore !== undefined && simScore !== null ? `${simScore.toFixed(1)}%` : "N/A"}
              </motion.div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mb-3">
                <motion.div
                  className="h-full rounded-full"
                  animate={{ width: `${simScore}%` }}
                  style={{ backgroundColor: getConfidenceColor(simScore) }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </div>
              <p className="text-foreground/50 font-body text-xs">
                At ₹{simAmount.toLocaleString()} with a {simDenial}% denial rate, fraud probability is {simScore > 50 ? "elevated" : "moderate"}. {simScore > 50 ? "Try lowering the billing amount." : "This looks within normal range."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Prediction History */}
      <section className="mt-12 px-6">
        <div className="liquid-glass rounded-2xl overflow-hidden max-w-xl mx-auto">
          <div className="flex items-center justify-between px-6 py-4">
            <h3 className="font-heading italic text-lg text-foreground">Prediction History</h3>
            {history.length > 0 && (
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => setHistory([])} className="liquid-glass rounded-full px-4 py-1.5 text-xs font-body text-foreground/60 cursor-pointer">
                Clear History
              </motion.button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="p-10 text-center">
              <ShieldQuestion className="w-8 h-8 text-foreground/30 mx-auto mb-2" />
              <p className="text-foreground/40 font-body text-sm">No predictions yet. Submit a claim above.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-foreground/10">
                  <TableHead className="text-foreground/40 font-body">Amount</TableHead>
                  <TableHead className="text-foreground/40 font-body">Procedure</TableHead>
                  <TableHead className="text-foreground/40 font-body">Result</TableHead>
                  <TableHead className="text-foreground/40 font-body text-right">Confidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item, i) => (
                  <TableRow key={i} className={`border-foreground/5 ${item.result.fraud ? "bg-accent/5" : ""}`}>
                    <TableCell className="font-body text-foreground/70">₹{item.amount.toLocaleString()}</TableCell>
                    <TableCell className="font-body text-foreground/50">{item.procedure}</TableCell>
                    <TableCell>
                      {item.result.fraud ? (
                        <span className="bg-accent/10 text-accent border border-accent/30 rounded-full px-2.5 py-0.5 text-xs font-body">Fraud</span>
                      ) : (
                        <span className="bg-foreground/10 text-foreground border border-foreground/20 rounded-full px-2.5 py-0.5 text-xs font-body">Legit</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-body font-medium" style={{ color: getConfidenceColor(item.result.confidence) }}>
                      {item.result.confidence.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </section>
    </div>
  );
};

function OnboardTooltip({ text, onNext, onSkip }: { text: string; onNext: () => void; onSkip: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      className="liquid-glass rounded-xl p-4 text-sm font-body text-foreground/80 absolute z-50 shadow-xl left-0 right-0 -bottom-28 md:-bottom-24"
    >
      <p className="mb-2">{text}</p>
      <div className="flex items-center justify-between">
        <button onClick={onSkip} className="text-foreground/40 text-xs hover:text-foreground transition-colors cursor-pointer">Skip</button>
        <button onClick={onNext} className="text-foreground text-xs font-medium cursor-pointer">Next →</button>
      </div>
    </motion.div>
  );
}

export default DetectPage;
