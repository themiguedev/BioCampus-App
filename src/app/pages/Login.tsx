import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { BioCampusLogo } from "../components/BioCampusLogo";
import { Mail, Lock, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../../lib/supabase";

export function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function checkExistingSession() {
      try {
        const localActive = localStorage.getItem("biocampus-session-active");
        if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
          const { data: { session } } = await supabase.auth.getSession();
          if (session || localActive === "true") {
            localStorage.setItem("biocampus-session-active", "true");
            navigate("/app", { replace: true });
            return;
          }
        } else if (localActive === "true") {
          navigate("/app", { replace: true });
          return;
        }
      } catch (err) {
        console.error("Error verificando sesión existente:", err);
      } finally {
        setCheckingSession(false);
      }
    }
    checkExistingSession();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Flujo de recuperación de contraseña
    if (isForgot) {
      if (!email || !email.includes("@")) {
        setErrorMsg("Por favor ingresa un correo electrónico válido.");
        return;
      }
      setLoading(true);
      try {
        if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/`,
          });
          if (error) throw error;
        }
        setSuccessMsg("¡Enlace enviado! Revisa tu bandeja de entrada o carpeta de spam para restablecer tu contraseña.");
      } catch (err: any) {
        setErrorMsg(err?.message || "No se pudo enviar el correo de recuperación. Verifica tu dirección.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Si Supabase aún no tiene credenciales válidas, permitir avance con aviso
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === "YOUR_SUPABASE_URL") {
      console.warn("Supabase no configurado. Entrando en modo demo...");
      localStorage.setItem("biocampus-session-active", "true");
      navigate("/app");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        localStorage.setItem("biocampus-session-active", "true");
        navigate("/app");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
            emailRedirectTo: "https://themiguedev.github.io/biocampus-download/",
          },
        });
        if (error) throw error;
        setSuccessMsg("¡Registro exitoso! Te enviamos un correo de confirmación. Una vez confirmado en tu correo, podrás iniciar sesión.");
        setIsLogin(true);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Ocurrió un error al procesar la solicitud.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28] flex flex-col items-center justify-center gap-3 text-[#2d7a4f] dark:text-[#52b788]">
        <div className="w-10 h-10 border-4 border-[#52b788]/30 border-t-[#52b788] rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wide animate-pulse">Verificando sesión...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo Unificado BioCampus */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-4 inline-block"
          >
            <BioCampusLogo size={84} variant="glow" idPrefix="login-logo" />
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
            {isForgot
              ? "Recuperar Contraseña"
              : isLogin
              ? "Iniciar Sesión"
              : "Crear Cuenta"}
          </h2>

          {isForgot && (
            <p className="text-xs text-center text-[#5a7a68] dark:text-[#8fcc9e] -mt-3 mb-5 leading-relaxed">
              Ingresa tu correo institucional o personal para recibir las instrucciones de restablecimiento.
            </p>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && !isForgot && (
              <div className="space-y-2">
                <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                  Nombre Completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                  <Input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="pl-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                  />
                </div>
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
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@urbe.edu.ve"
                  className="pl-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                />
              </div>
            </div>

            {!isForgot && (
              <div className="space-y-2">
                <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                  />
                </div>
                {isLogin && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgot(true);
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-xs text-[#2d7a4f] dark:text-[#52b788] hover:underline font-semibold"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg font-bold"
            >
              {loading
                ? "Cargando..."
                : isForgot
                ? "Enviar Enlace de Recuperación"
                : isLogin
                ? "Ingresar"
                : "Registrarse"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            {isForgot ? (
              <button
                type="button"
                onClick={() => {
                  setIsForgot(false);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-sm font-semibold text-[#2d7a4f] dark:text-[#52b788] hover:underline"
              >
                ← Volver a Iniciar Sesión
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-sm text-[#2d7a4f] dark:text-[#52b788] hover:underline"
              >
                {isLogin
                  ? "¿No tienes cuenta? Regístrate"
                  : "¿Ya tienes cuenta? Inicia sesión"}
              </button>
            )}
          </div>
        </GlassCard>

        <p className="text-center mt-6 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
          Universidad Privada Dr. Rafael Belloso Chacín
        </p>
      </motion.div>
    </div>
  );
}

