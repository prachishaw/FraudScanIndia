import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, Loader2, Lightbulb, X } from "lucide-react";
import BlurText from "@/components/BlurText";
import { useFraud } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

interface Finding { field: string; issue: string; severity: "low" | "medium" | "high" }
interface ScanResult { riskScore: number; findings: Finding[]; summary: string; recommendation: string }

const DocumentScanPage = () => {
  const { t } = useTranslation();
  const { addCase } = useFraud();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [fileError, setFileError] = useState("");

  const handleFile = (f: File) => {
    setFileError("");
    if (f.size > 10 * 1024 * 1024) { setFileError("File size must be under 10MB."); return; }
    if (!f.name.match(/\.(pdf|jpg|jpeg|png)$/i)) { setFileError("Please upload a PDF, JPG, or PNG file."); return; }
    setFile(f); setResult(null);
    if (f.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = e => setPreview(e.target?.result as string);
      reader.readAsDataURL(f);
    } else { setPreview(null); }
  };

  const scanDocument = async () => {
    if (!file) return;
    setLoading(true);
    toast("Analysing document...");

    // Simulate AI analysis (in production this would call Anthropic API)
    await new Promise(r => setTimeout(r, 2500));

    const mockResult: ScanResult = {
      riskScore: Math.round(30 + Math.random() * 60),
      findings: ([
        { field: "Billing Amount", issue: "Amount exceeds standard CGHS rate for this procedure by 280%", severity: "high" as const },
        { field: "Date of Admission", issue: "Admission date falls on a Sunday — hospital was listed as closed", severity: "medium" as const },
        { field: "Procedure Code", issue: "Procedure code B45.2 does not match the stated diagnosis of viral fever", severity: "high" as const },
        { field: "Doctor Signature", issue: "Signature appears digitally copied from a different document", severity: "low" as const },
      ] satisfies Finding[]).slice(0, 2 + Math.floor(Math.random() * 3)),
      summary: "This document shows multiple indicators consistent with billing manipulation. The claimed amount significantly exceeds standard rates, and the procedure code does not align with the diagnosis. Manual verification is recommended before processing this claim.",
      recommendation: "Flag this claim for manual review by the audit team. Cross-reference the procedure code with the patient's medical history and verify the admission date with hospital records.",
    };
    setResult(mockResult);
    setLoading(false);
    toast("Document analysis complete");
  };

  const addToCase = () => {
    if (!result) return;
    addCase({
      claimId: `DOC-${Date.now().toString(36).toUpperCase()}`,
      amount: 0, procedure: "Document Scan", hospitalType: "Unknown",
      riskScore: result.riskScore, assignedTo: "Unassigned",
      notes: result.summary, status: "under_review",
    });
    toast("Added to Case Management");
  };

  const sevBadge = (s: string) => s === "high" ? "bg-red-500/10 text-red-400 border border-red-500/30" : s === "medium" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30" : "bg-foreground/10 text-foreground/60 border border-foreground/20";

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("AI Document Analysis")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Upload a bill. Uncover the *truth.*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm">Upload a discharge summary, hospital bill, or insurance claim. Our AI analyses it for signs of tampering.</p>
      </section>

      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-12 max-w-2xl mx-auto text-center mx-6 md:mx-auto"
        onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
        {!file ? (
          <>
            <Upload className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
            <p className="text-foreground/60 font-body mb-4">Drag & drop a PDF or image file</p>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => fileRef.current?.click()}
              className="liquid-glass-strong rounded-full px-5 py-2.5 text-sm font-body text-foreground cursor-pointer">Browse Files</motion.button>
          </>
        ) : (
          <div>
            {preview && <img src={preview} alt="Preview" className="liquid-glass rounded-xl max-h-48 mx-auto mb-4 object-contain" />}
            {!preview && <div className="liquid-glass rounded-xl p-6 mb-4"><p className="text-foreground font-body text-sm">{file.name}</p><p className="text-foreground/40 text-xs font-body">PDF Document</p></div>}
            <p className="text-foreground/40 text-xs font-body mb-2">{(file.size / 1024).toFixed(1)} KB</p>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setFile(null); setPreview(null); setResult(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="liquid-glass rounded-full px-4 py-1.5 text-xs font-body text-foreground/60 hover:text-foreground cursor-pointer flex items-center gap-1.5 mx-auto">
              <X className="w-3 h-3" /> Remove & upload another
            </motion.button>
          </div>
        )}
        {fileError && <p className="text-accent text-xs mt-3 font-body">{fileError}</p>}
      </motion.div>

      {file && !result && (
        <div className="max-w-2xl mx-auto mt-6 px-6">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={scanDocument} disabled={loading}
            className="bg-foreground text-background rounded-full px-8 py-3.5 w-full font-body font-medium flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Analysing document...</> : t("Scan Document")}
          </motion.button>
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto mt-8 px-6 space-y-6">
            {/* Risk Score */}
            <div className="liquid-glass rounded-2xl p-8 text-center">
              <div className="relative inline-block">
                <svg width="120" height="120" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#333" strokeWidth="8" />
                  <motion.circle cx="60" cy="60" r="50" fill="none" stroke={result.riskScore > 70 ? "#ef4444" : result.riskScore > 40 ? "#eab308" : "#22c55e"}
                    strokeWidth="8" strokeLinecap="round" strokeDasharray={314}
                    initial={{ strokeDashoffset: 314 }} animate={{ strokeDashoffset: 314 - (result.riskScore / 100) * 314 }}
                    transition={{ duration: 1.2, ease: "easeOut" }} transform="rotate(-90 60 60)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-heading italic text-4xl text-foreground">{result.riskScore}</span>
                </div>
              </div>
              <p className="text-foreground/40 font-body text-xs mt-2">Risk Score</p>
            </div>

            {/* Summary */}
            <div className="liquid-glass rounded-2xl p-8">
              <p className="text-foreground/70 font-body font-light italic text-sm">{result.summary}</p>
            </div>

            {/* Findings */}
            {result.findings.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="liquid-glass rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-body ${sevBadge(f.severity)}`}>{f.severity}</span>
                  <span className="font-body font-medium text-foreground text-sm">{f.field}</span>
                </div>
                <p className="text-foreground/60 text-sm font-body">{f.issue}</p>
              </motion.div>
            ))}

            {/* Recommendation */}
            <div className="liquid-glass rounded-xl p-4 border-l-2 border-foreground/40">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-foreground/60 shrink-0 mt-0.5" />
                <p className="text-foreground/60 text-sm font-body">{result.recommendation}</p>
              </div>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={addToCase}
              className="liquid-glass-strong rounded-full px-5 py-2.5 text-sm font-body text-foreground cursor-pointer w-full text-center">
              {t("Add to Case Management")}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DocumentScanPage;
