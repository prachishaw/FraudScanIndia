import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Building2, Search, Hospital, FileCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BlurText from "@/components/BlurText";
import { useFraud, type Role } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const roles: { role: Role; icon: any; label: string }[] = [
  { role: "Insurer", icon: Building2, label: "Insurer" },
  { role: "Investigator", icon: Search, label: "Investigator" },
  { role: "Hospital Admin", icon: Hospital, label: "Hospital Admin" },
  { role: "Auditor", icon: FileCheck, label: "Auditor" },
];

const orgs = ["SecureInsure Ltd", "Healthbridge TPA", "NationalCare Insurance", "Apollo Audit Division"];

const AdminPage = () => {
  const { t } = useTranslation();
  const { currentRole, setCurrentRole, currentOrg, setCurrentOrg, clearPredictions, predictions, cases, auditLog } = useFraud();
  const [switchOrgDialog, setSwitchOrgDialog] = useState(false);
  const [pendingOrg, setPendingOrg] = useState("");

  const handleRoleSwitch = (role: Role) => {
    setCurrentRole(role);
    toast(`Switched to ${role} view`);
  };

  const handleOrgSwitch = () => {
    if (pendingOrg && pendingOrg !== currentOrg) {
      setSwitchOrgDialog(true);
    }
  };

  const confirmOrgSwitch = () => {
    clearPredictions();
    setCurrentOrg(pendingOrg);
    setSwitchOrgDialog(false);
    toast(`Switched to ${pendingOrg}`);
  };

  const exportAudit = () => {
    const csv = auditLog.map(a => `${a.timestamp.toISOString()},${a.action},${a.claimId},${a.user},${a.details}`).join("\n");
    const blob = new Blob(["Timestamp,Action,ClaimID,User,Details\n" + csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "full_audit_log.csv"; a.click();
    URL.revokeObjectURL(url); toast("Full audit log exported");
  };

  const roleLinks: Record<Role, { label: string; to: string }[]> = {
    "Insurer": [{ label: "Dashboard", to: "/dashboard" }, { label: "Batch Upload", to: "/batch" }, { label: "Compliance", to: "/compliance" }],
    "Investigator": [{ label: "Case Management", to: "/cases" }, { label: "Network Analysis", to: "/network" }, { label: "Document Scan", to: "/document-scan" }],
    "Hospital Admin": [{ label: "Detect", to: "/detect" }, { label: "Compliance (ICD-10)", to: "/compliance" }],
    "Auditor": [{ label: "Dashboard", to: "/dashboard" }, { label: "Batch Upload", to: "/batch" }, { label: "Case Management", to: "/cases" }, { label: "Network Analysis", to: "/network" }, { label: "Compliance", to: "/compliance" }, { label: "Providers", to: "/providers" }],
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Administration")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="Manage access. *Control* the platform." />
        </h2>
      </section>

      {/* Role Switcher */}
      <motion.div {...fadeUp(0.1)} className="liquid-glass rounded-2xl p-6 max-w-md mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-lg text-foreground mb-4">Select Role</h3>
        <div className="grid grid-cols-2 gap-4">
          {roles.map(r => (
            <motion.button key={r.role} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => handleRoleSwitch(r.role)}
              className={`liquid-glass rounded-xl p-4 cursor-pointer text-center transition-all ${currentRole === r.role ? "border border-foreground/60 bg-foreground/5" : "border border-transparent"}`}>
              <r.icon className="w-8 h-8 text-foreground/60 mx-auto mb-2" />
              <p className="font-body text-foreground text-sm">{r.label}</p>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Role-Based Access */}
      <motion.div {...fadeUp(0.15)} className="liquid-glass rounded-2xl p-8 mt-8 max-w-md mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-lg text-foreground mb-2">Role: {currentRole}</h3>
        <p className="text-foreground/40 font-body text-xs mb-4">
          {currentRole === "Hospital Admin" ? "Hospital admins have read-only access to detection results." : `You have access to the following modules as ${currentRole}.`}
        </p>
        <div className="space-y-2">
          {roleLinks[currentRole].map(link => (
            <Link key={link.to} to={link.to} className="block liquid-glass rounded-xl p-3 text-foreground/70 hover:text-foreground font-body text-sm transition-colors">
              {link.label} →
            </Link>
          ))}
        </div>
        {currentRole === "Insurer" && (
          <div className="liquid-glass rounded-xl p-4 mt-4">
            <p className="text-foreground/50 font-body text-xs">Claims submitted this session: {predictions.length}</p>
          </div>
        )}
        {currentRole === "Investigator" && (
          <div className="liquid-glass rounded-xl p-4 mt-4">
            <p className="text-foreground/50 font-body text-xs">Open cases: {cases.filter(c => c.status === "under_review").length}</p>
          </div>
        )}
        {currentRole === "Auditor" && (
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={exportAudit}
            className="liquid-glass-strong rounded-full px-5 py-2.5 text-sm font-body text-foreground cursor-pointer mt-4 w-full text-center">
            {t("Export Audit Log")}
          </motion.button>
        )}
      </motion.div>

      {/* Multi-tenant */}
      <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-8 mt-8 max-w-md mx-auto mx-6 md:mx-auto">
        <h3 className="font-heading italic text-lg text-foreground mb-4">Active Organisation</h3>
        <p className="text-foreground/50 font-body text-xs mb-4">Current: {currentOrg}</p>
        <Select value={pendingOrg || currentOrg} onValueChange={v => { setPendingOrg(v); }}>
          <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card border-foreground/10">
            {orgs.map(o => <SelectItem key={o} value={o} className="text-foreground font-body">{o}</SelectItem>)}
          </SelectContent>
        </Select>
        {pendingOrg && pendingOrg !== currentOrg && (
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleOrgSwitch}
            className="bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium cursor-pointer mt-4 w-full">Switch Organisation</motion.button>
        )}
      </motion.div>

      {/* Org switch confirmation dialog */}
      <Dialog open={switchOrgDialog} onOpenChange={setSwitchOrgDialog}>
        <DialogContent className="bg-card border-foreground/10">
          <DialogHeader><DialogTitle className="font-heading italic text-foreground">Switch Organisation?</DialogTitle></DialogHeader>
          <p className="text-foreground/60 font-body text-sm">Switching organisation will clear your current session data. Continue?</p>
          <DialogFooter>
            <button onClick={() => setSwitchOrgDialog(false)} className="text-foreground/50 font-body text-sm cursor-pointer px-4 py-2">Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={confirmOrgSwitch}
              className="bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium cursor-pointer">Yes, Switch</motion.button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPage;
