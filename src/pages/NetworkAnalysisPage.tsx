import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

const NetworkAnalysisPage = () => {
  const { t } = useTranslation();
  const { predictions, addCase } = useFraud();
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [ringDialog, setRingDialog] = useState<any>(null);

  // Build network data
  const { nodes, links } = useMemo(() => {
    const nodeMap: Record<string, { id: string; type: string; count: number; fraudCount: number }> = {};
    const linkSet: Set<string> = new Set();

    predictions.forEach(p => {
      const hKey = `h:${p.hospitalType}`;
      const pKey = `p:${p.procedureCode}`;
      if (!nodeMap[hKey]) nodeMap[hKey] = { id: hKey, type: "hospital", count: 0, fraudCount: 0 };
      if (!nodeMap[pKey]) nodeMap[pKey] = { id: pKey, type: "procedure", count: 0, fraudCount: 0 };
      nodeMap[hKey].count++; nodeMap[pKey].count++;
      if (p.fraud) { nodeMap[hKey].fraudCount++; nodeMap[pKey].fraudCount++; }
      const linkKey = `${hKey}-${pKey}`;
      linkSet.add(linkKey);
    });

    return {
      nodes: Object.values(nodeMap),
      links: Array.from(linkSet).map(l => { const [s, t] = l.split("-"); return { source: s, target: t }; }),
    };
  }, [predictions]);

  // Fraud rings
  const rings = useMemo(() => {
    const groups: Record<string, typeof predictions> = {};
    predictions.forEach(p => {
      const key = `${p.hospitalType}|${p.procedureCode}|${p.insuranceStatus}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });
    return Object.entries(groups)
      .filter(([_, claims]) => claims.length >= 3 && claims.every(c => c.fraud))
      .map(([key, claims], i) => {
        const [hospital, procedure, insurance] = key.split("|");
        return { id: i + 1, hospital, procedure, insurance, claims, totalValue: claims.reduce((s, c) => s + c.amount, 0) };
      });
  }, [predictions]);

  const sendToCases = (ringClaims: typeof predictions) => {
    ringClaims.forEach(p => {
      addCase({
        claimId: `RING-${p.id.slice(0, 6)}`, amount: p.amount, procedure: p.procedureCode,
        hospitalType: p.hospitalType, riskScore: p.confidence, assignedTo: "Unassigned",
        notes: "Added from fraud ring detection", status: "under_review",
      });
    });
    toast(`${ringClaims.length} cases sent to Case Management`);
    setRingDialog(null);
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Fraud Network")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Fraud doesn't work *alone.*" />
        </h2>
        <p className="max-w-md mx-auto text-foreground/60 font-body font-light text-sm">Map relationships between providers, patients, and intermediaries.</p>
      </section>

      {/* Network Graph (simplified visual) */}
      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-4 max-w-4xl mx-auto mx-6 md:mx-auto" style={{ minHeight: 400 }}>
        {nodes.length > 0 ? (
          <div className="relative h-[400px] overflow-hidden">
            <svg width="100%" height="100%" viewBox="0 0 600 400">
              {links.map((l, i) => {
                const sn = nodes.find(n => n.id === l.source);
                const tn = nodes.find(n => n.id === l.target);
                if (!sn || !tn) return null;
                const si = nodes.indexOf(sn); const ti = nodes.indexOf(tn);
                const sx = 100 + (si % 5) * 100; const sy = 80 + Math.floor(si / 5) * 100;
                const tx = 100 + (ti % 5) * 100; const ty = 80 + Math.floor(ti / 5) * 100;
                return <line key={i} x1={sx} y1={sy} x2={tx} y2={ty} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />;
              })}
              {nodes.map((n, i) => {
                const x = 100 + (i % 5) * 100; const y = 80 + Math.floor(i / 5) * 100;
                const isFraud = n.count > 0 && (n.fraudCount / n.count) > 0.5;
                const isSelected = selectedNode === n.id;
                const radius = 8 + n.count * 3;
                return (
                  <g key={n.id} onClick={() => setSelectedNode(isSelected ? null : n.id)} className="cursor-pointer">
                    <circle cx={x} cy={y} r={radius} fill={isFraud ? "#ef4444" : "#fff"} opacity={selectedNode && !isSelected ? 0.2 : 1} />
                    <text x={x} y={y + radius + 14} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize={9} fontFamily="Barlow">
                      {n.id.split(":")[1]}
                    </text>
                  </g>
                );
              })}
            </svg>
            {selectedNode && (
              <div className="absolute top-4 right-4 liquid-glass rounded-xl p-4 max-w-[200px]">
                <p className="text-foreground font-body text-sm font-medium">{selectedNode.split(":")[1]}</p>
                <p className="text-foreground/50 text-xs font-body">
                  {nodes.find(n => n.id === selectedNode)?.count || 0} claims · {nodes.find(n => n.id === selectedNode)?.fraudCount || 0} fraud
                </p>
              </div>
            )}
            <button onClick={() => setSelectedNode(null)}
              className="absolute bottom-4 right-4 liquid-glass rounded-full px-4 py-2 text-sm font-body text-foreground/60 cursor-pointer">
              {t("Reset View")}
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px] text-foreground/30">
            <ShieldCheck className="w-12 h-12 mb-4" />
            <p className="font-body text-sm">No network data. Submit claims to build the graph.</p>
          </div>
        )}
      </motion.div>

      {/* Fraud Ring Detection */}
      <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-8 mt-6 max-w-4xl mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-lg text-foreground mb-4">Fraud Ring Detection</h3>
        {rings.length === 0 ? (
          <div className="flex items-center gap-3 text-foreground/40">
            <ShieldCheck className="w-6 h-6" />
            <p className="font-body text-sm">{t("No fraud rings detected in current session data.")}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {rings.map(ring => (
              <div key={ring.id} className="liquid-glass rounded-xl p-6 border-l-2 border-red-500">
                <h4 className="font-body font-medium text-foreground text-sm mb-1">
                  Ring #{ring.id} — {ring.claims.length} claims share [{ring.hospital} + {ring.procedure} + {ring.insurance}]
                </h4>
                <p className="text-foreground/50 font-body text-xs mb-3">Total value at risk: ₹{ring.totalValue.toLocaleString()}</p>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setRingDialog(ring)}
                  className="liquid-glass-strong rounded-full px-4 py-2 text-sm font-body text-foreground cursor-pointer">{t("Investigate")}</motion.button>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Ring Dialog */}
      <Dialog open={!!ringDialog} onOpenChange={() => setRingDialog(null)}>
        <DialogContent className="bg-card border-foreground/10 max-w-lg">
          <DialogHeader><DialogTitle className="font-heading italic text-foreground">Fraud Ring #{ringDialog?.id}</DialogTitle></DialogHeader>
          {ringDialog && (
            <div>
              <p className="text-foreground/60 font-body text-sm mb-4">{ringDialog.claims.length} claims detected in this ring.</p>
              <Table>
                <TableHeader>
                  <TableRow className="border-foreground/10">
                    <TableHead className="text-foreground/40 font-body">Amount</TableHead>
                    <TableHead className="text-foreground/40 font-body">Confidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ringDialog.claims.map((c: any) => (
                    <TableRow key={c.id} className="border-foreground/5">
                      <TableCell className="font-body text-foreground/70">₹{c.amount.toLocaleString()}</TableCell>
                      <TableCell className="font-body text-foreground/50">{c.confidence.toFixed(1)}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <DialogFooter>
            <button onClick={() => setRingDialog(null)} className="text-foreground/50 font-body text-sm cursor-pointer px-4 py-2">Close</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => sendToCases(ringDialog.claims)}
              className="bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium cursor-pointer">Send to Case Management</motion.button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NetworkAnalysisPage;
