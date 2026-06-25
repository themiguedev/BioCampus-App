import { Outlet, useNavigate, useLocation } from "react-router";
import { Home, Recycle, Trees, Map, Trophy, User, ShoppingBag, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const navItems = [
    { icon: Home, label: "Inicio", path: "/app" },
    { icon: Recycle, label: "Recicla", path: "/app/recycling" },
    { icon: Trees, label: "Áreas", path: "/app/green-areas" },
    { icon: Map, label: "Rutas", path: "/app/shaded-routes" },
    { icon: Trophy, label: "Ranking", path: "/app/ranking" },
    { icon: User, label: "Perfil", path: "/app/profile" },
  ];

  const isActive = (path: string) => {
    if (path === "/app") {
      return location.pathname === "/app";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28]">
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative">
        {/* Header with Theme Toggle */}
        <div className="p-4 flex justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full backdrop-blur-xl bg-white/50 dark:bg-white/10"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex-1 pb-24 px-4">
          <Outlet />
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto">
          <div className="m-4 backdrop-blur-xl bg-white/80 dark:bg-[#0f2e1f]/90 border border-white/20 dark:border-white/10 rounded-3xl shadow-2xl">
            <nav className="flex justify-around items-center p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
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
                    <Icon className={`h-5 w-5 ${active ? "scale-110" : ""}`} />
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}
