import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import BlurText from "@/components/BlurText";
import { useFraud } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import jsPDF from "jspdf";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

// ICD-10 mismatches
const icd10Mismatches: Record<string, string[]> = {
  "A09": ["Surgery", "Imaging"], "J06": ["Surgery"], "K35": ["Consultation"],
  "I21": ["Lab Test"], "S72": ["Consultation"], "N39": ["Surgery", "Imaging"],
  "E11": ["Surgery"], "J18": ["Therapy"], "M54": ["Surgery"], "G43": ["Surgery", "Imaging"],
};
const icd10Names: Record<string, string> = {
  "A09": "Gastroenteritis", "J06": "Upper Respiratory Infection", "K35": "Appendicitis",
  "I21": "Acute MI", "S72": "Femoral Fracture", "N39": "UTI",
  "E11": "Type 2 Diabetes", "J18": "Pneumonia", "M54": "Back Pain", "G43": "Migraine",
};

// PMJAY rates
const pmjayProcedures = ["Appendectomy", "Cholecystectomy", "CABG", "Cataract Surgery", "Hip Replacement", "Knee Replacement", "Hysterectomy", "Hernia Repair", "Tonsillectomy", "Cesarean Section", "Normal Delivery", "Dialysis", "Chemotherapy", "Radiotherapy", "MRI Scan", "CT Scan", "Endoscopy", "Colonoscopy", "Angioplasty", "Pacemaker Implant"];
const pmjayCaps: Record<string, Record<string, number>> = {
  "Appendectomy": { "Maharashtra": 35000, "Delhi": 40000, "Karnataka": 30000, "Tamil Nadu": 32000, "default": 35000 },
  "CABG": { "Maharashtra": 170000, "Delhi": 200000, "Karnataka": 160000, "default": 170000 },
  "Cataract Surgery": { "Maharashtra": 20000, "Delhi": 25000, "default": 20000 },
  "Hip Replacement": { "Maharashtra": 80000, "Delhi": 95000, "default": 85000 },
  "Knee Replacement": { "Maharashtra": 85000, "Delhi": 100000, "default": 90000 },
};

const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

