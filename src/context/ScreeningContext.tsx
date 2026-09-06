import React, { createContext, useContext, useState, ReactNode } from 'react';

// BUG FIX: this used to be a hardcoded string literal
// ('https://sih-project-pjlz.onrender.com') duplicated inline at the fetch
// call site. That meant switching backends (Render -> Railway, or local
// testing) required hunting through code for it, which is exactly how a
// stale URL kept quietly breaking things. Now it's read once, here, from a
// Vite environment variable -- set VITE_API_BASE_URL in a local .env file
// for local dev, and in your Vercel project's Settings -> Environment
// Variables for production. Redeploying with a new backend URL is then a
// settings change, not a code change.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

if (!API_BASE_URL) {
  // Loud on purpose: a silently-empty URL would make every screening fail
  // with a confusing generic network error and no indication why.
  console.error(
    '[Config] VITE_API_BASE_URL is not set. Screening requests will fail ' +
    'until it is configured with your backend URL (Vercel: Settings -> ' +
    'Environment Variables; local dev: a .env file in the project root).'
  );
}

export type ScreeningStatus = 'idle' | 'scanning' | 'complete';

export interface MrzData {
  surname?: string;
  given_names?: string;
}

export interface ExtractedData {
  raw_text?: string;
  pan?: string;
  aadhaar?: string | boolean;
  qr_signature_verified?: boolean;
  mrz?: MrzData;
}

export interface ValidationBackendData {
  matches?: string[];
  mismatches?: string[];
  reasons?: string[];
  face_detected?: boolean;
  risk_score?: number;
  risk_level?: string;
  // BUG FIX: these now come straight from the backend instead of being
  // regex-guessed from free-text `reasons` strings elsewhere in the app.
  is_photoshopped?: boolean;
  too_perfect?: boolean;
  has_icon?: boolean;
  face_match_score?: number | null;
  face_match_pass?: boolean | null;
}

interface ScreeningResponse {
  status?: 'success' | 'error';
  message?: string;
  reasons?: string[];
  document_type_guess?: string;
  document_type?: string;
  risk_score?: number;
  risk_level?: string;
  extracted?: ExtractedData;
  matches?: string[];
  mismatches?: string[];
  face_detected?: boolean;
  is_photoshopped?: boolean;
  too_perfect?: boolean;
  has_icon?: boolean;
  face_match_score?: number | null;
  face_match_pass?: boolean | null;
}

export interface DocumentData {
  id: string;
  type: string;
  name: string;
  documentNumber: string;
  nationality: string;
  dob: string;
  gender: string;
  issueDate: string;
  expiryDate: string;
  issuingAuthority: string;
  rawText?: string;
  extractedData?: ExtractedData;
  fullBackendData?: ValidationBackendData;
  backendStatus?: ScreeningResponse['status'];
  backendMessage?: string;
  // BUG FIX: the result page was showing new Date() at render time (i.e.
  // "now", not when screening actually ran) because there was nowhere to
  // store the real timestamp. Captured once, right when the response comes
  // back.
  screenedAt?: string;
}

export interface ScreeningContextType {
  status: ScreeningStatus;
  progress: number;
  document: DocumentData | null;
  riskScore: number;
  riskScoreAvailable: boolean;
  startScreening: (file?: File | null) => Promise<void>;
  resetScreening: () => void;
}

const ScreeningContext = createContext<ScreeningContextType | undefined>(undefined);

