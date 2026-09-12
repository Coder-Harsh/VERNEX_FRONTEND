import React, { useState, useRef, useCallback } from "react";
import VerificationResults from "../components/VerificationResults";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  File as FileIcon,
  PlayCircle,
  Loader2,
  RefreshCw,
  Camera,
  CheckCircle2,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/src/components/ui/card";

import { Button } from "@/src/components/ui/button";
import { Progress } from "@/src/components/ui/progress";
import { useScreening } from "@/src/context/ScreeningContext";
import Webcam from "react-webcam";

export default function DocumentScreening() {
  const navigate = useNavigate();

  const {
    status,
    progress,
    startScreening,
    resetScreening,
  } = useScreening();

  // =====================================================
  // DOCUMENT FILES
  // =====================================================

  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [secondaryFile, setSecondaryFile] = useState<File | null>(null);

  // =====================================================
  // CAMERA STATES
  // =====================================================

  const [primaryCameraOpen, setPrimaryCameraOpen] = useState(false);
  const [secondaryCameraOpen, setSecondaryCameraOpen] = useState(false);

  const [primaryCameraError, setPrimaryCameraError] =
    useState<string | null>(null);

  const [secondaryCameraError, setSecondaryCameraError] =
    useState<string | null>(null);

  // =====================================================
  // REFS
  // =====================================================

  const primaryInputRef = useRef<HTMLInputElement>(null);
  const secondaryInputRef = useRef<HTMLInputElement>(null);

  const primaryWebcamRef = useRef<Webcam>(null);
  const secondaryWebcamRef = useRef<Webcam>(null);

  // =====================================================
  // FILE PICKERS
  // =====================================================

  const triggerPrimarySelect = () => {
    primaryInputRef.current?.click();
  };

  const triggerSecondarySelect = () => {
    secondaryInputRef.current?.click();
  };

  // =====================================================
  // VISA FILE UPLOAD
  // =====================================================

  const handlePrimaryFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setPrimaryFile(file);
    setPrimaryCameraOpen(false);
    setPrimaryCameraError(null);
  };

  // =====================================================
  // PASSPORT FILE UPLOAD
  // =====================================================

  const handleSecondaryFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setSecondaryFile(file);
    setSecondaryCameraOpen(false);
    setSecondaryCameraError(null);
  };

  // =====================================================
  // BASE64 -> FILE
  // =====================================================

  const dataURLtoFile = (
    dataurl: string,
    filename: string
  ): File => {
    const arr = dataurl.split(",");

    const mime =
      arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";

    const bstr = atob(arr[1]);
    const n = bstr.length;
    const u8arr = new Uint8Array(n);

    for (let i = 0; i < n; i++) {
      u8arr[i] = bstr.charCodeAt(i);
    }

    return new File([u8arr], filename, {
      type: mime,
    });
  };

  // =====================================================
  // CAPTURE VISA
  // =====================================================

  const capturePrimaryPhoto = useCallback(() => {
    const imageSrc =
      primaryWebcamRef.current?.getScreenshot();

    if (!imageSrc) {
      setPrimaryCameraError(
        "Could not capture the Visa image. Please try again."
      );
      return;
    }

    const file = dataURLtoFile(
      imageSrc,
      "visa_live_capture.jpg"
    );

    setPrimaryFile(file);
    setPrimaryCameraOpen(false);
    setPrimaryCameraError(null);
  }, []);

  // =====================================================
  // CAPTURE PASSPORT
  // =====================================================

  const captureSecondaryPhoto = useCallback(() => {
    const imageSrc =
      secondaryWebcamRef.current?.getScreenshot();

    if (!imageSrc) {
      setSecondaryCameraError(
        "Could not capture the Passport image. Please try again."
      );
      return;
    }

    const file = dataURLtoFile(
      imageSrc,
      "passport_live_capture.jpg"
    );

    setSecondaryFile(file);
    setSecondaryCameraOpen(false);
    setSecondaryCameraError(null);
  }, []);

  // =====================================================
  // CLEAR EVERYTHING
  // =====================================================

  const handleClear = () => {
    setPrimaryFile(null);
    setSecondaryFile(null);

    setPrimaryCameraOpen(false);
    setSecondaryCameraOpen(false);

    setPrimaryCameraError(null);
    setSecondaryCameraError(null);

    if (primaryInputRef.current) {
      primaryInputRef.current.value = "";
    }

    if (secondaryInputRef.current) {
      secondaryInputRef.current.value = "";
    }

    resetScreening();
  };

  // =====================================================
  // START SCREENING
  // =====================================================

  const handleStart = async () => {
    // Both documents are required
    if (!primaryFile || !secondaryFile) {
      alert(
        "Please upload both Visa and Passport before screening."
      );
      return;
    }

    try {
      console.log("Starting screening...");
      console.log("Visa:", primaryFile.name);
      console.log("Passport:", secondaryFile.name);

      // IMPORTANT:
      // Send BOTH documents to ScreeningContext
      await startScreening(
        primaryFile,
        secondaryFile
      );
    } catch (error) {
      console.error(
        "Screening failed:",
        error
      );

      alert(
        "Screening failed. Please make sure the backend is running."
      );
    }
  };

  // =====================================================
  // NAVIGATE TO RESULT
  // =====================================================

  React.useEffect(() => {
    if (status === "complete") {
      const timer = setTimeout(() => {
        navigate("/result");
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  // =====================================================
  // CAMERA ERROR HELPER
  // =====================================================

  const getCameraError = (
    err: any,
    documentName: string
  ) => {
    const name = err?.name || "";

    if (
      name === "NotAllowedError" ||
      name === "PermissionDeniedError"
    ) {
      return `Camera access was denied. Allow camera permission or use Upload ${documentName} instead.`;
    }

    if (
      name === "NotFoundError" ||
      name === "DevicesNotFoundError"
    ) {
      return `No camera was found. Please use Upload ${documentName} instead.`;
    }

    if (
      name === "NotReadableError" ||
      name === "TrackStartError"
    ) {
      return "The camera is already being used by another application or browser tab.";
    }

    return `Could not access the camera. Please use Upload ${documentName} instead.`;
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* =================================================
          HEADER
      ================================================= */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Document Screening
        </h1>

        <p className="text-slate-500">
          Upload or capture the primary Visa and secondary
          Passport for AI-powered verification.
        </p>
      </div>

      {/* =================================================
          SCREENING CARD
      ================================================= */}

      <Card className="border-slate-200 bg-white shadow-sm">

        <CardHeader>
          <CardTitle className="text-slate-900">
            Screening Input
          </CardTitle>

          <CardDescription className="text-slate-500">
            Both documents are required before screening.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">

          {/* =================================================
              PRIMARY DOCUMENT - VISA
          ================================================= */}

          <div className="space-y-4">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Primary Document
              </h2>

              <p className="text-sm text-slate-500">
                Select or capture the applicant&apos;s Visa.
              </p>
            </div>

            <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-5">

              <div className="mb-5 flex items-center justify-between">

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Document Type
                  </p>

                  <p className="text-lg font-semibold text-cyan-600">
                    Visa
                  </p>
                </div>

                {primaryFile && (
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                )}

              </div>

              {/* VISA CAMERA */}

              {primaryCameraOpen ? (

                <div className="relative flex flex-col items-center overflow-hidden rounded-xl border-2 border-cyan-400/60 bg-black">

                  <Webcam
                    audio={false}
                    ref={primaryWebcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                      facingMode: "environment",
                    }}
                    className="h-auto max-h-[400px] w-full object-cover"
                    onUserMediaError={(err) => {
                      setPrimaryCameraError(
                        getCameraError(err, "Visa")
                      );

                      setPrimaryCameraOpen(false);
                    }}
                  />

                  <div className="absolute bottom-4 flex gap-4">

                    <Button
                      onClick={() =>
                        setPrimaryCameraOpen(false)
                      }
                      variant="destructive"
                    >
                      Cancel
                    </Button>

                    <Button
                      onClick={capturePrimaryPhoto}
                      className="bg-cyan-600 text-white hover:bg-cyan-500"
                    >
                      <Camera className="mr-2 h-4 w-4" />
                      Capture Visa
                    </Button>

                  </div>

                </div>

              ) : (

                <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-8">

                  {primaryCameraError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {primaryCameraError}
                    </div>
                  )}

                  <input
                    type="file"
                    ref={primaryInputRef}
                    onChange={handlePrimaryFileChange}
                    className="hidden"
                    accept="image/jpeg,image/png,application/pdf"
                  />

                  {!primaryFile ? (

                    <div className="flex justify-center gap-10">

                      {/* UPLOAD VISA */}

                      <div
                        className="flex cursor-pointer flex-col items-center transition-transform hover:scale-105"
                        onClick={triggerPrimarySelect}
                      >
                        <div className="mb-3 rounded-full bg-cyan-50 p-4 transition-colors hover:bg-cyan-100">

                          <UploadCloud className="h-8 w-8 text-cyan-600" />

                        </div>

                        <span className="text-sm font-medium text-slate-700">
                          Upload Visa
                        </span>

                      </div>

                      {/* CAPTURE VISA */}

                      <div
                        className="flex cursor-pointer flex-col items-center transition-transform hover:scale-105"
                        onClick={() => {
                          setPrimaryCameraError(null);
                          setSecondaryCameraOpen(false);
                          setPrimaryCameraOpen(true);
                        }}
                      >
                        <div className="mb-3 rounded-full bg-cyan-50 p-4 transition-colors hover:bg-cyan-100">

                          <Camera className="h-8 w-8 text-cyan-600" />

                        </div>

                        <span className="text-sm font-medium text-slate-700">
                          Capture Visa
                        </span>

                      </div>

                    </div>

                  ) : (

                    /* VISA SELECTED */

                    <div className="flex items-center gap-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">

                      <div className="flex h-14 w-14 items-center justify-center rounded-md bg-cyan-50">

                        <FileIcon className="h-7 w-7 text-cyan-600" />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-medium text-slate-800">
                          {primaryFile.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {(
                            primaryFile.size /
                            (1024 * 1024)
                          ).toFixed(2)}{" "}
                          MB
                        </p>

                      </div>

                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />

                    </div>

                  )}

                </div>

              )}

            </div>
          </div>

          {/* =================================================
              SECONDARY DOCUMENT - PASSPORT
          ================================================= */}

          <div className="space-y-4">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Secondary Document
              </h2>

              <p className="text-sm text-slate-500">
                Select or capture the applicant&apos;s Passport.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">

              <div className="mb-5 flex items-center justify-between">

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Document Type
                  </p>

                  <p className="text-lg font-semibold text-cyan-600">
                    Passport
                  </p>
                </div>

                {secondaryFile && (
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                )}

              </div>

              {/* PASSPORT CAMERA */}

              {secondaryCameraOpen ? (

                <div className="relative flex flex-col items-center overflow-hidden rounded-xl border-2 border-cyan-400/60 bg-black">

                  <Webcam
                    audio={false}
                    ref={secondaryWebcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                      facingMode: "environment",
                    }}
                    className="h-auto max-h-[400px] w-full object-cover"
                    onUserMediaError={(err) => {
                      setSecondaryCameraError(
                        getCameraError(err, "Passport")
                      );

                      setSecondaryCameraOpen(false);
                    }}
                  />

                  <div className="absolute bottom-4 flex gap-4">

                    <Button
                      onClick={() =>
                        setSecondaryCameraOpen(false)
                      }
                      variant="destructive"
                    >
                      Cancel
                    </Button>

                    <Button
                      onClick={captureSecondaryPhoto}
                      className="bg-cyan-600 text-white hover:bg-cyan-500"
                    >
                      <Camera className="mr-2 h-4 w-4" />
                      Capture Passport
                    </Button>

                  </div>

                </div>

              ) : (

                <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-8">

                  {secondaryCameraError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {secondaryCameraError}
                    </div>
                  )}

                  <input
                    type="file"
                    ref={secondaryInputRef}
                    onChange={handleSecondaryFileChange}
                    className="hidden"
                    accept="image/jpeg,image/png,application/pdf"
                  />

                  {!secondaryFile ? (

                    <div className="flex justify-center gap-10">

                      {/* UPLOAD PASSPORT */}

                      <div
                        className="flex cursor-pointer flex-col items-center transition-transform hover:scale-105"
                        onClick={triggerSecondarySelect}
                      >
                        <div className="mb-3 rounded-full bg-cyan-50 p-4 transition-colors hover:bg-cyan-100">

                          <UploadCloud className="h-8 w-8 text-cyan-600" />

                        </div>

                        <span className="text-sm font-medium text-slate-700">
                          Upload Passport
                        </span>

                      </div>

                      {/* CAPTURE PASSPORT */}

                      <div
                        className="flex cursor-pointer flex-col items-center transition-transform hover:scale-105"
                        onClick={() => {
                          setSecondaryCameraError(null);
                          setPrimaryCameraOpen(false);
                          setSecondaryCameraOpen(true);
                        }}
                      >
                        <div className="mb-3 rounded-full bg-cyan-50 p-4 transition-colors hover:bg-cyan-100">

                          <Camera className="h-8 w-8 text-cyan-600" />

                        </div>

                        <span className="text-sm font-medium text-slate-700">
                          Capture Passport
                        </span>

                      </div>

                    </div>

                  ) : (

                    /* PASSPORT SELECTED */

                    <div className="flex items-center gap-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">

                      <div className="flex h-14 w-14 items-center justify-center rounded-md bg-cyan-50">

                        <FileIcon className="h-7 w-7 text-cyan-600" />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-medium text-slate-800">
                          {secondaryFile.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {(
                            secondaryFile.size /
                            (1024 * 1024)
                          ).toFixed(2)}{" "}
                          MB
                        </p>

                      </div>

                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />

                    </div>

                  )}

                </div>

              )}

            </div>
          </div>

          {/* =================================================
              AI SCREENING PROGRESS
          ================================================= */}

          {status === "scanning" && (

            <div className="space-y-4 rounded-lg border border-cyan-200 bg-cyan-50/70 p-6">

              <div className="flex justify-between text-sm font-medium">

                <span className="flex items-center gap-2 text-cyan-600">

                  <Loader2 className="h-4 w-4 animate-spin" />

                  Live AI Analysis in Progress...

                </span>

                <span className="text-slate-700">
                  {progress}%
                </span>

              </div>

              <Progress
                value={progress}
                className="h-2"
              />

            </div>

          )}

        </CardContent>

        {/* =================================================
            FOOTER
        ================================================= */}

        {status === "idle" && (

          <CardFooter className="flex justify-between border-t border-slate-200 pt-6">

            {/* CLEAR */}

            <Button
              variant="ghost"
              onClick={handleClear}
              className="text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Clear
            </Button>

            {/* START SCREENING */}

            <Button
              onClick={handleStart}
              disabled={
                !primaryFile ||
                !secondaryFile
              }
              className="min-w-[180px] bg-cyan-600 text-white hover:bg-cyan-500 disabled:opacity-40"
            >
              <PlayCircle className="mr-2 h-4 w-4" />
              Upload & Screen
            </Button>

          </CardFooter>

        )}

      </Card>

      {/* =================================================
          VERIFICATION RESULTS
      ================================================= */}

      {primaryFile && secondaryFile && (
        <VerificationResults />
      )}

    </div>
  );
}