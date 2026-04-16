import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { v4 } from "../lib/uuid";

export type Role = "Insurer" | "Investigator" | "Hospital Admin" | "Auditor";
export type CaseStatus = "under_review" | "cleared" | "confirmed_fraud";

export interface Prediction {
  id: string;
  timestamp: Date;
  amount: number;
  procedureCode: string;
  hospitalType: string;
  insuranceStatus: string;
  fraud: boolean;
  confidence: number;
  shapValues: Record<string, number>;
  explanation: string;
}

export interface Case {
  id: string;
  claimId: string;
  amount: number;
  procedure: string;
  hospitalType: string;
  riskScore: number;
  assignedTo: string;
  notes: string;
  status: CaseStatus;
  dateAdded: Date;
}

export interface AuditEntry {
  id: string;
  timestamp: Date;
  action: string;
  claimId: string;
  user: string;
  details: string;
}

interface FraudContextType {
  predictions: Prediction[];
  addPrediction: (p: Omit<Prediction, "id" | "timestamp">) => void;
  clearPredictions: () => void;
  cases: Case[];
  addCase: (c: Omit<Case, "id" | "dateAdded">) => void;
  moveCase: (id: string, status: CaseStatus) => void;
  deleteCase: (id: string) => void;
  updateCaseNotes: (id: string, notes: string) => void;
  auditLog: AuditEntry[];
  logAction: (action: string, claimId: string, details: string) => void;
  currentRole: Role;
  setCurrentRole: (r: Role) => void;
  currentOrg: string;
  setCurrentOrg: (o: string) => void;
}

const FraudContext = createContext<FraudContextType | null>(null);

export function useFraud() {
  const ctx = useContext(FraudContext);
  if (!ctx) throw new Error("useFraud must be inside FraudProvider");
  return ctx;
}

export function FraudProvider({ children }: { children: ReactNode }) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [currentRole, setCurrentRole] = useState<Role>("Investigator");
  const [currentOrg, setCurrentOrg] = useState("SecureInsure Ltd");

  const addPrediction = useCallback((p: Omit<Prediction, "id" | "timestamp">) => {
    setPredictions(prev => [{ ...p, id: v4(), timestamp: new Date() }, ...prev]);
  }, []);

  const clearPredictions = useCallback(() => setPredictions([]), []);

  const addCase = useCallback((c: Omit<Case, "id" | "dateAdded">) => {
    const newCase = { ...c, id: v4(), dateAdded: new Date() };
    setCases(prev => [...prev, newCase]);
    setAuditLog(prev => [{ id: v4(), timestamp: new Date(), action: "Case Created", claimId: c.claimId, user: "Investigator", details: `New case added: ${c.procedure} - ₹${c.amount.toLocaleString()}` }, ...prev]);
  }, []);

  const moveCase = useCallback((id: string, status: CaseStatus) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    const c = cases.find(c => c.id === id);
    setAuditLog(prev => [{ id: v4(), timestamp: new Date(), action: "Case Moved", claimId: c?.claimId || id, user: "Investigator", details: `Moved to ${status.replace("_", " ")}` }, ...prev]);
  }, [cases]);

  const deleteCase = useCallback((id: string) => {
    const c = cases.find(c => c.id === id);
    setCases(prev => prev.filter(c => c.id !== id));
    setAuditLog(prev => [{ id: v4(), timestamp: new Date(), action: "Case Deleted", claimId: c?.claimId || id, user: "Investigator", details: "Case removed" }, ...prev]);
  }, [cases]);

  const updateCaseNotes = useCallback((id: string, notes: string) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, notes } : c));
    setAuditLog(prev => [{ id: v4(), timestamp: new Date(), action: "Note Added", claimId: id, user: "Investigator", details: notes.slice(0, 50) }, ...prev]);
  }, []);

  const logAction = useCallback((action: string, claimId: string, details: string) => {
    setAuditLog(prev => [{ id: v4(), timestamp: new Date(), action, claimId, user: "Investigator", details }, ...prev]);
  }, []);

  return (
    <FraudContext.Provider value={{
      predictions, addPrediction, clearPredictions,
      cases, addCase, moveCase, deleteCase, updateCaseNotes,
      auditLog, logAction,
      currentRole, setCurrentRole,
      currentOrg, setCurrentOrg,
    }}>
      {children}
    </FraudContext.Provider>
  );
}
