import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight, AlertTriangle, ShieldCheck, X } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import BlurText from "@/components/BlurText";
import { useFraud } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useState } from "react";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const synth7d = Array.from({ length: 7 }, (_, i) => ({ day: `Day ${i + 1}`, rate: Math.round(15 + Math.random() * 25) }));
const synth30d = Array.from({ length: 30 }, (_, i) => ({ day: `Day ${i + 1}`, rate: Math.round(10 + Math.random() * 30) }));

const DashboardPage = () => {
  const { t } = useTranslation();
  const { predictions } = useFraud();
  const [timeRange, setTimeRange] = useState<"session" | "7d" | "30d">("session");
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const totalClaims = predictions.length;
  const fraudCount = predictions.filter(p => p.fraud).length;
  const fraudRate = totalClaims > 0 ? ((fraudCount / totalClaims) * 100).toFixed(1) : "0";
  const avgConfidence = totalClaims > 0 ? (predictions.reduce((s, p) => s + p.confidence, 0) / totalClaims).toFixed(1) : "0";
  const highestAmount = totalClaims > 0 ? Math.max(...predictions.map(p => p.amount)) : 0;

  const timelineData = useMemo(() => predictions.map((p, i) => ({
    index: i + 1, confidence: p.confidence, fraud: p.fraud,
    time: p.timestamp.toLocaleTimeString(),
  })).reverse(), [predictions]);

  const procedureData = useMemo(() => {
    const map: Record<string, number> = {};
    predictions.filter(p => p.fraud).forEach(p => { map[p.procedureCode] = (map[p.procedureCode] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [predictions]);

  const hospitalPieData = useMemo(() => {
    const map: Record<string, number> = {};
    predictions.filter(p => p.fraud).forEach(p => { map[p.hospitalType] = (map[p.hospitalType] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [predictions]);

  const scatterData = useMemo(() => predictions.map(p => ({
    amount: p.amount, confidence: p.confidence, fraud: p.fraud,
    procedure: p.procedureCode, hospital: p.hospitalType,
  })), [predictions]);

  const trendData = timeRange === "session"
    ? timelineData.map((d, i) => ({ day: d.time, rate: d.confidence }))
    : timeRange === "7d" ? synth7d : synth30d;

  // Alerts
  const alerts = useMemo(() => {
    const a: { id: string; type: "critical" | "warning"; text: string }[] = [];
    predictions.forEach(p => {
      if (p.confidence > 90) a.push({ id: `crit-${p.id}`, type: "critical", text: `🔴 Critical: High-confidence fraud detected — ₹${p.amount.toLocaleString()} claim for ${p.procedureCode}` });
      if (p.amount > 100000 && p.fraud) a.push({ id: `high-${p.id}`, type: "warning", text: `⚠️ High-value claim flagged — ₹${p.amount.toLocaleString()} — verify manually` });
    });
    const hospitalCounts: Record<string, number> = {};
    predictions.filter(p => p.fraud).forEach(p => { hospitalCounts[p.hospitalType] = (hospitalCounts[p.hospitalType] || 0) + 1; });
    Object.entries(hospitalCounts).forEach(([type, count]) => {
      if (count >= 3) a.push({ id: `pattern-${type}`, type: "warning", text: `⚠️ Pattern: Multiple ${type} hospital claims flagged this session` });
    });
    return a.filter(al => !dismissedAlerts.includes(al.id));
  }, [predictions, dismissedAlerts]);

  // Provider mini table
  const providerData = useMemo(() => {
    const map: Record<string, { total: number; fraud: number; totalAmount: number }> = {};
    predictions.forEach(p => {
      if (!map[p.hospitalType]) map[p.hospitalType] = { total: 0, fraud: 0, totalAmount: 0 };
      map[p.hospitalType].total++; map[p.hospitalType].totalAmount += p.amount;
      if (p.fraud) map[p.hospitalType].fraud++;
    });
    return Object.entries(map).map(([type, d]) => ({
      type, total: d.total, fraudRate: ((d.fraud / d.total) * 100).toFixed(0),
      avgAmount: Math.round(d.totalAmount / d.total),
    })).sort((a, b) => parseFloat(b.fraudRate) - parseFloat(a.fraudRate));
  }, [predictions]);

  const COLORS = ["#ffffff", "#a1a1aa", "#71717a", "#52525b"];

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Analytics")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Your fraud *intelligence* at a glance." />
        </h2>
      </section>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-5xl mx-auto px-6 mb-8">
        {[
          { label: t("Total Claims Analysed"), value: totalClaims },
          { label: "Fraud Rate %", value: `${fraudRate}%` },
          { label: "Avg Confidence", value: `${avgConfidence}%` },
          { label: "Highest Risk Amount", value: `₹${highestAmount.toLocaleString()}` },
          { label: "Claims This Session", value: totalClaims },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} {...fadeUp(i * 0.05)} className="liquid-glass rounded-2xl p-6 text-center">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="font-heading italic text-2xl text-foreground">{kpi.value}</motion.div>
            <div className="text-xs text-foreground/40 font-body mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      {totalClaims > 0 ? (
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto px-6">
          {/* Timeline */}
          <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-6 md:col-span-2">
            <h3 className="font-heading italic text-lg text-foreground mb-4">Detection Timeline</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="index" stroke="#666" fontSize={10} />
                <YAxis stroke="#666" fontSize={10} />
                <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12, fontFamily: "Barlow" }} />
                <Line type="monotone" dataKey="confidence" stroke="#fff" strokeWidth={2} dot={{ fill: "#fff", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Bar */}
          <motion.div {...fadeUp(0.15)} className="liquid-glass rounded-2xl p-6">
            <h3 className="font-heading italic text-lg text-foreground mb-4">Fraud by Procedure</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={procedureData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#666" fontSize={9} />
                <YAxis stroke="#666" fontSize={10} />
                <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }} />
                <Bar dataKey="value" fill="#fff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie */}
          <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-6">
            <h3 className="font-heading italic text-lg text-foreground mb-4">Hospital Type Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={hospitalPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {hospitalPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Scatter */}
          <motion.div {...fadeUp(0.25)} className="liquid-glass rounded-2xl p-6 md:col-span-2">
            <h3 className="font-heading italic text-lg text-foreground mb-4">Amount vs Confidence</h3>
            <ResponsiveContainer width="100%" height={250}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="amount" name="Amount" stroke="#666" fontSize={10} />
                <YAxis dataKey="confidence" name="Confidence" stroke="#666" fontSize={10} />
                <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }} cursor={{ strokeDasharray: "3 3" }} />
                <Scatter data={scatterData.filter(d => !d.fraud)} fill="#fff" />
                <Scatter data={scatterData.filter(d => d.fraud)} fill="#ef4444" />
              </ScatterChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      ) : (
        <div className="liquid-glass rounded-2xl p-16 max-w-xl mx-auto text-center mx-6">
          <ShieldCheck className="w-12 h-12 text-foreground/20 mx-auto mb-4" />
          <p className="text-foreground/40 font-body">{t("No predictions yet. Submit a claim above.")}</p>
          <Link to="/detect" className="text-foreground/60 hover:text-foreground font-body text-sm underline underline-offset-4 mt-3 inline-block">Go to Detect →</Link>
        </div>
      )}

      {/* Fraud Trends */}
      <motion.div {...fadeUp(0.3)} className="liquid-glass rounded-2xl p-8 mt-6 max-w-5xl mx-auto mx-6 md:mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <h3 className="font-heading italic text-lg text-foreground">Fraud Trends</h3>
          <div className="flex gap-1">
            {(["session", "7d", "30d"] as const).map(r => (
              <button key={r} onClick={() => setTimeRange(r)}
                className={`liquid-glass rounded-full px-3 py-1 text-xs font-body cursor-pointer ${timeRange === r ? "bg-foreground/10 text-foreground" : "text-foreground/50"}`}>
                {r === "session" ? "This Session" : r === "7d" ? "Last 7 Days" : "Last 30 Days"}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="day" stroke="#666" fontSize={9} />
            <YAxis stroke="#666" fontSize={10} />
            <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }} />
            <Line type="monotone" dataKey="rate" stroke="#fff" strokeWidth={2} fill="#fff" fillOpacity={0.1} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Anomaly Alerts */}
      <motion.div {...fadeUp(0.35)} className="liquid-glass rounded-2xl p-8 mt-6 max-w-5xl mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-lg text-foreground mb-4">Anomaly Alerts</h3>
        {alerts.length === 0 ? (
          <div className="flex items-center gap-3 text-foreground/40">
            <ShieldCheck className="w-6 h-6" />
            <p className="font-body text-sm">{t("No anomalies detected this session.")}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(alert => (
              <div key={alert.id} className={`liquid-glass rounded-xl p-4 border-l-2 ${alert.type === "critical" ? "border-red-500" : "border-yellow-500"} flex items-start justify-between gap-3`}>
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-foreground/60 shrink-0 mt-0.5" />
                  <p className="text-foreground/70 font-body text-sm">{alert.text}</p>
                </div>
                <button onClick={() => setDismissedAlerts(prev => [...prev, alert.id])} className="text-foreground/30 hover:text-foreground cursor-pointer shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Provider Mini Table */}
      {providerData.length > 0 && (
        <motion.div {...fadeUp(0.4)} className="liquid-glass rounded-2xl p-8 mt-6 max-w-5xl mx-auto mx-6 md:mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading italic text-lg text-foreground">Provider Suspicion Tracker</h3>
            <Link to="/providers" className="text-foreground/50 hover:text-foreground font-body text-sm flex items-center gap-1">
              View Full Leaderboard <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-foreground/10">
                <TableHead className="text-foreground/40 font-body">Provider Type</TableHead>
                <TableHead className="text-foreground/40 font-body">Claims</TableHead>
                <TableHead className="text-foreground/40 font-body">Fraud Rate</TableHead>
                <TableHead className="text-foreground/40 font-body">Avg Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providerData.map(p => (
                <TableRow key={p.type} className="border-foreground/5">
                  <TableCell className="font-body text-foreground/70">{p.type}</TableCell>
                  <TableCell className="font-body text-foreground/50">{p.total}</TableCell>
                  <TableCell className="font-body text-foreground/50">{p.fraudRate}%</TableCell>
                  <TableCell className="font-body text-foreground/50">₹{p.avgAmount.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </motion.div>
      )}
    </div>
  );
};

export default DashboardPage;
