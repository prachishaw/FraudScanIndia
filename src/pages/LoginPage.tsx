import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Loader2, Eye, EyeOff, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import BlurText from "@/components/BlurText";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  animate: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const LoginPage = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (isSignup && !name.trim()) e.name = "Name is required";
    if (!email.trim() || !/.+@.+\..+/.test(email)) e.email = "Valid email is required";
    if (!password || password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      console.log(isSignup ? "Sign up:" : "Login:", { email, name });
      setLoading(false);
      // In a real app, this would integrate with auth
    }, 1500);
  };

  return (
    <div className="bg-background min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <motion.div {...fadeUp(0)} className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-6">
            <motion.div
              className="w-3 h-3 rounded-full bg-accent"
              animate={{ scale: [1, 1.4, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            <span className="font-body font-semibold text-foreground text-lg">FraudScan</span>
            <span className="font-heading italic text-muted-foreground text-lg">India</span>
          </div>
          <Shield className="w-12 h-12 text-foreground/20 mx-auto mb-6" />
          <h1 className="text-3xl md:text-4xl font-heading italic text-foreground tracking-tight">
            <BlurText text={isSignup ? "Create your *account.*" : "Welcome *back.*"} />
          </h1>
          <p className="text-foreground/50 font-body font-light text-sm mt-3">
            {isSignup ? "Join the fight against healthcare fraud." : "Sign in to access the detection engine."}
          </p>
        </motion.div>

        {/* Form */}
        <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-10">
          <div className="space-y-5">
            <AnimatePresence mode="wait">
              {isSignup && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <label className="text-xs font-body text-foreground/50 mb-1.5 block">Full Name</label>
                  <Input value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }} placeholder="Your name" className="bg-secondary border-foreground/10 text-foreground font-body" />
                  {errors.name && <p className="text-accent text-xs mt-1">{errors.name}</p>}
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="text-xs font-body text-foreground/50 mb-1.5 block">Email</label>
              <Input value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: "" })); }} placeholder="you@example.com" className="bg-secondary border-foreground/10 text-foreground font-body" />
              {errors.email && <p className="text-accent text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="text-xs font-body text-foreground/50 mb-1.5 block">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: "" })); }}
                  placeholder="••••••••"
                  className="bg-secondary border-foreground/10 text-foreground font-body pr-10"
                />
                <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground cursor-pointer">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-accent text-xs mt-1">{errors.password}</p>}
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={loading}
              className="bg-foreground text-background rounded-full px-8 py-3.5 w-full font-body font-medium flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>{isSignup ? "Create Account" : "Sign In"} <ArrowUpRight className="w-4 h-4" /></>
              )}
            </motion.button>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsSignup(!isSignup); setErrors({}); }}
              className="text-foreground/50 hover:text-foreground font-body text-sm transition-colors cursor-pointer"
            >
              {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
            </button>
          </div>
        </motion.div>

        {/* Back to home */}
        <motion.div {...fadeUp(0.4)} className="text-center mt-8">
          <Link to="/" className="text-foreground/40 hover:text-foreground font-body text-sm transition-colors">
            ← Back to home
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
