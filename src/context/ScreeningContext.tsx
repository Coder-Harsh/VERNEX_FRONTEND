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

console.log("[AI SHIELD] API Base URL:", API_BASE_URL);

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

  [key: string]: unknown;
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

  verification_id?: string;

  document_hash?: string;

  database?: Record<string, unknown>;

  security?: Record<string, unknown>;

  blockchain?: Record<string, unknown>;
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

  verificationId?: string;

  documentHash?: string;

  databaseData?: Record<string, unknown>;

  securityData?: Record<string, unknown>;

  blockchainData?: Record<string, unknown>;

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
// HELPER — GET JWT TOKEN
// ============================================================

function getAccessToken(): string | null {
  try {
    return localStorage.getItem("access_token");
  } catch (error) {
    console.error(
      "[AI SHIELD] Unable to access localStorage:",
      error
    );

    return null;
  }
}

// ============================================================
// HELPER — BACKEND ERROR MESSAGE
// ============================================================

function getBackendErrorMessage(
  response: Response,
  data?: ScreeningResponse | null
): string {
  const status = response.status;

  // ----------------------------------------------------------
  // 401 — Authentication
  // ----------------------------------------------------------

  if (status === 401) {
    return (
      "Authentication failed. Please log in again."
    );
  }

  // ----------------------------------------------------------
  // 403 — Permission
  // ----------------------------------------------------------

  if (status === 403) {
    return (
      "Access denied. Your account does not have permission to perform screening."
    );
  }

  // ----------------------------------------------------------
  // 404 — Endpoint
  // ----------------------------------------------------------

  if (status === 404) {
    return (
      "Screening API endpoint was not found. Please check that the backend is running the correct version."
    );
  }

  // ----------------------------------------------------------
  // 413 — File too large
  // ----------------------------------------------------------

  if (status === 413) {
    return (
      "The uploaded document is too large. Please upload a smaller file."
    );
  }

  // ----------------------------------------------------------
  // 422 — Validation error
  // ----------------------------------------------------------

  if (status === 422) {
    return (
      data?.message ||
      "The backend rejected the uploaded data. Please check the document fields and upload format."
    );
  }

  // ----------------------------------------------------------
  // 429 — Rate limit
  // ----------------------------------------------------------

  if (status === 429) {
    return (
      "Too many requests. Please wait a moment and try again."
    );
  }

  // ----------------------------------------------------------
  // 500 — Server error
  // ----------------------------------------------------------

  if (status >= 500) {
    return (
      data?.message ||
      "The AI SHIELD backend encountered an internal server error."
    );
  }

  // ----------------------------------------------------------
  // Generic error
  // ----------------------------------------------------------

  return (
    data?.message ||
    `Backend request failed (${status}).`
  );
}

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
    setProgress(5);

    // ========================================================
    // CHECK API URL
    // ========================================================

    if (!API_BASE_URL) {
      setStatus("idle");
      setProgress(0);

      alert(
        "Backend URL is not configured. Set VITE_API_BASE_URL in your .env file."
      );

      return;
    }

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
    // CHECK AUTHENTICATION
    // ========================================================

    const token = getAccessToken();

    if (!token) {
      setStatus("idle");
      setProgress(0);

      alert(
        "Authentication required. Please log in before starting document screening."
      );

      console.error(
        "[AI SHIELD] No access_token found in localStorage."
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

      /*
       * IMPORTANT
       * ------------------------------------------------------
       * Backend /api/upload expects:
       *
       * file             -> primary document
       * linked_document  -> secondary document
       *
       * Do NOT use:
       * primary_file
       * secondary_file
       */

      formData.append(
        "file",
        primaryFile,
        primaryFile.name
      );

      formData.append(
        "linked_document",
        secondaryFile,
        secondaryFile.name
      );

      console.log(
        "[AI SHIELD] Preparing document upload..."
      );

      console.log(
        "[AI SHIELD] Primary document:",
        primaryFile.name
      );

      console.log(
        "[AI SHIELD] Secondary document:",
        secondaryFile.name
      );

      setProgress(20);

      // ======================================================
      // SEND REQUEST
      // ======================================================

      console.log(
        "[AI SHIELD] Sending request to:",
        `${API_BASE_URL}/api/upload`
      );

      const response = await fetch(
        `${API_BASE_URL}/api/upload`,
        {
          method: "POST",

          headers: {
            /*
             * Backend security middleware requires:
             *
             * Authorization: Bearer <JWT>
             *
             * DO NOT add Content-Type here.
             * Browser automatically creates the correct
             * multipart/form-data boundary for FormData.
             */

            Authorization: `Bearer ${token}`,
          },

          body: formData,
        }
      );

      setProgress(60);

      console.log(
        "[AI SHIELD] Backend response status:",
        response.status
      );

      // ======================================================
      // READ RESPONSE
      // ======================================================

      let data: ScreeningResponse | null = null;

      const responseText = await response.text();

      // ------------------------------------------------------
      // Empty response
      // ------------------------------------------------------

      if (!responseText) {
        if (!response.ok) {
          throw new Error(
            getBackendErrorMessage(response)
          );
        }

        throw new Error(
          "Backend returned an empty response."
        );
      }

      // ------------------------------------------------------
      // Parse JSON
      // ------------------------------------------------------

      try {
        data = JSON.parse(
          responseText
        ) as ScreeningResponse;
      } catch (parseError) {
        console.error(
          "[AI SHIELD] Invalid JSON response:",
          responseText
        );

        if (!response.ok) {
          throw new Error(
            `Backend returned an invalid response (${response.status}).`
          );
        }

        throw new Error(
          "Backend returned an invalid response."
        );
      }

      console.log(
        "[AI SHIELD] Backend response:",
        data
      );

      // ======================================================
      // HTTP ERROR
      // ======================================================

      if (!response.ok) {
        throw new Error(
          getBackendErrorMessage(
            response,
            data
          )
        );
      }

      setProgress(75);

      // ======================================================
      // EXTRACT RESPONSE DATA
      // ======================================================

      const extracted: ExtractedData =
        data.extracted || {};

      const aiMessage =
        data.reasons &&
        data.reasons.length > 0
          ? data.reasons.join(" | ")
          : data.message ||
            "Screening completed";

      const docType =
        data.document_type_guess ||
        data.document_type ||
        "Visa + Passport";

      // ======================================================
      // SUCCESS RESPONSE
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

            mismatches:
              data.mismatches,

            reasons:
              data.reasons,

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

          verificationId:
            data.verification_id,

          documentHash:
            data.document_hash,

          databaseData:
            data.database,

          securityData:
            data.security,

          blockchainData:
            data.blockchain,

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

        const backendRiskScore =
          typeof data.risk_score === "number"
            ? data.risk_score
            : 0;

        setRiskScore(
          backendRiskScore
        );

        setRiskScoreAvailable(
          typeof data.risk_score === "number"
        );

        console.log(
          "[AI SHIELD] Screening completed successfully."
        );

        return;
      }

      // ======================================================
      // BACKEND RETURNED ERROR
      // ======================================================

      if (data.status === "error") {
        setProgress(100);

        setStatus("complete");

        setDocument({
          ...baseDoc,

          name:
            "Alert: " +
            (
              data.message ||
              "Backend verification failed"
            ),

          rawText:
            extracted.raw_text,

          extractedData:
            extracted,

          fullBackendData: {
            matches:
              data.matches,

            mismatches:
              data.mismatches,

            reasons:
              data.reasons,

            risk_score:
              data.risk_score,

            risk_level:
              data.risk_level,

            face_detected:
              data.face_detected,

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

          backendStatus: "error",

          backendMessage:
            data.message ||
            "The verification service failed to complete the analysis.",

          screenedAt:
            new Date().toISOString(),

          verificationId:
            data.verification_id,

          documentHash:
            data.document_hash,

          databaseData:
            data.database,

          securityData:
            data.security,

          blockchainData:
            data.blockchain,
        });

        const backendRiskScore =
          typeof data.risk_score === "number"
            ? data.risk_score
            : 0;

        setRiskScore(
          backendRiskScore
        );

        setRiskScoreAvailable(
          typeof data.risk_score === "number"
        );

        console.warn(
          "[AI SHIELD] Backend completed screening with an error:",
          data
        );

        return;
      }

      // ======================================================
      // UNKNOWN RESPONSE
      // ======================================================

      throw new Error(
        "Backend returned an unknown screening status."
      );
    } catch (error) {
      console.error(
        "[AI SHIELD] Backend Error:",
        error
      );

      setProgress(0);

      setStatus("idle");

      setDocument(null);

      setRiskScore(0);

      setRiskScoreAvailable(false);

      // ======================================================
      // NETWORK ERROR
      // ======================================================

      if (
        error instanceof TypeError &&
        error.message
          .toLowerCase()
          .includes("fetch")
      ) {
        alert(
          "Unable to reach the AI SHIELD backend.\n\n" +
          "Please check:\n" +
          "1. FastAPI backend is running.\n" +
          "2. VITE_API_BASE_URL is correct.\n" +
          "3. CORS allows your frontend URL.\n" +
          "4. The backend is reachable at " +
          `${API_BASE_URL}`
        );

        return;
      }

      // ======================================================
      // NORMAL ERROR
      // ======================================================

      alert(
        error instanceof Error
          ? error.message
          : "Unable to connect to the AI SHIELD backend."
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