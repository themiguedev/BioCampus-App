import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Home, Users, QrCode, Trophy, User, Moon, Sun, Settings } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";
import { SettingsPanel } from "./SettingsPanel";
import { motion } from "motion/react";

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const navItems = [
    { icon: Home,    label: "Inicio",    path: "/app" },
    { icon: Users,   label: "Comunidad", path: "/app/community" },
    { icon: QrCode,  label: "Check-in",  path: "/app/checkin", central: true },
    { icon: Trophy,  label: "Ranking",   path: "/app/ranking" },
    { icon: User,    label: "Perfil",    path: "/app/profile" },
  ];

  const isActive = (path: string) => {
    if (path === "/app") return location.pathname === "/app";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28]">
        <div className="max-w-md mx-auto min-h-screen flex flex-col relative">

          {/* Header — theme toggle + settings gear */}
          <div className="p-4 flex justify-end gap-2">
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

          {/* Main content */}
          <div className="flex-1 pb-28 px-4">
            <Outlet />
          </div>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto">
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
        </div>
      </div>

      {/* Settings Panel — rendered outside the scroll container */}
      <div className="fixed inset-0 z-50 max-w-md mx-auto pointer-events-none">
        <div className={settingsOpen ? "pointer-events-auto" : ""}>
          <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
      </div>
    </>
  );
}
