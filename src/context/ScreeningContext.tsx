import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

// ============================================================
// API CONFIGURATION
// ============================================================

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

if (!API_BASE_URL) {
  console.error(
    "[Config] VITE_API_BASE_URL is not set. " +
      "Set it in your .env file for local development " +
      "or in Vercel Environment Variables for production."
  );
}

// ============================================================
// SCREENING STATUS
// ============================================================

export type ScreeningStatus =
  | "idle"
  | "scanning"
  | "complete";

// ============================================================
// MRZ DATA
// ============================================================

export interface MrzData {
  surname?: string;
  given_names?: string;
}

// ============================================================
// EXTRACTED DATA
// ============================================================

export interface ExtractedData {
  raw_text?: string;

  pan?: string;

  aadhaar?: string | boolean;

  qr_signature_verified?: boolean;

  mrz?: MrzData;

  // Visa / Passport fields
  name?: string;
  nationality?: string;
  date_of_birth?: string;
  passport_number?: string;
  visa_number?: string;
  expiry_date?: string;
  issue_date?: string;
}

// ============================================================
// BACKEND VALIDATION DATA
// ============================================================

export interface ValidationBackendData {
  matches?: string[];

  mismatches?: string[];

  reasons?: string[];

  face_detected?: boolean;

  risk_score?: number;

  risk_level?: string;

  is_photoshopped?: boolean;

  too_perfect?: boolean;

  has_icon?: boolean;

  face_match_score?: number | null;

  face_match_pass?: boolean | null;
}

// ============================================================
// BACKEND SCREENING RESPONSE
// ============================================================

interface ScreeningResponse {
  status?: "success" | "error";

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

// ============================================================
// DOCUMENT DATA
// ============================================================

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

  backendStatus?: ScreeningResponse["status"];

  backendMessage?: string;

  screenedAt?: string;

  // ========================================================
  // PRIMARY DOCUMENT
  // ========================================================

  primaryDocument?: {
    type: string;

    fileName: string;

    extractedData?: ExtractedData;
  };

  // ========================================================
  // SECONDARY DOCUMENT
  // ========================================================

  secondaryDocument?: {
    type: string;

    fileName: string;

    extractedData?: ExtractedData;
  };
}

// ============================================================
// CONTEXT TYPE
// ============================================================

export interface ScreeningContextType {
  status: ScreeningStatus;

  progress: number;

  document: DocumentData | null;

  riskScore: number;

  riskScoreAvailable: boolean;

  // IMPORTANT:
  // Now accepts TWO documents.
  startScreening: (
    primaryFile?: File | null,
    secondaryFile?: File | null
  ) => Promise<void>;

  resetScreening: () => void;
}

// ============================================================
// CREATE CONTEXT
// ============================================================

const ScreeningContext =
  createContext<ScreeningContextType | undefined>(
    undefined
  );

// ============================================================
// SCREENING PROVIDER
// ============================================================

