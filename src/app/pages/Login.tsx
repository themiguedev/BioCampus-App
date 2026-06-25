import { useState } from "react";
import { useNavigate } from "react-router";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Leaf, Mail, Lock } from "lucide-react";
import { motion } from "motion/react";

export function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/app");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] shadow-2xl mb-4"
          >
            <Leaf className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#2d7a4f] to-[#52b788] bg-clip-text text-transparent mb-2">
            BioCampus
          </h1>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e]">
            Transforma tu campus, cuida el planeta
          </p>
        </div>

        {/* Login Card */}
        <GlassCard className="p-8">
          <h2 className="text-2xl font-bold text-center mb-6 text-[#0f2e1f] dark:text-[#d8f3dc]">
            {isLogin ? "Iniciar Sesión" : "Crear Cuenta"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                  Nombre Completo
                </label>
                <Input
                  placeholder="Tu nombre"
                  className="bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                <Input
                  type="email"
                  placeholder="tu@urbe.edu.ve"
                  className="pl-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  className="pl-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg"
            >
              {isLogin ? "Ingresar" : "Registrarse"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-[#2d7a4f] dark:text-[#52b788] hover:underline"
            >
              {isLogin
                ? "¿No tienes cuenta? Regístrate"
                : "¿Ya tienes cuenta? Inicia sesión"}
            </button>
          </div>
        </GlassCard>

        <p className="text-center mt-6 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
          Universidad Privada Dr. Rafael Belloso Chacín
        </p>
      </motion.div>
    </div>
  );
}
