import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  User,
  Loader2,
  AlertCircle,
} from "lucide-react";

// ============================================================
// API CONFIGURATION
// ============================================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

console.log(
  "[AI SHIELD] Login API:",
  `${API_BASE_URL}/api/auth/login`
);

// ============================================================
// LOGIN RESPONSE TYPE
// ============================================================

interface LoginResponse {
  access_token?: string;
  token_type?: string;
  username?: string;
  role?: string;
  detail?: string;
  message?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export default function OfficerLogin() {
  const navigate = useNavigate();

  const [username, setUsername] =
    useState("admin");

  const [password, setPassword] =
    useState("Admin@123");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ==========================================================
  // LOGIN
  // ==========================================================

  const handleLogin = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // ------------------------------------------------------
      // Validate API URL
      // ------------------------------------------------------

      if (!API_BASE_URL) {
        throw new Error(
          "Backend URL is not configured."
        );
      }

      console.log(
        "[AI SHIELD] Attempting officer login..."
      );

      // ------------------------------------------------------
      // Send login request
      // ------------------------------------------------------

      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      console.log(
        "[AI SHIELD] Login HTTP status:",
        response.status
      );

      // ------------------------------------------------------
      // Read response safely
      // ------------------------------------------------------

      const responseText =
        await response.text();

      console.log(
        "[AI SHIELD] Raw login response:",
        responseText
      );

      let data: LoginResponse | null =
        null;

      // ------------------------------------------------------
      // Parse JSON
      // ------------------------------------------------------

      if (responseText) {
        try {
          data = JSON.parse(
            responseText
          ) as LoginResponse;
        } catch {
          throw new Error(
            `Backend returned invalid JSON (${response.status}).`
          );
        }
      }

      // ------------------------------------------------------
      // Empty response
      // ------------------------------------------------------

      if (!data) {
        throw new Error(
          "Backend returned an empty login response."
        );
      }

      // ------------------------------------------------------
      // Backend error
      // ------------------------------------------------------

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            `Login failed (${response.status}).`
        );
      }

      // ------------------------------------------------------
      // IMPORTANT:
      // Check access_token before using it
      // ------------------------------------------------------

      if (
        !data.access_token ||
        typeof data.access_token !== "string"
      ) {
        console.error(
          "[AI SHIELD] Backend login response does not contain access_token:",
          data
        );

        throw new Error(
          "Login response did not contain an access token. Check the backend /api/auth/login endpoint."
        );
      }

      // ======================================================
      // STORE JWT
      // ======================================================

      localStorage.setItem(
        "access_token",
        data.access_token
      );

      localStorage.setItem(
        "username",
        data.username || username
      );

      localStorage.setItem(
        "role",
        data.role || "admin"
      );

      console.log(
        "[AI SHIELD] JWT stored successfully."
      );

      // ======================================================
      // VERIFY TOKEN WAS STORED
      // ======================================================

      const storedToken =
        localStorage.getItem(
          "access_token"
        );

      if (!storedToken) {
        throw new Error(
          "Login succeeded, but the access token could not be stored."
        );
      }

      console.log(
        "[AI SHIELD] Authentication successful."
      );

      // ======================================================
      // GO TO DASHBOARD
      // ======================================================

      navigate("/dashboard");

    } catch (err) {
      console.error(
        "[AI SHIELD] Login error:",
        err
      );

      // ------------------------------------------------------
      // Network / fetch error
      // ------------------------------------------------------

      if (
        err instanceof TypeError &&
        err.message
          .toLowerCase()
          .includes("fetch")
      ) {
        setError(
          "Unable to connect to the AI SHIELD backend. Make sure FastAPI is running at " +
            API_BASE_URL
        );

        return;
      }

      // ------------------------------------------------------
      // Normal error
      // ------------------------------------------------------

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 px-4 transition-colors">

      <div className="w-full max-w-md">

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8">

          {/* ==================================================
              LOGO
          ================================================== */}

          <div className="flex justify-center mb-6">

            <div className="p-4 rounded-2xl bg-blue-100 dark:bg-blue-950/50">

              <ShieldCheck
                className="
                  w-10
                  h-10
                  text-blue-600
                  dark:text-blue-400
                "
              />

            </div>

          </div>

          {/* ==================================================
              TITLE
          ================================================== */}

          <h1
            className="
              text-2xl
              font-bold
              text-center
              text-slate-900
              dark:text-white
            "
          >
            AI SHIELD
          </h1>

          <p
            className="
              text-center
              text-slate-500
              dark:text-slate-400
              mt-2
            "
          >
            Secure Officer Login
          </p>

          {/* ==================================================
              FORM
          ================================================== */}

          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-5"
          >

            {/* =================================================
                USERNAME
            ================================================= */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-slate-700
                  dark:text-slate-300
                  mb-2
                "
              >
                Username
              </label>

              <div className="relative">

                <User
                  className="
                    absolute
                    left-3
                    top-1/2
                    -translate-y-1/2
                    w-5
                    h-5
                    text-slate-400
                  "
                />

                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  className="
                    w-full
                    pl-10
                    pr-4
                    py-3
                    rounded-xl
                    border
                    border-slate-300
                    dark:border-slate-700
                    bg-white
                    dark:bg-slate-800
                    text-slate-900
                    dark:text-white
                    placeholder:text-slate-400
                    outline-none
                    focus:ring-2
                    focus:ring-blue-500
                    transition-colors
                  "
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                />

              </div>

            </div>

            {/* =================================================
                PASSWORD
            ================================================= */}

            <div>

              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-slate-700
                  dark:text-slate-300
                  mb-2
                "
              >
                Password
              </label>

              <div className="relative">

                <Lock
                  className="
                    absolute
                    left-3
                    top-1/2
                    -translate-y-1/2
                    w-5
                    h-5
                    text-slate-400
                  "
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  className="
                    w-full
                    pl-10
                    pr-4
                    py-3
                    rounded-xl
                    border
                    border-slate-300
                    dark:border-slate-700
                    bg-white
                    dark:bg-slate-800
                    text-slate-900
                    dark:text-white
                    placeholder:text-slate-400
                    outline-none
                    focus:ring-2
                    focus:ring-blue-500
                    transition-colors
                  "
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />

              </div>

            </div>

            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  bg-red-50
                  dark:bg-red-950/30
                  border
                  border-red-200
                  dark:border-red-900
                  p-3
                  text-sm
                  text-red-700
                  dark:text-red-400
                "
              >

                <AlertCircle
                  className="
                    w-5
                    h-5
                    flex-shrink-0
                    mt-0.5
                  "
                />

                <span>
                  {error}
                </span>

              </div>

            )}

            {/* =================================================
                LOGIN BUTTON
            ================================================= */}

            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                flex
                items-center
                justify-center
                gap-2
                py-3
                rounded-xl
                bg-blue-600
                hover:bg-blue-700
                disabled:bg-blue-400
                dark:disabled:bg-blue-800
                text-white
                font-semibold
                transition
                duration-200
                disabled:cursor-not-allowed
              "
            >

              {loading ? (
                <>
                  <Loader2
                    className="
                      w-5
                      h-5
                      animate-spin
                    "
                  />

                  Signing in...
                </>
              ) : (
                "Sign In"
              )}

            </button>

          </form>

          {/* ==================================================
              SECURITY MESSAGE
          ================================================== */}

          <div
            className="
              mt-6
              text-center
              text-xs
              text-slate-500
              dark:text-slate-400
            "
          >
            Protected by JWT authentication
          </div>

        </div>

      </div>

    </div>
  );
}