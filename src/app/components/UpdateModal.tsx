import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Sparkles, X, ShieldAlert, ArrowUpCircle, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { RemoteVersionInfo, DIRECT_APK_URL, DOWNLOAD_PAGE_URL } from "../config/version";
import { Browser } from "@capacitor/browser";

interface UpdateModalProps {
  open: boolean;
  onClose: () => void;
  updateInfo: RemoteVersionInfo | null;
}

export function UpdateModal({ open, onClose, updateInfo }: UpdateModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!open || !updateInfo) return null;

  const handleDownload = async () => {
    if (updateInfo.versionCode) {
      localStorage.setItem("biocampus-dismissed-update", String(updateInfo.versionCode));
      localStorage.setItem(`biocampus-update-prompted-${updateInfo.versionCode}`, String(Date.now()));
    }
    const url = updateInfo.downloadUrl || DIRECT_APK_URL;
    setIsDownloading(true);
    try {
      await Browser.open({ url });
    } catch {
      window.location.href = url;
    }
  };

  const handleOpenWebPage = async () => {
    try {
      await Browser.open({ url: DOWNLOAD_PAGE_URL });
    } catch {
      window.location.href = DOWNLOAD_PAGE_URL;
    }
  };

  const handleDismiss = () => {
    if (updateInfo.versionCode) {
      localStorage.setItem("biocampus-dismissed-update", String(updateInfo.versionCode));
      localStorage.setItem(`biocampus-update-prompted-${updateInfo.versionCode}`, String(Date.now()));
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/65 backdrop-blur-md"
          onClick={updateInfo.forceUpdate ? undefined : handleDismiss}
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-[#52b788]/30 overflow-hidden text-center"
        >
          {/* Top Decorative Icon */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-xl mb-3 relative">
            <ArrowUpCircle className={`w-8 h-8 ${isDownloading ? "animate-spin text-[#ffd700]" : "animate-bounce"}`} />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ffd700] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#ffd700]"></span>
            </span>
          </div>

          {/* Title & Badge */}
          <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            {isDownloading ? "Instalando Actualización 🚀" : "¡Nueva versión disponible! 🚀"}
          </h3>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#52b788]/15 border border-[#52b788]/30 text-[#2d7a4f] dark:text-[#52b788] text-xs font-bold my-2">
            <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>Versión {updateInfo.version || "1.0.1"}</span>
            {updateInfo.timestamp && <span className="opacity-70 font-normal">· {updateInfo.timestamp.split(" ")[0]}</span>}
          </div>

          {!isDownloading ? (
            <>
              {/* Release Notes */}
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed mb-5 bg-[#f0fdf4] dark:bg-[#163f28]/60 p-3.5 rounded-2xl border border-[#52b788]/20 text-left">
                <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#52b788]" />
                  ¿Qué hay de nuevo en esta versión?
                </p>
                <div className="space-y-1 text-[11.5px]">
                  {updateInfo.notes ? (
                    updateInfo.notes.split("\n").map((line, idx) => (
                      <p key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#52b788] font-bold">•</span>
                        <span>{line}</span>
                      </p>
                    ))
                  ) : (
                    <>
                      <p className="flex items-start gap-1.5"><span className="text-[#52b788] font-bold">•</span><span>Nuevas funciones ecológicas y cosméticos de tienda.</span></p>
                      <p className="flex items-start gap-1.5"><span className="text-[#52b788] font-bold">•</span><span>Mejoras de rendimiento y corrección de errores.</span></p>
                      <p className="flex items-start gap-1.5"><span className="text-[#52b788] font-bold">•</span><span>Persistencia de sesión y navegación optimizada.</span></p>
                    </>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={handleDownload}
                  className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1b4332] hover:to-[#2d7a4f] text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar e Instalar APK</span>
                </button>

                <button
                  onClick={handleOpenWebPage}
                  className="w-full py-2 px-3 text-xs font-semibold text-[#2d7a4f] dark:text-[#52b788] hover:underline flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Ver página web de descarga</span>
                </button>

                {!updateInfo.forceUpdate && (
                  <button
                    onClick={handleDismiss}
                    className="w-full py-2 text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#0f2e1f] dark:hover:text-[#d8f3dc] transition-colors"
                  >
                    Recordar más tarde
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Interactive Step-by-Step Installation Guide */}
              <div className="text-left space-y-2.5 my-4 bg-[#f0fdf4] dark:bg-[#163f28]/60 p-3.5 rounded-2xl border border-[#52b788]/30">
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#52b788] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 animate-pulse">1</div>
                  <div>
                    <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Descarga directa en curso 📥</p>
                    <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">Se está descargando <span className="font-mono font-semibold text-[#2d7a4f] dark:text-[#52b788]">BioCampus-Latest.apk</span>.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#2d7a4f] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                  <div>
                    <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Abre la notificación 🔔</p>
                    <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">Desliza la barra superior de tu teléfono y toca el archivo descargado.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#1b4332] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                  <div>
                    <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Confirma la instalación ⚡</p>
                    <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">Presiona "Instalar / Actualizar". Tu cuenta y progreso continuarán intactos.</p>
                  </div>
                </div>
              </div>

              {/* Actions in downloading state */}
              <div className="space-y-2">
                <button
                  onClick={handleDownload}
                  className="w-full bg-[#52b788]/20 hover:bg-[#52b788]/30 text-[#2d7a4f] dark:text-[#52b788] font-bold py-2.5 px-4 rounded-2xl border border-[#52b788]/40 transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Volver a iniciar descarga APK</span>
                </button>

                <button
                  onClick={handleDismiss}
                  className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold py-3 px-4 rounded-2xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Entendido / Continuar en la App</span>
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