const CompliancePage = () => {
  const { t } = useTranslation();
  const { predictions } = useFraud();

  // ICD-10 Validator
  const [icd10, setIcd10] = useState("");
  const [icdProc, setIcdProc] = useState("");
  const [icdResult, setIcdResult] = useState<{ valid: boolean; msg: string } | null>(null);

  const validateIcd = () => {
    const code = icd10.toUpperCase().trim();
    const mismatches = icd10Mismatches[code];
    if (!mismatches) { setIcdResult({ valid: true, msg: `Code ${code} — no known mismatch patterns in our database.` }); return; }
    if (mismatches.includes(icdProc)) {
      setIcdResult({ valid: false, msg: `Mismatch Detected: ${icd10Names[code] || code} does not typically require ${icdProc} — common upcoding pattern.` });
    } else {
      setIcdResult({ valid: true, msg: `Valid Combination: ${icd10Names[code] || code} + ${icdProc} is a standard pairing.` });
    }
  };

  // IRDAI Report
  const [reportPeriod, setReportPeriod] = useState("Q1 2026");
  const [orgName, setOrgName] = useState("");
  const [preparedBy, setPreparedBy] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  const generateReport = async () => {
    setReportLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text("FraudScan India — IRDAI Compliance Report", 20, 20);
    doc.setFontSize(10);
    doc.text(`Report Period: ${reportPeriod}`, 20, 30);
    doc.text(`Organisation: ${orgName || "N/A"}`, 20, 37);
    doc.text(`Prepared By: ${preparedBy || "N/A"}`, 20, 44);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 51);
    const fraudCount = predictions.filter(p => p.fraud).length;
    doc.text(`Total Claims Analysed: ${predictions.length}`, 20, 62);
    doc.text(`Fraud Rate: ${predictions.length > 0 ? ((fraudCount / predictions.length) * 100).toFixed(1) : 0}%`, 20, 69);
    doc.text(`High Risk Claims: ${predictions.filter(p => p.confidence >= 70).length}`, 20, 76);
    let y = 90;
    doc.setFontSize(8);
    doc.text("Amount | Procedure | Hospital | Insurance | Confidence | Result", 20, y); y += 6;
    predictions.slice(0, 30).forEach(p => {
      doc.text(`${p.amount} | ${p.procedureCode} | ${p.hospitalType} | ${p.insuranceStatus} | ${p.confidence.toFixed(1)}% | ${p.fraud ? "FRAUD" : "LEGIT"}`, 20, y);
      y += 5; if (y > 280) { doc.addPage(); y = 20; }
    });
    y += 10;
    doc.setFontSize(7);
    doc.text("This report is generated for internal compliance review purposes. Submit to IRDAI as per circular XYZ.", 20, Math.min(y, 280));
    doc.save("irdai_compliance_report.pdf");
    setReportLoading(false); setReportDone(true);
    toast("Report downloaded");
    setTimeout(() => setReportDone(false), 3000);
  };

  // PMJAY Validator
  const [pmProc, setPmProc] = useState("");
  const [pmAmount, setPmAmount] = useState("");
  const [pmState, setPmState] = useState("");
  const [pmResult, setPmResult] = useState<{ valid: boolean; msg: string } | null>(null);

  const checkPmjay = () => {
    const caps = pmjayCaps[pmProc];
    if (!caps) { setPmResult({ valid: true, msg: `No PMJAY rate cap data available for ${pmProc}. Verify manually.` }); return; }
    const cap = caps[pmState] || caps["default"] || 50000;
    const amount = parseFloat(pmAmount);
    if (amount <= cap) {
      setPmResult({ valid: true, msg: `Within PMJAY limits: ₹${amount.toLocaleString()} is under the cap of ₹${cap.toLocaleString()} for ${pmProc} in ${pmState}.` });
    } else {
      setPmResult({ valid: false, msg: `Exceeds PMJAY cap of ₹${cap.toLocaleString()} for ${pmProc} in ${pmState} — potential upcoding. Claimed: ₹${amount.toLocaleString()}.` });
    }
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Regulatory Compliance")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Stay ahead of *IRDAI.*" />
        </h2>
      </section>

      {/* ICD-10 Validator */}
      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-8 max-w-2xl mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-xl text-foreground mb-6">ICD-10 & Procedure Code Validator</h3>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">ICD-10 Diagnosis Code</label>
            <Input value={icd10} onChange={e => setIcd10(e.target.value)} placeholder="e.g. A09, J06, K35" className="bg-secondary border-foreground/10 text-foreground font-body" />
          </div>
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Procedure Code")}</label>
            <Select value={icdProc} onValueChange={setIcdProc}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue placeholder="Select procedure" /></SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {["Consultation", "Surgery", "Lab Test", "Imaging", "Therapy"].map(p => <SelectItem key={p} value={p} className="text-foreground font-body">{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={validateIcd} disabled={!icd10 || !icdProc}
          className="bg-foreground text-background rounded-full px-6 py-3 font-body font-medium cursor-pointer disabled:opacity-50">{t("Validate")}</motion.button>
        <AnimatePresence>
          {icdResult && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-4 liquid-glass rounded-xl p-4 border-l-2 ${icdResult.valid ? "border-green-500" : "border-red-500"}`}>
              <div className="flex items-center gap-2">
                {icdResult.valid ? <CheckCircle className="w-5 h-5 text-green-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                <p className="text-foreground/70 font-body text-sm">{icdResult.msg}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reference table */}
        <div className="mt-6">
          <p className="text-foreground/40 font-body text-xs mb-2">Known High-Risk Mismatches</p>
          <div className="liquid-glass rounded-xl overflow-hidden">
            <Table>
              <TableHeader><TableRow className="border-foreground/10"><TableHead className="text-foreground/40 font-body text-xs">ICD-10</TableHead><TableHead className="text-foreground/40 font-body text-xs">Diagnosis</TableHead><TableHead className="text-foreground/40 font-body text-xs">Risky Procedures</TableHead></TableRow></TableHeader>
              <TableBody>
                {Object.entries(icd10Mismatches).slice(0, 10).map(([code, procs]) => (
                  <TableRow key={code} className="border-foreground/5">
                    <TableCell className="font-body text-foreground/70 text-xs">{code}</TableCell>
                    <TableCell className="font-body text-foreground/50 text-xs">{icd10Names[code]}</TableCell>
                    <TableCell className="font-body text-foreground/50 text-xs">{procs.join(", ")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </motion.div>

      {/* IRDAI Report Generator */}
      <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-8 mt-8 max-w-2xl mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-xl text-foreground mb-6">IRDAI Compliance Report Generator</h3>
        <div className="space-y-4 mb-4">
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Report Period")}</label>
            <Select value={reportPeriod} onValueChange={setReportPeriod}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {["Q1 2026", "Q2 2026", "Full Year 2025"].map(p => <SelectItem key={p} value={p} className="text-foreground font-body">{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Organisation Name")}</label>
            <Input value={orgName} onChange={e => setOrgName(e.target.value)} className="bg-secondary border-foreground/10 text-foreground font-body" />
          </div>
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Prepared By")}</label>
            <Input value={preparedBy} onChange={e => setPreparedBy(e.target.value)} className="bg-secondary border-foreground/10 text-foreground font-body" />
          </div>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={generateReport} disabled={reportLoading}
          className="bg-foreground text-background rounded-full px-8 py-3.5 font-body font-medium cursor-pointer disabled:opacity-50 flex items-center gap-2">
          {reportLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating IRDAI report...</> : reportDone ? <><CheckCircle className="w-5 h-5" /> Report downloaded</> : t("Generate Report")}
        </motion.button>
      </motion.div>

      {/* PMJAY Validator */}
      <motion.div {...fadeUp(0.3)} className="liquid-glass rounded-2xl p-8 mt-8 max-w-2xl mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-xl text-foreground mb-6">Ayushman Bharat / PM-JAY Claim Validator</h3>
        <div className="space-y-4 mb-4">
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Procedure Code")}</label>
            <Select value={pmProc} onValueChange={setPmProc}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue placeholder="Select procedure" /></SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {pmjayProcedures.map(p => <SelectItem key={p} value={p} className="text-foreground font-body">{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("Claimed Amount")} (INR)</label>
            <Input type="number" value={pmAmount} onChange={e => setPmAmount(e.target.value)} placeholder="e.g. 50000" className="bg-secondary border-foreground/10 text-foreground font-body" />
          </div>
          <div>
            <label className="text-xs font-body text-foreground/50 mb-1.5 block">{t("State")}</label>
            <Select value={pmState} onValueChange={setPmState}>
              <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue placeholder="Select state" /></SelectTrigger>
              <SelectContent className="bg-card border-foreground/10">
                {states.map(s => <SelectItem key={s} value={s} className="text-foreground font-body">{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={checkPmjay} disabled={!pmProc || !pmAmount || !pmState}
          className="bg-foreground text-background rounded-full px-6 py-3 font-body font-medium cursor-pointer disabled:opacity-50">{t("Check Eligibility")}</motion.button>
        <AnimatePresence>
          {pmResult && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-4 liquid-glass rounded-xl p-4 border-l-2 ${pmResult.valid ? "border-green-500" : "border-red-500"}`}>
              <div className="flex items-center gap-2">
                {pmResult.valid ? <CheckCircle className="w-5 h-5 text-green-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                <p className="text-foreground/70 font-body text-sm">{pmResult.msg}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PMJAY Reference Table */}
        <div className="mt-6">
          <p className="text-foreground/40 font-body text-xs mb-2">PMJAY Approved Rate Ranges (select procedures)</p>
          <div className="liquid-glass rounded-xl overflow-hidden">
            <Table>
              <TableHeader><TableRow className="border-foreground/10"><TableHead className="text-foreground/40 font-body text-xs">Procedure</TableHead><TableHead className="text-foreground/40 font-body text-xs">Rate Range</TableHead></TableRow></TableHeader>
              <TableBody>
                {Object.entries(pmjayCaps).slice(0, 15).map(([proc, caps]) => {
                  const vals = Object.values(caps);
                  return (
                    <TableRow key={proc} className="border-foreground/5">
                      <TableCell className="font-body text-foreground/70 text-xs">{proc}</TableCell>
                      <TableCell className="font-body text-foreground/50 text-xs">₹{Math.min(...vals).toLocaleString()} – ₹{Math.max(...vals).toLocaleString()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CompliancePage;
