import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MoreHorizontal, Plus, GripVertical } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import BlurText from "@/components/BlurText";
import { useFraud, type CaseStatus, type Case } from "@/context/FraudContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import Papa from "papaparse";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" } as const,
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" } as const,
  viewport: { once: true, margin: "-100px" } as const,
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

const columns: { status: CaseStatus; label: string }[] = [
  { status: "under_review", label: "Under Review" },
  { status: "cleared", label: "Cleared" },
  { status: "confirmed_fraud", label: "Confirmed Fraud" },
];

const CaseManagementPage = () => {
  const { t } = useTranslation();
  const { cases, addCase, moveCase, deleteCase, updateCaseNotes, auditLog } = useFraud();
  const [addOpen, setAddOpen] = useState(false);
  const [detailSheet, setDetailSheet] = useState<Case | null>(null);
  const [noteEditId, setNoteEditId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  // Add case form
  const [newClaimId, setNewClaimId] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newProcedure, setNewProcedure] = useState("Consultation");
  const [newNotes, setNewNotes] = useState("");
  const [newAssignTo, setNewAssignTo] = useState("");

  const handleAddCase = () => {
    if (!newClaimId || !newAmount) return;
    addCase({
      claimId: newClaimId, amount: parseFloat(newAmount), procedure: newProcedure,
      hospitalType: "Private", riskScore: 50, assignedTo: newAssignTo || "Unassigned",
      notes: newNotes, status: "under_review",
    });
    setAddOpen(false); setNewClaimId(""); setNewAmount(""); setNewNotes(""); setNewAssignTo("");
    toast("Case added to Under Review");
  };

  const handleDragStart = (e: React.DragEvent, caseId: string) => {
    e.dataTransfer.setData("caseId", caseId);
  };

  const handleDrop = (e: React.DragEvent, status: CaseStatus) => {
    e.preventDefault();
    const caseId = e.dataTransfer.getData("caseId");
    if (caseId) { moveCase(caseId, status); toast(`Case moved to ${status.replace("_", " ")}`); }
  };

  const exportAudit = () => {
    const csv = Papa.unparse(auditLog.slice(0, 50).map(a => ({
      Timestamp: a.timestamp.toLocaleString(), Action: a.action, "Claim ID": a.claimId, User: a.user, Details: a.details,
    })));
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "audit_log.csv"; a.click();
    URL.revokeObjectURL(url); toast("Audit log exported");
  };

  return (
    <div className="bg-background min-h-screen pb-20">
      <section className="pt-40 md:pt-48 pb-8 text-center px-6">
        <motion.div {...fadeUp(0)} className="liquid-glass rounded-full px-3.5 py-1 text-xs font-body inline-block mb-6 text-foreground/70">{t("Case Management")}</motion.div>
        <h2 className="text-3xl md:text-5xl font-heading italic text-foreground tracking-tight mb-4">
          <BlurText text="From *detection* to resolution." />
        </h2>
      </section>

      {/* Kanban Board */}
      <div className="grid md:grid-cols-3 gap-4 max-w-6xl mx-auto px-6">
        {columns.map(col => (
          <div key={col.status} className="liquid-glass rounded-2xl p-4 min-h-[400px]"
            onDragOver={e => e.preventDefault()} onDrop={e => handleDrop(e, col.status)}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading italic text-foreground text-lg flex items-center gap-2">
                {t(col.label)}
                <span className="liquid-glass rounded-full px-2 py-0.5 text-xs font-body">{cases.filter(c => c.status === col.status).length}</span>
              </h3>
              {col.status === "under_review" && (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setAddOpen(true)}
                  className="liquid-glass-strong rounded-full px-4 py-2 text-sm font-body text-foreground cursor-pointer flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> {t("Add Case")}
                </motion.button>
              )}
            </div>
            <AnimatePresence>
              {cases.filter(c => c.status === col.status).map(c => (
                <div key={c.id}
                  draggable onDragStart={(e) => handleDragStart(e, c.id)}
                  className="liquid-glass rounded-xl p-4 mb-3 cursor-grab active:cursor-grabbing">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <GripVertical className="w-4 h-4 text-foreground/20 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-body text-foreground text-sm font-medium">{c.claimId}</p>
                        <p className="text-foreground/50 font-body text-xs">₹{c.amount.toLocaleString()} · {c.procedure}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="cursor-pointer"><MoreHorizontal className="w-4 h-4 text-foreground/40" /></DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-card border-foreground/10">
                        <DropdownMenuItem onClick={() => setDetailSheet(c)} className="text-foreground font-body cursor-pointer">View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setNoteEditId(c.id); setNoteText(c.notes); }} className="text-foreground font-body cursor-pointer">Add Note</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { moveCase(c.id, "cleared"); toast("Case moved to Cleared"); }} className="text-foreground font-body cursor-pointer">Move to Cleared</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { moveCase(c.id, "confirmed_fraud"); toast("Case moved to Confirmed Fraud"); }} className="text-foreground font-body cursor-pointer">Move to Confirmed Fraud</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { deleteCase(c.id); toast("Case deleted"); }} className="text-accent font-body cursor-pointer">Delete Case</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-body ${c.riskScore > 70 ? "bg-red-500/10 text-red-400" : c.riskScore > 40 ? "bg-yellow-500/10 text-yellow-400" : "bg-foreground/10 text-foreground"}`}>
                      Risk: {c.riskScore}
                    </span>
                    <span className="text-foreground/30 text-xs font-body">{c.assignedTo}</span>
                  </div>
                  {/* Inline note edit */}
                  {noteEditId === c.id && (
                    <div className="mt-2">
                      <Textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={2} className="bg-secondary border-foreground/10 text-foreground font-body text-xs resize-none" />
                      <div className="flex gap-2 mt-1">
                        <button onClick={() => { updateCaseNotes(c.id, noteText); setNoteEditId(null); toast("Note added"); }} className="text-xs text-foreground font-body cursor-pointer">Save</button>
                        <button onClick={() => setNoteEditId(null)} className="text-xs text-foreground/40 font-body cursor-pointer">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Audit Trail */}
      <motion.div {...fadeUp(0.2)} className="liquid-glass rounded-2xl p-6 mt-8 max-w-6xl mx-auto mx-6 md:mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading italic text-lg text-foreground">Audit Trail</h3>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={exportAudit}
            className="liquid-glass-strong rounded-full px-5 py-2.5 text-sm font-body text-foreground cursor-pointer">{t("Export Audit Log")}</motion.button>
        </div>
        {auditLog.length === 0 ? (
          <p className="text-foreground/40 font-body text-sm">No audit entries yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-foreground/10">
                <TableHead className="text-foreground/40 font-body">Timestamp</TableHead>
                <TableHead className="text-foreground/40 font-body">Action</TableHead>
                <TableHead className="text-foreground/40 font-body">Claim ID</TableHead>
                <TableHead className="text-foreground/40 font-body">User</TableHead>
                <TableHead className="text-foreground/40 font-body">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.slice(0, 50).map(a => (
                <TableRow key={a.id} className="border-foreground/5">
                  <TableCell className="font-body text-foreground/50 text-xs">{a.timestamp.toLocaleString()}</TableCell>
                  <TableCell className="font-body text-foreground/70 text-xs">{a.action}</TableCell>
                  <TableCell className="font-body text-foreground/50 text-xs">{a.claimId}</TableCell>
                  <TableCell className="font-body text-foreground/50 text-xs">{a.user}</TableCell>
                  <TableCell className="font-body text-foreground/50 text-xs">{a.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </motion.div>

      {/* Add Case Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-card border-foreground/10">
          <DialogHeader><DialogTitle className="font-heading italic text-foreground">Add New Case</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><label className="text-xs font-body text-foreground/50 mb-1 block">Claim ID</label><Input value={newClaimId} onChange={e => setNewClaimId(e.target.value)} className="bg-secondary border-foreground/10 text-foreground font-body" /></div>
            <div><label className="text-xs font-body text-foreground/50 mb-1 block">{t("Amount")}</label><Input type="number" value={newAmount} onChange={e => setNewAmount(e.target.value)} className="bg-secondary border-foreground/10 text-foreground font-body" /></div>
            <div>
              <label className="text-xs font-body text-foreground/50 mb-1 block">Procedure</label>
              <Select value={newProcedure} onValueChange={setNewProcedure}>
                <SelectTrigger className="bg-secondary border-foreground/10 text-foreground font-body"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-foreground/10">
                  {["Consultation", "Surgery", "Lab Test", "Imaging", "Therapy"].map(p => <SelectItem key={p} value={p} className="text-foreground font-body">{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><label className="text-xs font-body text-foreground/50 mb-1 block">{t("Notes")}</label><Textarea value={newNotes} onChange={e => setNewNotes(e.target.value)} className="bg-secondary border-foreground/10 text-foreground font-body resize-none" rows={3} /></div>
            <div><label className="text-xs font-body text-foreground/50 mb-1 block">{t("Assign To")}</label><Input value={newAssignTo} onChange={e => setNewAssignTo(e.target.value)} placeholder="Investigator name" className="bg-secondary border-foreground/10 text-foreground font-body" /></div>
          </div>
          <DialogFooter>
            <button onClick={() => setAddOpen(false)} className="text-foreground/50 font-body text-sm cursor-pointer px-4 py-2">Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleAddCase}
              className="bg-foreground text-background rounded-full px-6 py-2.5 font-body font-medium cursor-pointer">Submit</motion.button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Sheet */}
      <Sheet open={!!detailSheet} onOpenChange={() => setDetailSheet(null)}>
        <SheetContent className="bg-background border-foreground/10 overflow-y-auto">
          <SheetHeader><SheetTitle className="font-heading italic text-foreground">Case: {detailSheet?.claimId}</SheetTitle></SheetHeader>
          {detailSheet && (
            <div className="mt-6 space-y-4">
              <div className="liquid-glass rounded-xl p-4"><div className="text-xs text-foreground/40 font-body">Amount</div><div className="font-heading italic text-2xl text-foreground">₹{detailSheet.amount.toLocaleString()}</div></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="liquid-glass rounded-xl p-3"><div className="text-xs text-foreground/40 font-body">Procedure</div><div className="text-foreground font-body text-sm">{detailSheet.procedure}</div></div>
                <div className="liquid-glass rounded-xl p-3"><div className="text-xs text-foreground/40 font-body">Risk Score</div><div className="text-foreground font-body text-sm">{detailSheet.riskScore}</div></div>
                <div className="liquid-glass rounded-xl p-3"><div className="text-xs text-foreground/40 font-body">Assigned To</div><div className="text-foreground font-body text-sm">{detailSheet.assignedTo}</div></div>
                <div className="liquid-glass rounded-xl p-3"><div className="text-xs text-foreground/40 font-body">Status</div><div className="text-foreground font-body text-sm capitalize">{detailSheet.status.replace("_", " ")}</div></div>
              </div>
              {detailSheet.notes && <div className="liquid-glass rounded-xl p-4"><div className="text-xs text-foreground/40 font-body mb-1">Notes</div><p className="text-foreground/60 font-body text-sm">{detailSheet.notes}</p></div>}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default CaseManagementPage;
