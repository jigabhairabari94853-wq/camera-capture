import { useCamera } from "@/camera/useCamera";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Camera, Circle, Download, RotateCcw, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

export default function App() {
  const {
    isActive,
    isSupported,
    error,
    isLoading,
    startCamera,
    stopCamera,
    capturePhoto,
    videoRef,
    canvasRef,
  } = useCamera({
    facingMode: "environment",
    quality: 0.95,
    format: "image/jpeg",
  });

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleStartCamera = useCallback(async () => {
    const ok = await startCamera();
    if (ok) {
      timerRef.current = setInterval(
        () => setElapsedSeconds((s) => s + 1),
        1000,
      );
    }
  }, [startCamera]);

  const handleStopCamera = useCallback(async () => {
    await stopCamera();
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setElapsedSeconds(0);
  }, [stopCamera]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const handleCapture = useCallback(async () => {
    if (!isActive) return;
    setIsCapturing(true);
    const file = await capturePhoto();
    if (file) {
      const url = URL.createObjectURL(file);
      setCapturedImage(url);
      toast.success("Photo captured!");
    } else {
      toast.error("Failed to capture photo.");
    }
    setTimeout(() => setIsCapturing(false), 350);
  }, [isActive, capturePhoto]);

  const handleDownload = useCallback(() => {
    if (!capturedImage) return;
    const a = document.createElement("a");
    a.href = capturedImage;
    a.download = `photo-${Date.now()}.jpg`;
    a.click();
    toast.success("Photo saved to device!");
  }, [capturedImage]);

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster />

      {/* Header */}
      <header className="bg-slate-hero px-6 py-4 flex items-center gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">
              CamCapture
            </h1>
            <p className="text-white/50 text-xs">Professional Camera Tool</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {isActive && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-red-400 bg-red-400/10 border border-red-400/20 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              LIVE
            </span>
          )}
        </div>
      </header>

      {/* Hero section */}
      <main className="flex-1">
        <section className="bg-slate-hero px-6 py-8">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Camera Preview */}
            <div
              data-ocid="camera.card"
              className="bg-white/10 backdrop-blur rounded-2xl overflow-hidden shadow-card border border-white/10"
            >
              {/* HUD top bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  {isActive && (
                    <span className="flex items-center gap-1 text-xs font-bold text-red-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                      REC
                    </span>
                  )}
                </div>
                <span className="text-white/60 text-xs font-mono">
                  {isActive ? formatTime(elapsedSeconds) : "--:--"}
                </span>
                <span className="text-white/60 text-xs font-semibold tracking-wide">
                  1920×1080
                </span>
              </div>

              {/* Video feed */}
              <div
                className="relative bg-black"
                style={{ aspectRatio: "16/9" }}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ display: isActive ? "block" : "none" }}
                />
                <canvas ref={canvasRef} style={{ display: "none" }} />

                {/* Flash overlay on capture */}
                <AnimatePresence>
                  {isCapturing && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.7 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="absolute inset-0 bg-white pointer-events-none"
                    />
                  )}
                </AnimatePresence>

                {/* Placeholder when inactive */}
                {!isActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    {isLoading ? (
                      <>
                        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        <p className="text-white/60 text-sm">
                          Starting camera…
                        </p>
                      </>
                    ) : error ? (
                      <>
                        <div className="w-14 h-14 rounded-full bg-destructive/20 flex items-center justify-center">
                          <Zap className="w-6 h-6 text-destructive" />
                        </div>
                        <p
                          className="text-white/70 text-sm text-center px-4"
                          data-ocid="camera.error_state"
                        >
                          {error.message}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-white border-white/30 hover:bg-white/10"
                          onClick={handleStartCamera}
                          data-ocid="camera.retry_button"
                        >
                          <RotateCcw className="w-4 h-4 mr-1" /> Retry
                        </Button>
                      </>
                    ) : isSupported === false ? (
                      <p
                        className="text-white/60 text-sm"
                        data-ocid="camera.error_state"
                      >
                        Camera not supported in this browser.
                      </p>
                    ) : (
                      <>
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                          <Camera className="w-8 h-8 text-white/40" />
                        </div>
                        <p className="text-white/50 text-sm">Camera inactive</p>
                      </>
                    )}
                  </div>
                )}

                {/* Corner HUD brackets */}
                {isActive && (
                  <>
                    <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-white/40 rounded-tl" />
                    <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-white/40 rounded-tr" />
                    <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-white/40 rounded-bl" />
                    <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-white/40 rounded-br" />
                  </>
                )}
              </div>

              {/* HUD bottom bar */}
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-white/40 text-xs uppercase tracking-widest">
                  Preview
                </span>
                <span className="text-white/40 text-xs">
                  {isActive ? "● Streaming" : "○ Offline"}
                </span>
              </div>
            </div>

            {/* Right: Controls */}
            <div className="flex flex-col gap-5">
              {/* Camera toggle */}
              <div className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/10">
                <p className="text-white/50 text-xs uppercase tracking-widest mb-3">
                  Camera Control
                </p>
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white border border-white/20"
                    variant="outline"
                    onClick={handleStartCamera}
                    disabled={isLoading || isActive}
                    data-ocid="camera.start_button"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Start
                  </Button>
                  <Button
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white border border-white/20"
                    variant="outline"
                    onClick={handleStopCamera}
                    disabled={isLoading || !isActive}
                    data-ocid="camera.stop_button"
                  >
                    <Circle className="w-4 h-4 mr-2" />
                    Stop
                  </Button>
                </div>
              </div>

              {/* Shutter button */}
              <div className="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/10 flex flex-col items-center gap-4">
                <p className="text-white/50 text-xs uppercase tracking-widest">
                  Capture Photo
                </p>
                <motion.button
                  type="button"
                  data-ocid="camera.primary_button"
                  whileTap={{ scale: 0.93 }}
                  whileHover={{ scale: 1.04 }}
                  onClick={handleCapture}
                  disabled={!isActive || isCapturing}
                  className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-opacity focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
                  style={{
                    background:
                      "linear-gradient(135deg, #FF8A3D 0%, #FFB36B 100%)",
                    boxShadow: isActive
                      ? "0 0 32px 4px rgba(255,138,61,0.35)"
                      : "none",
                  }}
                  aria-label="Capture photo"
                >
                  <Camera className="w-10 h-10 text-white" />
                </motion.button>
                <p className="text-white/40 text-xs">
                  Click to take a snapshot
                </p>
              </div>

              {/* Latest capture */}
              <div className="bg-white/10 backdrop-blur rounded-2xl overflow-hidden border border-white/10 flex-1 min-h-[140px]">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-white/50 text-xs uppercase tracking-widest">
                    Latest Capture
                  </p>
                </div>
                <AnimatePresence mode="wait">
                  {capturedImage ? (
                    <motion.img
                      key={capturedImage}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      src={capturedImage}
                      alt="Latest capture"
                      className="w-full object-cover"
                      style={{ maxHeight: 200 }}
                      data-ocid="camera.card"
                    />
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center py-8 gap-2"
                      data-ocid="camera.empty_state"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                        <Camera className="w-5 h-5 text-white/30" />
                      </div>
                      <p className="text-white/30 text-xs">No photo yet</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Save section */}
        <section className="px-6 py-8 max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-foreground">Save Photo</h2>
              <p className="text-muted-foreground text-sm">
                Download your captured photo to your device
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <button
                type="button"
                data-ocid="camera.save_button"
                onClick={handleDownload}
                disabled={!capturedImage}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-secondary/40"
                style={{
                  background: capturedImage
                    ? "linear-gradient(135deg, #5B8FF5 0%, #3B82F6 100%)"
                    : undefined,
                  backgroundColor: capturedImage ? undefined : "#a0aec0",
                  boxShadow: capturedImage
                    ? "0 4px 20px rgba(91,143,245,0.35)"
                    : "none",
                }}
              >
                <Download className="w-5 h-5" />
                SAVE &amp; DOWNLOAD
              </button>
            </motion.div>
          </div>

          {capturedImage && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-2xl overflow-hidden shadow-card border border-border"
            >
              <img
                src={capturedImage}
                alt="Captured"
                className="w-full object-contain max-h-96"
              />
            </motion.div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="py-5 text-center text-xs text-muted-foreground border-t border-border">
        © {currentYear}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
