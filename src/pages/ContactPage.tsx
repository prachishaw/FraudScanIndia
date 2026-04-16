import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileWarning, Handshake, CheckCircle, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BlurText from "@/components/BlurText";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportSent, setReportSent] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Name is required";
    if (!email.trim() || !/.+@.+\..+/.test(email)) e.email = "Valid email is required";
    if (!subject) e.subject = "Subject is required";
    if (!message.trim() || message.trim().length < 20) e.message = "Message must be at least 20 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      console.log("Contact form:", { name, email, subject, message });
      setLoading(false);
      setSent(true);
      setName(""); setEmail(""); setSubject(""); setMessage("");
      setTimeout(() => setSent(false), 5000);
    }, 1500);
  };

  const handleReport = () => {
    console.log("Anonymous report:", reportText);
    setReportSent(true);
    setReportText("");
    setTimeout(() => { setReportSent(false); setReportOpen(false); }, 3000);
  };

  const scrollToForm = (presetSubject: string) => {
    setSubject(presetSubject);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Header */}
      <section className="pt-40 md:pt-48 pb-16 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">
          Get In Touch
        </motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Let's *talk* fraud." />
        </h2>
        <p className="max-w-sm mx-auto text-foreground/60 font-body font-light text-sm md:text-base text-center">
          Report a claim, integrate our API, or collaborate on research.
        </p>
      </section>

      {/* Contact Form */}
      <div ref={formRef} id="contact-form">
        <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-12 max-w-md mx-auto mx-6 md:mx-auto">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-confidence-low mx-auto mb-4" />
                <p className="font-heading italic text-xl text-foreground mb-2">Message sent!</p>
                <p className="text-foreground/50 font-body text-sm">We'll get back to you within 24 hours.</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                <div>
                  <label className="text-xs font-body text-foreground/50 mb-1.5 block">Name</label>
                  <Input value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }} placeholder="Your name" className="bg-secondary border-foreground/10 text-foreground font-body" />
                  {errors.name && <p className="text-accent text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="text-xs font-body text-foreground/50 mb-1.5 block">Email</label>
                  <Input value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: "" })); }} placeholder="you@example.com" className="bg-secondary border-foreground/10 text-foreground font-body" />
                  {errors.email && <p className="text-accent text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="text-xs font-body text-foreground/50 mb-1.5 block">Subject</label>
                  <Select value={subject} onValueChange={(v) => { setSubject(v); setErrors((p) => ({ ...p, subject: "" })); }}>
                    <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-foreground/10">
                      {["Report a Claim", "Partnership", "Research", "General"].map((s) => (
                        <SelectItem key={s} value={s} className="text-foreground font-body">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.subject && <p className="text-accent text-xs mt-1">{errors.subject}</p>}
                </div>
                <div>
                  <label className="text-xs font-body text-foreground/50 mb-1.5 block">Message</label>
                  <Textarea value={message} onChange={(e) => { setMessage(e.target.value); setErrors((p) => ({ ...p, message: "" })); }} placeholder="Tell us more..." rows={4} className="bg-secondary border-foreground/10 text-foreground font-body resize-none" />
                  {errors.message && <p className="text-accent text-xs mt-1">{errors.message}</p>}
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-foreground text-background rounded-full px-8 py-3.5 w-full font-body font-medium flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Message"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-2 gap-6 mt-20 max-w-2xl mx-auto px-8">
        {[
          {
            icon: FileWarning,
            title: "Report a Suspicious Claim",
            desc: "Spotted irregular billing? Share it anonymously.",
            cta: "Report Now",
            action: () => setReportOpen(true),
          },
          {
            icon: Handshake,
            title: "Partner With Us",
            desc: "Insurers and hospitals — integrate FraudScan's API.",
            cta: "Get API Access",
            action: () => scrollToForm("Partnership"),
          },
        ].map((card, i) => (
          <motion.div key={card.title} {...fadeUp(0.1 + i * 0.1)} whileHover={{ scale: 1.02, y: -4 }} className="liquid-glass rounded-2xl p-10">
            <card.icon className="w-8 h-8 text-foreground/70 mb-4" />
            <h3 className="font-heading italic text-xl text-foreground mb-2">{card.title}</h3>
            <p className="text-foreground/50 font-body font-light text-sm mb-4">{card.desc}</p>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={card.action} className="liquid-glass-strong rounded-full px-4 py-2 text-sm font-body text-foreground cursor-pointer">
              {card.cta}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {reportOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-background/80 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="liquid-glass rounded-2xl p-8 max-w-md w-full relative">
              <button onClick={() => setReportOpen(false)} className="absolute top-4 right-4 text-foreground/50 hover:text-foreground cursor-pointer">
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-heading italic text-xl text-foreground mb-4">Anonymous Report</h3>
              {reportSent ? (
                <div className="text-center py-4">
                  <CheckCircle className="w-10 h-10 text-confidence-low mx-auto mb-3" />
                  <p className="text-foreground/70 font-body">Report submitted. Thank you.</p>
                </div>
              ) : (
                <>
                  <Textarea value={reportText} onChange={(e) => setReportText(e.target.value)} placeholder="Describe the suspicious activity..." rows={5} className="bg-secondary border-foreground/10 text-foreground font-body resize-none mb-4" />
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleReport} className="bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium w-full cursor-pointer">
                    Submit Report
                  </motion.button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContactPage;
