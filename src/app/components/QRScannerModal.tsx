import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { motion } from "motion/react";
import { X, Camera, CheckCircle2 } from "lucide-react";
import { ActionBtn } from "./ActionBtn";
import { triggerHapticSuccess } from "../../lib/haptics";

interface QRScannerModalProps {
  zoneId?: string;
  zoneName?: string;
  onScanSuccess: (decodedText: string) => void;
  onClose: () => void;
}

export function QRScannerModal({ zoneId, zoneName, onScanSuccess, onClose }: QRScannerModalProps) {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "html5-qr-scanner-element";

  useEffect(() => {
    let isMounted = true;
    const html5Qrcode = new Html5Qrcode(containerId);
    scannerRef.current = html5Qrcode;

    const config = { fps: 10, qrbox: { width: 210, height: 210 } };

    const startScanner = async () => {
      try {
        await html5Qrcode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            if (isMounted) {
              triggerHapticSuccess();
              html5Qrcode.stop().catch(() => {});
              onScanSuccess(decodedText);
            }
          },
          () => {}
        );
      } catch (err) {
        console.warn("Reintentando cámara frontal...", err);
        try {
          await html5Qrcode.start(
            { facingMode: "user" },
            config,
            (decodedText) => {
              if (isMounted) {
                html5Qrcode.stop().catch(() => {});
                onScanSuccess(decodedText);
              }
            },
            () => {}
          );
        } catch (finalErr) {
          if (isMounted) {
            setCameraError("Por favor permite el acceso a la cámara en tu dispositivo para escanear el QR.");
          }
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleStopAndClose = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => onClose()).catch(() => onClose());
    } else {
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
      onClick={handleStopAndClose}
    >
      {/* Custom CSS overrides to hide html5-qrcode default shaded borders */}
      <style>{`
        #html5-qr-scanner-element #qr-shaded-region {
          display: none !important;
          border-width: 0px !important;
        }
        #html5-qr-scanner-element video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
          border-radius: 1rem;
        }
      `}</style>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl relative border border-[#52b788]/30 overflow-hidden"
      >
        <button
          onClick={handleStopAndClose}
          data-modal-close
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#0f2e1f] z-20"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#52b788]/15 text-[#2d7a4f] dark:text-[#52b788] text-xs font-bold mb-2">
            <Camera className="w-3.5 h-3.5" /> Cámara en Vivo
          </div>
          <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            Escanear Código QR
          </h3>
          {zoneName && (
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
              Zona: <span className="font-bold text-[#2d7a4f] dark:text-[#52b788]">{zoneName}</span>
            </p>
          )}
        </div>

        {/* Stream container with square QR viewfinder frame */}
        <div className="relative w-full aspect-square bg-black rounded-2xl overflow-hidden mb-4 shadow-inner flex items-center justify-center">
          <div id={containerId} className="w-full h-full object-cover"></div>

          {/* Custom Square 1:1 QR Scanner Overlay */}
          {!cameraError && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
              <div className="w-[210px] h-[210px] relative border border-[#52b788]/30 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] flex items-center justify-center overflow-hidden">
                {/* 4 Square Corner Brackets */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl shadow-sm"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl shadow-sm"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl shadow-sm"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl shadow-sm"></div>

                {/* Animated Green Scanning Laser Line */}
                <motion.div
                  animate={{ y: [-95, 95] }}
                  transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#52b788] to-transparent shadow-[0_0_10px_#52b788]"
                />
              </div>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 p-6 flex flex-col items-center justify-center text-center bg-black/90 text-white z-20">
              <Camera className="w-12 h-12 text-amber-400 mb-3" />
              <p className="text-xs text-amber-200 mb-3">{cameraError}</p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-[#5a7a68] dark:text-[#8fcc9e] mb-4">
          Enfoca el código QR dentro del marco cuadrado de tu cámara
        </p>

        <ActionBtn
          variant="primary"
          fullWidth
          onClick={() => {
            if (scannerRef.current && scannerRef.current.isScanning) {
              scannerRef.current.stop().catch(() => {});
            }
            onScanSuccess(zoneId || "bloque-a");
          }}
        >
          <CheckCircle2 className="h-4 w-4" />
          Confirmar Check-in Manual
        </ActionBtn>
      </motion.div>
    </motion.div>
  );
}
