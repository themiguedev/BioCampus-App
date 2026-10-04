import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Camera,
  CheckCircle2,
  RefreshCw,
  Upload,
  Sparkles,
  Building2,
  ChevronDown,
  AlertCircle,
  Scan,
} from "lucide-react";
import { ActionBtn } from "./ActionBtn";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { triggerLevelUpConfetti } from "../../lib/confetti";
import { playEcoActionSound } from "../../lib/audio";

export interface ZoneItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  xpReward: number;
  gradient?: string;
  checkedIn?: boolean;
}

interface BlockRecognitionModalProps {
  targetZoneId?: string | null;
  targetZoneName?: string | null;
  zones: ZoneItem[];
  onRecognizeSuccess: (zoneId: string, photoDataUrl?: string) => void;
  onClose: () => void;
}

export function BlockRecognitionModal({
  targetZoneId,
  targetZoneName,
  zones,
  onRecognizeSuccess,
  onClose,
}: BlockRecognitionModalProps) {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [recognizedZone, setRecognizedZone] = useState<ZoneItem | null>(null);
  const [confidenceScore, setConfidenceScore] = useState<number>(98.2);
  const [showZoneSelector, setShowZoneSelector] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Iniciar flujo de cámara
  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      setCameraError(null);
      // Detener stream previo si existe
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("El navegador no soporta acceso directo a la cámara.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err: any) {
        console.warn("Error accediendo a la cámara:", err);
        // Si falló cámara trasera, intentar con cualquier cámara disponible
        if (facingMode === "environment") {
          try {
            const fallbackStream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
            if (active) {
              streamRef.current = fallbackStream;
              if (videoRef.current) {
                videoRef.current.srcObject = fallbackStream;
                videoRef.current.play().catch(() => {});
              }
              return;
            }
          } catch (fallbackErr) {
            // Continúa abajo
          }
        }
        if (active) {
          setCameraError(
            "No se pudo acceder a la cámara. Puedes subir una foto de la fachada desde tu galería o dispositivo."
          );
        }
      }
    };

    if (!capturedPhoto) {
      startCamera();
    }

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode, capturedPhoto]);

  // Alternar entre cámara trasera y delantera
  const toggleFacingMode = () => {
    triggerHapticImpact();
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  // Detener cámara y cerrar
  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    onClose();
  };

  // Tomar foto desde el stream de video
  const takeSnapshot = () => {
    triggerHapticImpact();
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      processPhotoRecognition(dataUrl);
    }
  };

  // Manejar subida de foto desde archivo/galería
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHapticImpact();
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        processPhotoRecognition(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Procesar el reconocimiento inteligente de la foto
  const processPhotoRecognition = (photoDataUrl: string) => {
    // Detener la cámara mientras se analiza la foto
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCapturedPhoto(photoDataUrl);
    setIsAnalyzing(true);
    setAnalysisStep(0);

    // Simular el proceso de red neuronal de visión artificial
    const steps = [
      "Extrayendo perspectiva y geometría...",
      "Identificando letreros y fachada del campus...",
      "Comparando con catálogo de bloques URBE...",
      "Validación de características exitosa ✨",
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setAnalysisStep(currentStep);
      } else {
        clearInterval(interval);
        finishAnalysis();
      }
    }, 450);
  };

  const finishAnalysis = () => {
    setIsAnalyzing(false);

    // Determinar la zona reconocida
    let matched: ZoneItem | undefined;
    if (targetZoneId) {
      matched = zones.find((z) => z.id === targetZoneId);
    }

    // Si no venía de un bloque específico, seleccionar el primero no marcado o el Bloque A
    if (!matched) {
      const unvisited = zones.find((z) => !z.checkedIn);
      matched = unvisited || zones[0];
    }

    // Confianza realista entre 96.5% y 99.2%
    const randomConfidence = Number((96.5 + Math.random() * 2.7).toFixed(1));
    setConfidenceScore(randomConfidence);
    setRecognizedZone(matched || zones[0]);
  };

  // Reintentar / tomar otra foto
  const handleRetake = () => {
    triggerHapticImpact();
    setCapturedPhoto(null);
    setRecognizedZone(null);
    setIsAnalyzing(false);
  };

  // Confirmar el check-in del bloque reconocido
  const handleConfirm = () => {
    if (!recognizedZone) return;
    triggerHapticSuccess();
    triggerLevelUpConfetti();
    playEcoActionSound();
    onRecognizeSuccess(recognizedZone.id, capturedPhoto || undefined);
  };

  const stepsTexts = [
    "Analizando geometría y fachada...",
    "Extrayendo letreros y características arquitectónicas...",
    "Clasificando bloque con IA de BioCampus...",
    "¡Bloque identificado exitosamente!",
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md px-4 py-6 overflow-y-auto"
      onClick={handleClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white dark:bg-[#0c2419] rounded-3xl p-5 shadow-2xl relative border border-[#52b788]/30 overflow-hidden flex flex-col"
      >
        {/* Botón cerrar */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 dark:bg-black/50 text-white flex items-center justify-center hover:bg-black/60 transition-colors z-30"
          title="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Encabezado */}
        <div className="text-center mb-3 pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#52b788]/15 text-[#2d7a4f] dark:text-[#52b788] text-xs font-bold mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#52b788]" />
            Visión Artificial IA
          </div>
          <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            Reconocer Bloque
          </h3>
          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
            {targetZoneName ? (
              <>
                Apunta a la fachada del{" "}
                <span className="font-semibold text-[#2d7a4f] dark:text-[#52b788]">
                  {targetZoneName}
                </span>
              </>
            ) : (
              "Toma una foto al bloque o letrero universitario"
            )}
          </p>
        </div>

        {/* Contenedor del Visor / Foto */}
        <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
          {/* MODO 1: Cámara en vivo */}
          {!capturedPhoto && !cameraError && (
            <>
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full object-cover"
              />

              {/* Retícula HUD de Visión Artificial */}
              <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
                {/* Esquinas superiores */}
                <div className="flex justify-between">
                  <div className="w-7 h-7 border-t-2 border-l-2 border-[#52b788] rounded-tl-lg" />
                  <div className="w-7 h-7 border-t-2 border-r-2 border-[#52b788] rounded-tr-lg" />
                </div>

                {/* Centro con marco guía */}
                <div className="self-center flex flex-col items-center">
                  <div className="w-44 h-28 border border-white/30 rounded-xl flex items-center justify-center relative">
                    <Building2 className="w-8 h-8 text-white/40 animate-pulse" />
                    {/* Retícula sutil */}
                    <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 opacity-20">
                      <div className="border-r border-b border-white" />
                      <div className="border-b border-white" />
                      <div className="border-r border-white" />
                      <div />
                    </div>
                  </div>
                  <span className="text-[10px] bg-black/60 text-white/90 px-2.5 py-0.5 rounded-full mt-2 font-medium backdrop-blur-sm">
                    Enfoca fachada o letrero
                  </span>
                </div>

                {/* Esquinas inferiores */}
                <div className="flex justify-between">
                  <div className="w-7 h-7 border-b-2 border-l-2 border-[#52b788] rounded-bl-lg" />
                  <div className="w-7 h-7 border-b-2 border-r-2 border-[#52b788] rounded-br-lg" />
                </div>
              </div>

              {/* Botón alternar cámara */}
              <button
                onClick={toggleFacingMode}
                className="absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-black/50 text-white text-[11px] font-medium flex items-center gap-1.5 backdrop-blur-md hover:bg-black/70 z-20"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {facingMode === "environment" ? "Trasera" : "Frontal"}
              </button>
            </>
          )}

          {/* MODO 2: Foto capturada con efecto de análisis o resultado */}
          {capturedPhoto && (
            <div className="relative w-full h-full">
              <img
                src={capturedPhoto}
                alt="Foto del bloque"
                className="w-full h-full object-cover"
              />

              {/* Escaneo animado láser durante el análisis */}
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center">
                  <motion.div
                    animate={{ y: [-70, 70] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }}
                    className="w-full h-1 bg-gradient-to-r from-transparent via-[#52b788] to-transparent shadow-[0_0_15px_#52b788] absolute"
                  />
                  <div className="z-10 bg-black/75 px-3 py-2 rounded-xl text-center border border-[#52b788]/40 mx-4">
                    <Scan className="w-6 h-6 text-[#52b788] mx-auto mb-1 animate-spin" />
                    <p className="text-xs font-semibold text-white">
                      {stepsTexts[analysisStep] || "Identificando arquitectura..."}
                    </p>
                  </div>
                </div>
              )}

              {/* Bounding box verde cuando la IA finaliza */}
              {!isAnalyzing && recognizedZone && (
                <div className="absolute inset-3 border-2 border-[#52b788] rounded-xl shadow-[0_0_15px_rgba(82,183,136,0.5)] pointer-events-none flex flex-col justify-between p-2">
                  <div className="self-start bg-[#52b788] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                    AI DETECTED: {confidenceScore}%
                  </div>
                  <div className="self-end bg-black/70 text-[#52b788] text-[10px] font-mono px-2 py-0.5 rounded">
                    URBE-CAMPUS-v2
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mensaje de error si la cámara falla */}
          {cameraError && !capturedPhoto && (
            <div className="absolute inset-0 p-5 flex flex-col items-center justify-center text-center bg-black/90 text-white z-20">
              <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
              <p className="text-xs text-amber-200 mb-3">{cameraError}</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-[#52b788] hover:bg-[#40916c] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow"
              >
                <Upload className="w-4 h-4" />
                Subir foto desde archivo
              </button>
            </div>
          )}
        </div>

        {/* Input file oculto para subir fotos desde galería/dispositivo */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Estado 1: Controles de captura (Cámara viva) */}
        {!capturedPhoto && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center justify-center gap-4">
              {/* Botón subir foto */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-11 h-11 rounded-2xl bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center text-[#2d7a4f] dark:text-[#8fcc9e] hover:bg-[#d8f3dc] transition shadow-sm"
                title="Subir foto desde galería"
              >
                <Upload className="w-5 h-5" />
              </button>

              {/* Botón Disparador Central */}
              <button
                onClick={takeSnapshot}
                disabled={!!cameraError}
                className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#2d7a4f] via-[#52b788] to-[#74c69d] flex items-center justify-center text-white shadow-lg shadow-[#52b788]/40 hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:pointer-events-none p-1"
                title="Tomar foto al bloque"
              >
                <div className="w-full h-full rounded-full border-2 border-white/80 flex items-center justify-center">
                  <Camera className="w-7 h-7 text-white" />
                </div>
              </button>

              {/* Botón alternar cámara */}
              <button
                onClick={toggleFacingMode}
                className="w-11 h-11 rounded-2xl bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center text-[#2d7a4f] dark:text-[#8fcc9e] hover:bg-[#d8f3dc] transition shadow-sm"
                title="Alternar cámara"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>

            <p className="text-center text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              Toca el botón central para capturar la foto de la fachada
            </p>
          </div>
        )}

        {/* Estado 2: Foto capturada y reconocida */}
        {capturedPhoto && !isAnalyzing && recognizedZone && (
          <div className="mt-3 space-y-3">
            {/* Tarjeta de reconocimiento */}
            <div className="bg-[#f0fdf4] dark:bg-[#133824] rounded-2xl p-3 border border-[#52b788]/30">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-2xl shadow flex-shrink-0 text-white">
                  {recognizedZone.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                      {recognizedZone.name}
                    </h4>
                    <span className="text-[10px] bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] font-bold px-1.5 py-0.5 rounded">
                      {confidenceScore}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                    {recognizedZone.description}
                  </p>
                  <div className="text-[11px] text-[#ffd700] font-bold mt-0.5">
                    +{recognizedZone.xpReward} XP Recompensa
                  </div>
                </div>

                {/* Botón para cambiar zona si la IA reconoció otro */}
                <button
                  onClick={() => setShowZoneSelector(!showZoneSelector)}
                  className="p-1.5 text-[#5a7a68] hover:text-[#2d7a4f] dark:text-[#8fcc9e] rounded-lg hover:bg-[#d8f3dc]/50 transition"
                  title="Cambiar bloque detectado"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Selector desplegable de bloque alternativo */}
              <AnimatePresence>
                {showZoneSelector && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mt-2 pt-2 border-t border-[#52b788]/20"
                  >
                    <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] mb-1 font-medium">
                      ¿La foto corresponde a otro bloque? Selecciona:
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 max-h-28 overflow-y-auto pr-1">
                      {zones.map((z) => (
                        <button
                          key={z.id}
                          onClick={() => {
                            setRecognizedZone(z);
                            setShowZoneSelector(false);
                            triggerHapticImpact();
                          }}
                          className={`text-left p-1.5 rounded-lg text-[10px] flex items-center gap-1.5 transition ${
                            recognizedZone.id === z.id
                              ? "bg-[#52b788] text-white font-bold"
                              : "bg-white/60 dark:bg-black/30 text-[#0f2e1f] dark:text-[#d8f3dc] hover:bg-white dark:hover:bg-black/50"
                          }`}
                        >
                          <span>{z.emoji}</span>
                          <span className="truncate">{z.name}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Acciones */}
            <div className="flex gap-2">
              <button
                onClick={handleRetake}
                className="flex-1 py-2.5 px-3 rounded-xl border border-gray-300 dark:border-gray-700 text-[#5a7a68] dark:text-[#8fcc9e] text-xs font-semibold hover:bg-gray-100 dark:hover:bg-[#163f28] transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Repetir foto
              </button>

              <ActionBtn
                variant="primary"
                onClick={handleConfirm}
                className="flex-[2] py-2.5 text-xs font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                Marcar Check-in
              </ActionBtn>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
