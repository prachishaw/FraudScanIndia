import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Menu, X, ChevronDown } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "India Data", to: "/india" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const toolsLinks = [
  { label: "Detect", to: "/detect", desc: "Single claim analysis" },
  { label: "Batch Upload", to: "/batch", desc: "CSV/Excel bulk analysis" },
  { label: "Document Scan", to: "/document-scan", desc: "PDF/image AI vision" },
  { label: "Network Analysis", to: "/network", desc: "Fraud ring mapping" },
];

const platformLinks = [
  { label: "Dashboard", to: "/dashboard", desc: "Analytics overview" },
  { label: "Provider Leaderboard", to: "/providers", desc: "Hospital rankings" },
  { label: "Case Management", to: "/cases", desc: "Investigator workflow" },
  { label: "Compliance", to: "/compliance", desc: "IRDAI reports" },
];

const Navbar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState<{ accuracy: number; samples: number } | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [platformOpen, setPlatformOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const platformRef = useRef<HTMLDivElement>(null);
  const { t, lang, toggleLang } = useTranslation();

  useEffect(() => {
    fetch("https://detect-with-heart.onrender.com/stats")
      .then((r) => r.json())
      .then((d) => setStats({ accuracy: d.accuracy, samples: d.training_samples }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (toolsRef.current && !toolsRef.current.contains(target)) {
        setToolsOpen(false);
      }

      if (platformRef.current && !platformRef.current.contains(target)) {
        setPlatformOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, []);

  useEffect(() => { setOpen(false); setToolsOpen(false); setPlatformOpen(false); }, [location]);

  const breadcrumbMap: Record<string, string> = {
    "/": "Home", "/india": "Home > India Data", "/detect": "Home > Detect",
    "/contact": "Home > Contact", "/about": "Home > About", "/login": "Home > Login",
    "/batch": "Home > Batch Upload", "/dashboard": "Home > Dashboard",
    "/providers": "Home > Providers", "/cases": "Home > Cases",
    "/document-scan": "Home > Document Scan", "/network": "Home > Network",
    "/compliance": "Home > Compliance", "/admin": "Home > Admin",
  };

  return (
    <>
      <nav className="fixed top-4 left-4 right-4 z-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <motion.div className="w-2 h-2 rounded-full bg-accent" animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
            <span className="font-body font-semibold text-foreground text-sm">FraudScan</span>
            <span className="font-heading italic text-muted-foreground text-sm">India</span>
          </Link>
          {stats && (
            <div className="hidden md:flex liquid-glass rounded-full px-3 py-1 text-xs font-body text-foreground/60 ml-2 items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-confidence-low animate-pulse" />
              {((stats.accuracy ?? 0) * 100).toFixed(1)}% accurate · {stats.samples?.toLocaleString() || "0"} samples
            </div>
          )}
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex liquid-glass overflow-visible rounded-full px-1.5 py-1 items-center gap-0.5">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} className={`px-4 py-1.5 rounded-full text-sm font-body transition-colors ${location.pathname === link.to ? "bg-foreground/10 text-foreground" : "text-foreground/60 hover:text-foreground"}`}>
              {t(link.label)}
            </Link>
          ))}

          {/* Tools dropdown */}
          <div ref={toolsRef} className="relative" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
            <button
              type="button"
              aria-expanded={toolsOpen}
              className="px-4 py-1.5 rounded-full text-sm font-body text-foreground/60 hover:text-foreground flex items-center gap-1 cursor-pointer"
              onClick={() => {
                setToolsOpen((prev) => !prev);
                setPlatformOpen(false);
              }}
            >
              {t("Tools")} <ChevronDown className="w-3 h-3" />
            </button>
            <AnimatePresence>
              {toolsOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 pt-2">
                  <div className="liquid-glass-strong rounded-xl p-2 min-w-[220px]">
                    {toolsLinks.map((link) => (
                      <Link key={link.to} to={link.to} className="block px-4 py-2.5 rounded-lg text-sm font-body text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors">
                        <div className="font-medium">{t(link.label)}</div>
                        <div className="text-xs text-foreground/40">{link.desc}</div>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Platform dropdown */}
          <div ref={platformRef} className="relative" onMouseEnter={() => setPlatformOpen(true)} onMouseLeave={() => setPlatformOpen(false)}>
            <button
              type="button"
              aria-expanded={platformOpen}
              className="px-4 py-1.5 rounded-full text-sm font-body text-foreground/60 hover:text-foreground flex items-center gap-1 cursor-pointer"
              onClick={() => {
                setPlatformOpen((prev) => !prev);
                setToolsOpen(false);
              }}
            >
              {t("Platform")} <ChevronDown className="w-3 h-3" />
            </button>
            <AnimatePresence>
              {platformOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                  className="absolute top-full right-0 pt-2">
                  <div className="liquid-glass-strong rounded-xl p-2 min-w-[220px]">
                    {platformLinks.map((link) => (
                      <Link key={link.to} to={link.to} className="block px-4 py-2.5 rounded-lg text-sm font-body text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors">
                        <div className="font-medium">{t(link.label)}</div>
                        <div className="text-xs text-foreground/40">{link.desc}</div>
                      </Link>
                    ))}
                    <Link to="/admin" className="block px-4 py-2.5 rounded-lg text-sm font-body text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors">
                      <div className="font-medium">{t("Admin")}</div>
                      <div className="text-xs text-foreground/40">Access control</div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link to="/detect" className="flex items-center gap-1 bg-foreground text-background rounded-full px-4 py-1.5 text-sm font-body font-medium">
            {t("Detect")} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Language toggle + mobile */}
        <div className="flex items-center gap-2">
          <button onClick={toggleLang} className="liquid-glass rounded-full px-3 py-1.5 text-xs font-body text-foreground/70 hover:text-foreground cursor-pointer">
            {lang === "en" ? "EN / हिं" : "हिं / EN"}
          </button>
          <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-4 right-4 z-50 liquid-glass-strong rounded-2xl p-6 md:hidden max-h-[80vh] overflow-y-auto">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} className="text-foreground/70 hover:text-foreground font-body text-lg flex items-center gap-2 py-1">
                  {location.pathname === link.to && <span className="text-foreground">•</span>}
                  {t(link.label)}
                </Link>
              ))}
              <div className="text-foreground/40 text-xs font-body uppercase tracking-widest mt-3 mb-1">{t("Tools")}</div>
              {toolsLinks.map((link) => (
                <Link key={link.to} to={link.to} className="text-foreground/70 hover:text-foreground font-body text-base py-1 pl-2">{t(link.label)}</Link>
              ))}
              <div className="text-foreground/40 text-xs font-body uppercase tracking-widest mt-3 mb-1">{t("Platform")}</div>
              {platformLinks.map((link) => (
                <Link key={link.to} to={link.to} className="text-foreground/70 hover:text-foreground font-body text-base py-1 pl-2">{t(link.label)}</Link>
              ))}
              <Link to="/admin" className="text-foreground/70 hover:text-foreground font-body text-base py-1 pl-2">{t("Admin")}</Link>
              <Link to="/detect" className="flex items-center gap-2 bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium text-center justify-center mt-3">
                {t("Detect")} <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {location.pathname !== "/" && (
        <div className="pt-20 pb-0 px-8 text-xs text-foreground/30 font-body">
          {breadcrumbMap[location.pathname] || "Home"}
        </div>
      )}
    </>
  );
};

export default Navbar;
