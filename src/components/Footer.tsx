import { Link } from "react-router-dom";
import { Github, Linkedin, ShieldCheck, Cpu } from "lucide-react";

const Footer = () => {
  return (
    <footer className="w-full bg-[#030712] text-slate-400 py-12 border-t border-slate-800/50 mt-auto">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          
          {/* Brand & Rights */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-red-500 h-5 w-5" />
              <span className="text-lg font-bold tracking-tight text-white">
                FraudScan<span className="text-red-500">India</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">
              © 2026 FraudScan India.
            </p>
          </div>

          {/* Credits */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span>Architected by</span>
              <span className="font-bold text-white hover:text-red-400 transition-colors duration-300 cursor-default">
                Prachi Shaw
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-600">
              <Cpu className="h-3 w-3" />
              <span>Full-Stack ML Deployment</span>
            </div>
          </div>

          {/* Navigation & Social */}
          <div className="flex flex-col items-center md:items-end gap-4">
            <div className="flex gap-6 text-xs font-medium">
              <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
              <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
              <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
            </div>
            <div className="flex gap-4">
              <a href="https://github.com/prachishaw" target="_blank" className="p-2 rounded-full bg-slate-900/50 hover:bg-red-500/10 hover:text-red-400 transition-all border border-slate-800" rel="noreferrer">
                <Github className="h-4 w-4" />
              </a>
              <a href="#" target="_blank" className="p-2 rounded-full bg-slate-900/50 hover:bg-blue-500/10 hover:text-blue-400 transition-all border border-slate-800" rel="noreferrer">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Tech Stack Bar */}
        <div className="mt-10 pt-6 border-t border-slate-900/50 flex justify-center">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-700">
            <span>FastAPI</span>
            <span className="text-slate-800">•</span>
            <span>React</span>
            <span className="text-slate-800">•</span>
            <span>SHAP</span>
            <span className="text-slate-800">•</span>
            <span>Scikit-Learn</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
