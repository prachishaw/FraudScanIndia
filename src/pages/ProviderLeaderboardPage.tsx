import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import BlurText from "@/components/BlurText";
import { useFraud } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { ChevronUp, ChevronDown } from "lucide-react";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const ProviderLeaderboardPage = () => {
  const { t } = useTranslation();
  const { predictions } = useFraud();
  const [sortKey, setSortKey] = useState("suspicionScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const providerData = useMemo(() => {
    const map: Record<string, { total: number; fraud: number; totalAmount: number }> = {};
    predictions.forEach(p => {
      if (!map[p.hospitalType]) map[p.hospitalType] = { total: 0, fraud: 0, totalAmount: 0 };
      map[p.hospitalType].total++; map[p.hospitalType].totalAmount += p.amount;
      if (p.fraud) map[p.hospitalType].fraud++;
    });
    return Object.entries(map).map(([type, d], i) => {
      const fraudRate = d.total > 0 ? (d.fraud / d.total) * 100 : 0;
      const avgAmount = d.total > 0 ? Math.round(d.totalAmount / d.total) : 0;
      const suspicionScore = Math.round((fraudRate * 0.6) + ((avgAmount / 500000) * 0.4) * 100);
      const status = suspicionScore > 70 ? "High Risk" : suspicionScore > 40 ? "Monitor" : "Clean";
      return { rank: i + 1, type, total: d.total, fraudRate: fraudRate.toFixed(0), avgAmount, suspicionScore, status };
    }).sort((a, b) => {
      const aVal = (a as any)[sortKey]; const bVal = (b as any)[sortKey];
      if (typeof aVal === "number") return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      return sortDir === "asc" ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
    }).map((d, i) => ({ ...d, rank: i + 1 }));
  }, [predictions, sortKey, sortDir]);

  const chartData = useMemo(() => {
    const map: Record<string, number> = {};
    predictions.filter(p => p.fraud).forEach(p => { map[p.hospitalType] = (map[p.hospitalType] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [predictions]);

  const patterns = useMemo(() => {
    const msgs: string[] = [];
    const map: Record<string, number> = {};
    predictions.filter(p => p.fraud).forEach(p => { map[p.hospitalType] = (map[p.hospitalType] || 0) + 1; });
    Object.entries(map).forEach(([type, count]) => {
      if (count >= 3) msgs.push(`Pattern Detected: ${type} hospitals have been flagged ${count} times this session — this may indicate a systematic billing issue.`);
    });
    return msgs;
  }, [predictions]);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };
  const SortIcon = ({ col }: { col: string }) => sortKey === col ? (sortDir === "asc" ? <ChevronUp className="w-3 h-3 inline" /> : <ChevronDown className="w-3 h-3 inline" />) : null;

  const statusBadge = (status: string) => {
    if (status === "High Risk") return "bg-red-500/10 text-red-400 border border-red-500/30";
    if (status === "Monitor") return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30";
    return "bg-foreground/10 text-foreground border border-foreground/20";
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Provider Intelligence")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Which providers raise *red flags?*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm">Providers and hospitals that appear repeatedly across suspicious claims are ranked here.</p>
      </section>

      {providerData.length > 0 ? (
        <>
          <div className="liquid-glass rounded-2xl overflow-hidden max-w-5xl mx-auto mx-6 md:mx-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-foreground/10">
                  {[{ key: "rank", label: "Rank" }, { key: "type", label: "Provider Type" }, { key: "total", label: "Claims" }, { key: "fraudRate", label: "Fraud Rate %" }, { key: "avgAmount", label: "Avg Amount" }, { key: "suspicionScore", label: "Suspicion Score" }, { key: "status", label: "Status" }].map(col => (
                    <TableHead key={col.key} onClick={() => toggleSort(col.key)} className="text-foreground/40 font-body cursor-pointer select-none">
                      {col.label} <SortIcon col={col.key} />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {providerData.map(p => (
                  <motion.tr key={p.type} whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }} className="border-foreground/5">
                    <TableCell className="font-body text-foreground/50">{p.rank}</TableCell>
                    <TableCell className="font-body text-foreground/70 font-medium">{p.type}</TableCell>
                    <TableCell className="font-body text-foreground/50">{p.total}</TableCell>
                    <TableCell className="font-body text-foreground/50">{p.fraudRate}%</TableCell>
                    <TableCell className="font-body text-foreground/50">₹{p.avgAmount.toLocaleString()}</TableCell>
                    <TableCell className="font-heading italic text-foreground">{p.suspicionScore}</TableCell>
                    <TableCell><span className={`rounded-full px-2.5 py-0.5 text-xs font-body ${statusBadge(p.status)}`}>{p.status}</span></TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>

          {patterns.length > 0 && (
            <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-8 mt-8 max-w-5xl mx-auto mx-6 md:mx-auto">
              <h3 className="font-heading italic text-lg text-foreground mb-4">Historical Pattern Analysis</h3>
              {patterns.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="liquid-glass rounded-xl p-4 mb-3 border-l-2 border-yellow-500">
                  <p className="text-foreground/70 font-body text-sm">{msg}</p>
                </motion.div>
              ))}
              <ResponsiveContainer width="100%" height={200} className="mt-4">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#666" fontSize={10} />
                  <YAxis stroke="#666" fontSize={10} />
                  <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }} />
                  <Bar dataKey="value" fill="#fff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </>
      ) : (
        <div className="liquid-glass rounded-2xl p-16 max-w-xl mx-auto text-center mx-6">
          <p className="text-foreground/40 font-body">No provider data yet. Submit claims to populate rankings.</p>
        </div>
      )}
    </div>
  );
};

export default ProviderLeaderboardPage;
