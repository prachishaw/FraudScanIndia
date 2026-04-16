import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FraudProvider } from "@/context/FraudContext";
import Navbar from "@/components/Navbar";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import BackToTop from "@/components/BackToTop";
import HomePage from "./pages/HomePage";
import IndiaDataPage from "./pages/IndiaDataPage";
import DetectPage from "./pages/DetectPage";
import ContactPage from "./pages/ContactPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import BatchUploadPage from "./pages/BatchUploadPage";
import DashboardPage from "./pages/DashboardPage";
import ProviderLeaderboardPage from "./pages/ProviderLeaderboardPage";
import CaseManagementPage from "./pages/CaseManagementPage";
import DocumentScanPage from "./pages/DocumentScanPage";
import NetworkAnalysisPage from "./pages/NetworkAnalysisPage";
import CompliancePage from "./pages/CompliancePage";
import AdminPage from "./pages/AdminPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <FraudProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollProgressBar />
          <Navbar />
          <BackToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/india" element={<IndiaDataPage />} />
            <Route path="/detect" element={<DetectPage />} />
            <Route path="/batch" element={<BatchUploadPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/providers" element={<ProviderLeaderboardPage />} />
            <Route path="/cases" element={<CaseManagementPage />} />
            <Route path="/document-scan" element={<DocumentScanPage />} />
            <Route path="/network" element={<NetworkAnalysisPage />} />
            <Route path="/compliance" element={<CompliancePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </FraudProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