export function ScreeningProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] =
    useState<ScreeningStatus>("idle");

  const [progress, setProgress] =
    useState(0);

  const [document, setDocument] =
    useState<DocumentData | null>(null);

  const [riskScore, setRiskScore] =
    useState(0);

  const [riskScoreAvailable, setRiskScoreAvailable] =
    useState(false);

  // ==========================================================
  // START SCREENING
  // ==========================================================

  const startScreening = async (
    primaryFile?: File | null,
    secondaryFile?: File | null
  ) => {
    setStatus("scanning");
    setProgress(10);

    // ========================================================
    // CHECK BOTH FILES
    // ========================================================

    if (!primaryFile || !secondaryFile) {
      setStatus("idle");
      setProgress(0);

      alert(
        "Please provide both the Visa and Passport before starting screening."
      );

      return;
    }

    // ========================================================
    // CHECK API URL
    // ========================================================

    if (!API_BASE_URL) {
      setStatus("idle");
      setProgress(0);

      alert(
        "Backend URL is not configured. " +
          "Set VITE_API_BASE_URL in your .env file."
      );

      return;
    }

    // ========================================================
    // BASE DOCUMENT
    // ========================================================

    const baseDoc: DocumentData = {
      id: `SCREEN-${Date.now()}`,

      type: "Visa + Passport",

      name: "PROCESSING",

      documentNumber: "ENCRYPTED",

      nationality: "INDIA",

      dob: "ENCRYPTED",

      gender: "N/A",

      issueDate: "ENCRYPTED",

      expiryDate: "ENCRYPTED",

      issuingAuthority: "SECURE NODE",

      primaryDocument: {
        type: "Visa",

        fileName: primaryFile.name,
      },

      secondaryDocument: {
        type: "Passport",

        fileName: secondaryFile.name,
      },
    };

    try {
      // ======================================================
      // CREATE FORMDATA
      // ======================================================

      const formData = new FormData();

      // Primary document = Visa
      formData.append(
        "primary_file",
        primaryFile
      );

      // Secondary document = Passport
      formData.append(
        "secondary_file",
        secondaryFile
      );

      setProgress(30);

      // ======================================================
      // SEND BOTH DOCUMENTS TO BACKEND
      // ======================================================

      const response = await fetch(
        `${API_BASE_URL}/api/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      setProgress(60);

      // ======================================================
      // READ RESPONSE
      // ======================================================

      let data: ScreeningResponse;

      try {
        data =
          (await response.json()) as ScreeningResponse;
      } catch {
        throw new Error(
          "Backend returned an invalid response."
        );
      }

      // ======================================================
      // HTTP ERROR
      // ======================================================

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Backend request failed (${response.status}).`
        );
      }

      // ======================================================
      // EXTRACT RESPONSE DATA
      // ======================================================

      const extracted =
        data.extracted || {};

      const aiMessage =
        data.reasons?.join(" | ") ||
        data.message ||
        "Screening completed";

      const docType =
        data.document_type_guess ||
        data.document_type ||
        "Visa + Passport";

      // ======================================================
      // SUCCESS
      // ======================================================

      if (data.status === "success") {
        setProgress(100);

        setStatus("complete");

        setDocument({
          ...baseDoc,

          type: docType,

          name: aiMessage,

          rawText:
            extracted.raw_text ||
            "No raw text extracted",

          extractedData: extracted,

          fullBackendData: {
            matches: data.matches,

            mismatches: data.mismatches,

            reasons: data.reasons,

            face_detected:
              data.face_detected,

            risk_score:
              data.risk_score,

            risk_level:
              data.risk_level,

            is_photoshopped:
              data.is_photoshopped,

            too_perfect:
              data.too_perfect,

            has_icon:
              data.has_icon,

            face_match_score:
              data.face_match_score,

            face_match_pass:
              data.face_match_pass,
          },

          backendStatus: "success",

          backendMessage:
            data.message,

          screenedAt:
            new Date().toISOString(),

          // ==================================================
          // VISA
          // ==================================================

          primaryDocument: {
            type: "Visa",

            fileName:
              primaryFile.name,

            extractedData:
              extracted,
          },

          // ==================================================
          // PASSPORT
          // ==================================================

          secondaryDocument: {
            type: "Passport",

            fileName:
              secondaryFile.name,
          },
        });

        // ====================================================
        // RISK SCORE
        // ====================================================

        setRiskScore(
          typeof data.risk_score === "number"
            ? data.risk_score
            : 0
        );

        setRiskScoreAvailable(
          typeof data.risk_score === "number"
        );
      }

      // ======================================================
      // BACKEND RETURNED ERROR
      // ======================================================

      else if (data.status === "error") {
        setProgress(100);

        setStatus("complete");

        setDocument({
          ...baseDoc,

          name:
            "Alert: " +
            (data.message ||
              "Backend Failed"),

          fullBackendData: {
            reasons: data.reasons,

            risk_score:
              data.risk_score,

            risk_level:
              data.risk_level,
          },

          backendStatus: "error",

          backendMessage:
            data.message ||
            "The verification service failed to complete the analysis.",

          screenedAt:
            new Date().toISOString(),
        });

        setRiskScore(
          typeof data.risk_score === "number"
            ? data.risk_score
            : 0
        );

        setRiskScoreAvailable(
          typeof data.risk_score === "number"
        );
      }

      // ======================================================
      // UNKNOWN RESPONSE
      // ======================================================

      else {
        throw new Error(
          "Backend returned an unknown screening status."
        );
      }
    } catch (error) {
      console.error(
        "Backend Error:",
        error
      );

      setProgress(0);

      setStatus("idle");

      setDocument(null);

      setRiskScore(0);

      setRiskScoreAvailable(false);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to connect to the backend."
      );
    }
  };

  // ==========================================================
  // RESET SCREENING
  // ==========================================================

  const resetScreening = () => {
    setStatus("idle");

    setProgress(0);

    setDocument(null);

    setRiskScore(0);

    setRiskScoreAvailable(false);
  };

  // ==========================================================
  // PROVIDER
  // ==========================================================

  return (
    <ScreeningContext.Provider
      value={{
        status,

        progress,

        document,

        riskScore,

        riskScoreAvailable,

        startScreening,

        resetScreening,
      }}
    >
      {children}
    </ScreeningContext.Provider>
  );
}

// ============================================================
// USE SCREENING HOOK
// ============================================================

export function useScreening() {
  const context =
    useContext(ScreeningContext);

  if (context === undefined) {
    throw new Error(
      "useScreening must be used within a ScreeningProvider"
    );
  }

  return context;
}