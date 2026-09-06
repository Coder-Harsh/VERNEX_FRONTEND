import React, { useState, useRef, useCallback } from 'react';
import VerificationResults from '../components/VerificationResults';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File as FileIcon, PlayCircle, Loader2, RefreshCw, Activity, Camera } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import { useScreening } from '@/src/context/ScreeningContext';
import Webcam from 'react-webcam'; // ASLI CAMERA IMPORT

export default function DocumentScreening() {
  const navigate = useNavigate();
  const { status, progress, startScreening, resetScreening } = useScreening();
  
  const [fileUploaded, setFileUploaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false); // Camera UI state
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const webcamRef = useRef<Webcam>(null);

  // 1. File Picker function
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFileUploaded(true);
      setIsCameraOpen(false); // File aate hi camera band
    }
  };

  // 2. Base64 to File Converter (Camera se aayi photo ko File me badalna)
  const dataURLtoFile = (dataurl: string, filename: string) => {
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)?.[1],
        bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  // 3. Asli Photo Click karne ka function
  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      const file = dataURLtoFile(imageSrc, "live_capture.jpg");
      setSelectedFile(file);
      setFileUploaded(true);
      setIsCameraOpen(false); // Photo click hote hi camera close
    }
  }, [webcamRef]);

  const handleClear = () => {
    setFileUploaded(false);
    setSelectedFile(null);
    setIsCameraOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    resetScreening();
  };

  const handleStart = () => {
    if (selectedFile) {
      startScreening(selectedFile);
    }
  };

  React.useEffect(() => {
    if (status === 'complete') {
      const timer = setTimeout(() => {
        navigate('/result');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Document Screening</h1>
        <p className="text-slate-400">Upload ID or use live camera for AI analysis.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Screening Input</CardTitle>
          <CardDescription>Upload document securely or capture live feed</CardDescription>
        </CardHeader>
        <CardContent>
          {!fileUploaded ? (
            <div className="space-y-4">
              
              {/* --- NEW ASLI CAMERA UI --- */}
              {isCameraOpen ? (
                <div className="border-2 border-cyan-500/50 rounded-xl overflow-hidden flex flex-col items-center bg-black relative">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ facingMode: "environment" }}
                    className="w-full h-auto max-h-[400px] object-cover"
                    onUserMediaError={(err) => {
                      // A device with no camera, a denied permission, or a
                      // camera already in use by another app/tab all land
                      // here. Without this, react-webcam just shows a blank
                      // black box with no explanation -- not viable for
                      // "works on any device" when plenty of devices won't
                      // have a usable camera or will deny access.
                      const name = (err as any)?.name || '';
                      let message = 'Could not access the camera. Please use "Upload File" instead.';
                      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
                        message = 'Camera access was denied. Allow camera permission in your browser settings, or use "Upload File" instead.';
                      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
                        message = 'No camera was found on this device. Please use "Upload File" instead.';
                      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
                        message = 'The camera is already in use by another app or browser tab. Close it and try again, or use "Upload File" instead.';
                      }
                      setCameraError(message);
                      setIsCameraOpen(false);
                    }}
                  />
                  <div className="absolute bottom-4 flex gap-4">
                    <Button onClick={() => setIsCameraOpen(false)} variant="destructive">
                      Cancel
                    </Button>
                    <Button onClick={capturePhoto} className="bg-cyan-600 hover:bg-cyan-500 text-white">
                      <Camera className="w-4 h-4 mr-2" /> Click Photo
                    </Button>
                  </div>
                </div>
              ) : (
                /* --- DEFAULT UPLOAD UI --- */
                <div className="border-2 border-dashed border-slate-700 rounded-xl p-12 flex flex-col items-center justify-center text-center hover:bg-slate-800/50 transition-colors bg-slate-900/20">
                  {cameraError && (
                    <div className="mb-6 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm max-w-md">
                      {cameraError}
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/jpeg, image/png, application/pdf" 
                  />

                  <div className="flex gap-6 mb-6">
                    {/* UPLOAD BUTTON */}
                    <div className="flex flex-col items-center cursor-pointer hover:scale-105 transition-transform" onClick={triggerFileSelect}>
                      <div className="p-4 bg-slate-800 rounded-full mb-3 hover:bg-slate-700">
                        <UploadCloud className="w-8 h-8 text-cyan-400" />
                      </div>
                      <span className="text-sm font-medium text-slate-300">Upload File</span>
                    </div>

                    {/* LIVE CAMERA BUTTON */}
                    <div className="flex flex-col items-center cursor-pointer hover:scale-105 transition-transform" onClick={() => { setCameraError(null); setIsCameraOpen(true); }}>
                      <div className="p-4 bg-slate-800 rounded-full mb-3 hover:bg-slate-700">
                        <Camera className="w-8 h-8 text-cyan-400" />
                      </div>
                      <span className="text-sm font-medium text-slate-300">Open Camera</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-500">Supported formats: JPG, PNG, PDF</p>
                </div>
              )}

            </div>
          ) : (
            // --- UPLOADED FILE STATUS (SAME AS BEFORE) ---
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700 relative overflow-hidden">
                <div className="w-16 h-16 bg-slate-700 rounded-md flex items-center justify-center flex-shrink-0">
                  <FileIcon className="w-8 h-8 text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-slate-200 truncate">
                    {selectedFile?.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {selectedFile && `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`}
                  </p>
                </div>
              </div>
              
              {/* Progress UI... */}
              {status === 'scanning' && (
                <div className="space-y-4 p-6 border border-cyan-900/50 bg-cyan-950/20 rounded-lg">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-cyan-400 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Live AI Analysis in Progress...
                    </span>
                    <span className="text-slate-300">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}
            </div>
          )}
        </CardContent>
        {fileUploaded && status === 'idle' && (
          <CardFooter className="flex justify-between border-t border-slate-800 pt-6">
            <Button variant="ghost" onClick={handleClear}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Clear
            </Button>
            <Button onClick={handleStart} className="min-w-[150px] bg-cyan-600 hover:bg-cyan-500 text-white">
              <PlayCircle className="w-4 h-4 mr-2" />
              Start Live Scan
            </Button>
          </CardFooter>
        )}
      </Card>
      {fileUploaded && <VerificationResults />}
    </div>
  );
}