import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Home, Users, Camera, Trophy, User, Moon, Sun, Settings } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";
import { SettingsPanel } from "./SettingsPanel";
import { motion } from "motion/react";
import { App as CapApp } from "@capacitor/app";
import { toast } from "sonner";
import { UPDATE_CHECK_URL, APP_VERSION_CODE, RemoteVersionInfo } from "../config/version";
import { UpdateModal } from "./UpdateModal";
import { BioCampusLogo } from "./BioCampusLogo";

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<RemoteVersionInfo | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const navItems = [
    { icon: Home,    label: "Inicio",    path: "/app" },
    { icon: Users,   label: "Comunidad", path: "/app/community" },
    { icon: Camera,  label: "Check-in",  path: "/app/checkin", central: true },
    { icon: Trophy,  label: "Ranking",   path: "/app/ranking" },
    { icon: User,    label: "Perfil",    path: "/app/profile" },
  ];

  const isActive = (path: string) => {
    if (path === "/app") return location.pathname === "/app";
    return location.pathname.startsWith(path);
  };

  // Handle native Android back button and back gestures smoothly
  useEffect(() => {
    let lastBackPress = 0;

    const handleBackButton = CapApp.addListener("backButton", () => {
      // 1. If Settings drawer is open, close it first
      if (settingsOpen) {
        setSettingsOpen(false);
        return;
      }

      // 2. If any open modal close button exists in DOM, trigger close
      const modalClose = document.querySelector<HTMLButtonElement>("[data-modal-close]");
      if (modalClose) {
        modalClose.click();
        return;
      }

      const currentPath = location.pathname;

      // 3. If user is on the main Home screen (/app or /app/)
      if (currentPath === "/app" || currentPath === "/app/") {
        const now = Date.now();
        if (now - lastBackPress < 2000) {
          CapApp.exitApp();
        } else {
          lastBackPress = now;
          toast("Presiona atrás de nuevo para salir 👋", { duration: 2000 });
        }
      } else {
        // 4. On sub-pages: navigate back or return to /app (Inicio)
        if (window.history.state && window.history.state.idx > 0) {
          navigate(-1);
        } else {
          navigate("/app", { replace: true });
        }
      }
    });

    return () => {
      handleBackButton.then((h) => h.remove());
    };
  }, [settingsOpen, navigate, location.pathname]);

  // Scroll to top on page navigation
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  // Check for app updates on mount
  useEffect(() => {
    async function checkForUpdates() {
      try {
        const res = await fetch(`${UPDATE_CHECK_URL}?t=${Date.now()}`);
        if (!res.ok) return;
        const data: RemoteVersionInfo = await res.json();
        if (data && data.versionCode && data.versionCode > APP_VERSION_CODE) {
          setUpdateInfo(data);
          
          const now = Date.now();
          const lastPromptedTime = localStorage.getItem(`biocampus-update-prompted-${data.versionCode}`);
          const dismissed = localStorage.getItem("biocampus-dismissed-update");
          const ONE_DAY_MS = 24 * 60 * 60 * 1000;
          const recentlyPrompted = lastPromptedTime ? (now - parseInt(lastPromptedTime, 10) < ONE_DAY_MS) : false;

          // Evitar que si el usuario sale al navegador y vuelve, la ventana se vuelva a mostrar
          if (data.forceUpdate || (!recentlyPrompted && dismissed !== String(data.versionCode))) {
            localStorage.setItem(`biocampus-update-prompted-${data.versionCode}`, String(now));
            setShowUpdateModal(true);
          }
        }
      } catch (err) {
        console.log("No se pudo verificar la actualización:", err);
      }
    }
    checkForUpdates();

    const handleCustomUpdate = (e: Event) => {
      const detail = (e as CustomEvent<RemoteVersionInfo>).detail;
      if (detail) {
        setUpdateInfo(detail);
        setShowUpdateModal(true);
      }
    };
    window.addEventListener("biocampus:trigger-update", handleCustomUpdate);
    return () => window.removeEventListener("biocampus:trigger-update", handleCustomUpdate);
  }, []);

  const isKidsRoute = location.pathname.startsWith("/app/kids");

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28]">
        <div className={`${isKidsRoute ? "w-full max-w-4xl" : "max-w-md"} mx-auto min-h-screen flex flex-col relative`}>

          {/* Header — Brand identity + theme toggle + settings gear (oculto en BioKids para inmersión) */}
          {!isKidsRoute && (
            <div className="px-4 pt-3 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={() => navigate("/app")}>
                <BioCampusLogo size={36} idPrefix="header-logo" />
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-[#2d7a4f] to-[#52b788] dark:from-[#52b788] dark:to-[#8fcc9e] bg-clip-text text-transparent">
                  BioCampus
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Dark / Light toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="rounded-full backdrop-blur-xl bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20 transition-colors"
                >
                  {theme === "dark"
                    ? <Sun  className="h-5 w-5 text-[#ffd700]" />
                    : <Moon className="h-5 w-5 text-[#2d7a4f]" />}
                </Button>

                {/* Settings gear */}
                <motion.div whileTap={{ rotate: 45, scale: 0.9 }} transition={{ duration: 0.2 }}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSettingsOpen(true)}
                    className="rounded-full backdrop-blur-xl bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20 transition-colors"
                  >
                    <Settings className="h-5 w-5 text-[#2d7a4f] dark:text-[#52b788]" />
                  </Button>
                </motion.div>
              </div>
            </div>
          )}

          {/* Main content */}
          <div className={isKidsRoute ? "flex-1" : "flex-1 pb-36 px-4"}>
            <Outlet />
          </div>

          {/* Bottom Navigation (oculto en BioKids para no tapar los minijuegos) */}
          {!isKidsRoute && (
            <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40">
              <div className="m-4 backdrop-blur-xl bg-white/80 dark:bg-[#0f2e1f]/90 border border-white/20 dark:border-white/10 rounded-3xl shadow-2xl">
                <nav className="flex justify-around items-center px-2 py-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);

                    if (item.central) {
                      return (
                        <button
                          key={item.path}
                          onClick={() => navigate(item.path)}
                          className="flex flex-col items-center gap-1 -mt-6"
                        >
                          <div
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all active:scale-95 ${
                              active
                                ? "bg-gradient-to-br from-[#1f5a38] to-[#2d7a4f] ring-4 ring-[#52b788]/40"
                                : "bg-gradient-to-br from-[#2d7a4f] to-[#52b788]"
                            }`}
                          >
                            <Icon className="h-6 w-6 text-white" />
                          </div>
                          <span
                            className={`text-[10px] font-semibold ${
                              active
                                ? "text-[#2d7a4f] dark:text-[#52b788]"
                                : "text-[#5a7a68] dark:text-[#8fcc9e]"
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                          active
                            ? "text-[#2d7a4f] dark:text-[#52b788]"
                            : "text-[#5a7a68] dark:text-[#8fcc9e]"
                        }`}
                      >
                        <div className="relative">
                          <Icon className={`h-5 w-5 transition-transform ${active ? "scale-110" : ""}`} />
                          {active && (
                            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#2d7a4f] dark:bg-[#52b788]" />
                          )}
                        </div>
                        <span className="text-[10px]">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Settings Panel — rendered outside the scroll container */}
      <div className="fixed inset-0 z-50 max-w-md mx-auto pointer-events-none">
        <div className={settingsOpen ? "pointer-events-auto" : ""}>
          <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
      </div>

      {/* App Update Modal */}
      <UpdateModal
        open={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        updateInfo={updateInfo}
      />
    </>
  );
}
