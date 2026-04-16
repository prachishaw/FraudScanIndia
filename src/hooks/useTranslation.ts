import { useState, useCallback } from "react";

const translations: Record<string, string> = {
  // Nav
  "Home": "होम",
  "India Data": "भारत डेटा",
  "About": "हमारे बारे में",
  "Contact": "संपर्क",
  "Detect": "पहचानें",
  "Tools": "उपकरण",
  "Platform": "प्लेटफॉर्म",
  "Batch Upload": "बैच अपलोड",
  "Document Scan": "दस्तावेज़ स्कैन",
  "Network Analysis": "नेटवर्क विश्लेषण",
  "Dashboard": "डैशबोर्ड",
  "Provider Leaderboard": "प्रदाता लीडरबोर्ड",
  "Case Management": "केस प्रबंधन",
  "Compliance": "अनुपालन",
  "Admin": "व्यवस्थापक",

  // Badges
  "AI Detection Engine": "AI पहचान इंजन",
  "Batch Analysis": "बैच विश्लेषण",
  "Analytics": "विश्लेषिकी",
  "Provider Intelligence": "प्रदाता बुद्धिमत्ता",
  "Fraud Network": "धोखाधड़ी नेटवर्क",
  "Regulatory Compliance": "नियामक अनुपालन",
  "Administration": "प्रशासन",
  "AI Document Analysis": "AI दस्तावेज़ विश्लेषण",
  "India Healthcare Data": "भारत स्वास्थ्य डेटा",
  "Get In Touch": "संपर्क करें",
  "About FraudScan": "FraudScan के बारे में",

  // Buttons
  "Analyse Claim": "दावा विश्लेषण करें",
  "Analyse All Claims": "सभी दावों का विश्लेषण करें",
  "Download Template": "टेम्पलेट डाउनलोड करें",
  "Export as CSV": "CSV के रूप में निर्यात",
  "Export as PDF Report": "PDF रिपोर्ट निर्यात",
  "Export Audit Log": "ऑडिट लॉग निर्यात",
  "Generate Report": "रिपोर्ट बनाएं",
  "Scan Document": "दस्तावेज़ स्कैन करें",
  "Validate": "मान्य करें",
  "Check Eligibility": "पात्रता जांचें",
  "Add Case": "केस जोड़ें",
  "Send Message": "संदेश भेजें",
  "Reset View": "दृश्य रीसेट करें",
  "Investigate": "जांच करें",
  "Add to Case Management": "केस प्रबंधन में जोड़ें",
  "Send WhatsApp Alert": "WhatsApp अलर्ट भेजें",
  "Send Email Alert": "ईमेल अलर्ट भेजें",
  "Try the Detector": "डिटेक्टर आज़माएं",

  // Form Labels
  "Billing Amount in INR": "बिलिंग राशि (INR में)",
  "Procedure Code": "प्रक्रिया कोड",
  "Hospital Type": "अस्पताल प्रकार",
  "Insurance Claim Status": "बीमा दावा स्थिति",
  "Amount": "राशि",
  "Claim ID": "दावा ID",
  "Notes": "टिप्पणियाँ",
  "Assign To": "को सौंपें",
  "Organisation Name": "संगठन का नाम",
  "Prepared By": "द्वारा तैयार",
  "Report Period": "रिपोर्ट अवधि",
  "State": "राज्य",
  "Claimed Amount": "दावा राशि",

  // Headings (partial)
  "Total Claims Analysed": "कुल विश्लेषित दावे",
  "Fraud Detected": "धोखाधड़ी पाई गई",
  "High Risk": "उच्च जोखिम",
  "Clean Claims": "स्वच्छ दावे",
  "Under Review": "समीक्षाधीन",
  "Cleared": "मंजूर",
  "Confirmed Fraud": "पुष्ट धोखाधड़ी",
  "No anomalies detected this session.": "इस सत्र में कोई विसंगति नहीं मिली।",
  "No fraud rings detected in current session data.": "वर्तमान सत्र डेटा में कोई धोखाधड़ी रिंग नहीं मिली।",
  "No predictions yet. Submit a claim above.": "अभी तक कोई भविष्यवाणी नहीं। ऊपर एक दावा सबमिट करें।",

  // Misc
  "FRAUD": "धोखाधड़ी",
  "LEGITIMATE": "वैध",
  "HIGH RISK": "उच्च जोखिम",
  "Show All": "सभी दिखाएं",
  "Fraud Only": "केवल धोखाधड़ी",
  "High Risk Only": "केवल उच्च जोखिम",
  "Legitimate Only": "केवल वैध",
};

let globalLang: "en" | "hi" = "en";
let globalListeners: (() => void)[] = [];

export function useTranslation() {
  const [lang, setLangState] = useState<"en" | "hi">(globalLang);

  const setLang = useCallback((l: "en" | "hi") => {
    globalLang = l;
    setLangState(l);
    globalListeners.forEach(fn => fn());
  }, []);

  const toggleLang = useCallback(() => {
    const next = globalLang === "en" ? "hi" : "en";
    setLang(next);
  }, [setLang]);

  const t = useCallback((key: string): string => {
    if (lang === "en") return key;
    return translations[key] || key;
  }, [lang]);

  return { t, lang, toggleLang };
}