export function ScreeningProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ScreeningStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [riskScore, setRiskScore] = useState(0);
  const [riskScoreAvailable, setRiskScoreAvailable] = useState(false);

  const startScreening = async (file?: File | null) => {
    setStatus('scanning');
    setProgress(20); 
    
    const baseDoc: DocumentData = {
      id: 'LIVE-P-10482',
      type: 'Unknown', 
      name: 'PENDING BACKEND DATA',
      documentNumber: 'ENCRYPTED', // Privacy locked
      nationality: 'INDIA',
      dob: 'ENCRYPTED',
      gender: 'M',
      issueDate: 'ENCRYPTED',
      expiryDate: 'ENCRYPTED',
      issuingAuthority: 'SECURE NODE'
    };

    // BUG FIX: this used to silently substitute a fake "dummy content" blob
    // (not even a real image) whenever no file was passed in, and send THAT
    // to the backend for real screening. The backend would then correctly
    // fail to OCR/detect-a-face on garbage bytes and return a maxed-out risk
    // score -- which looked exactly like a genuine document being rejected,
    // when actually no real document was ever screened at all. Failing loudly
    // here instead is what surfaces that distinction to the person using it.
    if (!file) {
      setStatus('idle');
      setProgress(0);
      alert('No document selected. Please choose a file or capture a photo before starting the scan.');
      return;
    }

    if (!API_BASE_URL) {
      setStatus('idle');
      setProgress(0);
      alert(
        'Backend URL is not configured yet. Set VITE_API_BASE_URL in your ' +
        'Vercel project (Settings -> Environment Variables) to your ' +
        'Railway backend URL, then redeploy.'
      );
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      setProgress(50); 

      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      let data: ScreeningResponse;
      try {
        data = await response.json() as ScreeningResponse;
      } catch {
        throw new Error('Backend returned an invalid response.');
      }

      if (!response.ok) {
        throw new Error(data.message || `Backend request failed (${response.status}).`);
      }

      const aiMessage = data.reasons?.join(' | ') || data.message || 'Unknown anomaly detected';
      const docType = data.document_type_guess || data.document_type || 'Unknown Document';
      const extracted = data.extracted || {};

      if (data.status === 'success') {
        setProgress(100);
        setStatus('complete');
        
        setDocument({
            ...baseDoc,
            type: docType,       // Ab "Unknown" nahi, asli card ka naam aayega
            name: aiMessage, 
            rawText: extracted.raw_text || 'No raw text extracted',
            extractedData: extracted,
            fullBackendData: {
              matches: data.matches,
              mismatches: data.mismatches,
              reasons: data.reasons,
              face_detected: data.face_detected,
              risk_score: data.risk_score,
              risk_level: data.risk_level,
              is_photoshopped: data.is_photoshopped,
              too_perfect: data.too_perfect,
              has_icon: data.has_icon,
              face_match_score: data.face_match_score,
              face_match_pass: data.face_match_pass
            },
            backendStatus: 'success',
            backendMessage: data.message,
            screenedAt: new Date().toISOString()
        });
          setRiskScore(typeof data.risk_score === 'number' ? data.risk_score : 0);
          setRiskScoreAvailable(typeof data.risk_score === 'number');
      }
      else if (data.status === 'error') {
        setProgress(100);
        setStatus('complete');
        setDocument({
          ...baseDoc,
          name: "Alert: " + (data.message || "Backend Failed"),
          fullBackendData: {
            reasons: data.reasons,
            risk_score: data.risk_score,
            risk_level: data.risk_level
          },
          backendStatus: 'error',
          backendMessage: data.message || 'The verification service failed to complete the analysis.',
          screenedAt: new Date().toISOString()
        });
        setRiskScore(typeof data.risk_score === 'number' ? data.risk_score : 0);
        setRiskScoreAvailable(typeof data.risk_score === 'number');
      }
      else {
        throw new Error('Backend returned an unknown screening status.');
      }
    } catch (error) {
      console.error("Backend Error:", error);
      setProgress(0);
      setStatus('idle');
      setDocument(null);
      setRiskScore(0);
      setRiskScoreAvailable(false);
      alert(error instanceof Error ? error.message : "Python doesn't connect with the backend!");
    }
  };

  const resetScreening = () => {
    setStatus('idle');
    setProgress(0);
    setDocument(null);
    setRiskScore(0);
    setRiskScoreAvailable(false);
  };

  return (
    <ScreeningContext.Provider value={{ status, progress, document, riskScore, riskScoreAvailable, startScreening, resetScreening }}>
      {children}
    </ScreeningContext.Provider>
  );
}

export function useScreening() {
  const context = useContext(ScreeningContext);
  if (context === undefined) {
    throw new Error('useScreening must be used within a ScreeningProvider');
  }
  return context;
}