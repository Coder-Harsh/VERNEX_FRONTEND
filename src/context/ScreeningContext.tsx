import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

// ============================================================
// API CONFIGURATION
// ============================================================

// BUG FIX: this always fell back to "http://127.0.0.1:8000" whether or not
// VITE_API_BASE_URL was set, so it could never actually be empty -- meaning
// forgetting to set the real backend URL in Vercel would silently try to
// call 127.0.0.1:8000 on whichever visitor's own machine loaded the site,
// instead of showing a clear warning. The localhost fallback is genuinely
// useful for local development (import.meta.env.DEV is only true when
// running `npm run dev`), so it's kept there, but not in a production build.
const rawApiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
).trim();

export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, "");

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

// BUG FIX: MrzData only had surname/given_names. Your backend's real MRZ
// object also includes passport_number, nationality, sex, birth_date,
// expiry, valid_checks, and reasons -- these were missing entirely, which
// is why OcrExtraction.tsx and DocumentValidation.tsx couldn't reference
// them without a type error, even though the backend was sending them.
export interface MrzData {
  passport_number?: string;
  surname?: string;
  given_names?: string;
  nationality?: string;
  sex?: string;
  birth_date?: string;
  expiry?: string;
  valid_checks?: boolean;
  reasons?: string[];
}

export interface VisaData {
  visa_number?: string | null;
  visa_type?: string | null;
  entries?: string | null;
  duration_of_stay_days?: number | null;
  valid_from?: string | null;
  valid_until?: string | null;
  linked_passport_number?: string | null;
}

// BUG FIX: this had several fields (name, nationality, date_of_birth,
// passport_number, visa_number, expiry_date, issue_date) directly on
// ExtractedData that main.py never actually sends at this level --
// passport fields live nested under `mrz`, visa fields under `visa`, and
// `driving_license`/`qr` weren't here at all despite the backend sending
// them. This now matches main.py's real `extracted = {...}` dict.
export interface ExtractedData {
  raw_text?: string;
  pan?: string;
  aadhaar?: string | boolean;
  driving_license?: string | null;
  visa?: VisaData | null;
  mrz?: MrzData;
  qr?: Record<string, unknown>;
  qr_raw?: string | null;
  qr_signature_verified?: boolean;
  qr_signature_reason?: string | null;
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

      // BUG FIX: this was sending "primary_file"/"secondary_file", field
      // names your backend's /api/upload endpoint doesn't define at all --
      // it expects "file" (required) and "linked_document" (optional). The
      // required "file" field was never being sent, so every request would
      // be rejected before any screening logic ran.

      // Primary document = Visa
      formData.append(
        "file",
        primaryFile
      );

      // Secondary document = Passport
      formData.append(
        "linked_document",
        secondaryFile
      );

      setProgress(30);

      // ======================================================
      // SEND BOTH DOCUMENTS TO BACKEND
      // ======================================================

      const uploadUrl = `${API_BASE_URL}/api/upload`;

      const response = await fetch(
        uploadUrl,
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
      const uploadUrl = `${API_BASE_URL}/api/upload`;

      console.error(
        "Backend Error:",
        uploadUrl,
        error
      );

      setProgress(0);

      setStatus("idle");

      setDocument(null);

      setRiskScore(0);

      setRiskScoreAvailable(false);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to connect to the backend.";

      const isNetworkFailure =
        error instanceof TypeError ||
        /networkerror|failed to fetch|load failed/i.test(message);

      alert(
        isNetworkFailure
          ? `${message}\n\nRequest URL: ${uploadUrl}\n\nCheck that:\n1. VITE_API_BASE_URL matches your active backend/Cloudflare URL (redeploy Vercel after changing it).\n2. The backend and tunnel are running.\n3. FastAPI CORS allows ${window.location.origin}.`
          : message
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