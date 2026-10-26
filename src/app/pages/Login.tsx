import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { BioCampusLogo } from "../components/BioCampusLogo";
import { Mail, Lock, User, AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, GraduationCap, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../../lib/supabase";
import { MARACAIBO_UNIVERSITIES, UniversityCode, setUserUniversity, getUniversity } from "../../lib/universities";

export function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<UniversityCode>("URBE");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    // Escuchar eventos de autenticación de Supabase (especialmente recuperación de clave)
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveryMode(true);
        setIsForgot(false);
        setCheckingSession(false);
      }
    });

    async function checkExistingSession() {
      try {
        const hash = window.location.hash || "";
        if (hash.includes("type=recovery")) {
          setIsRecoveryMode(true);
          setIsForgot(false);
          setCheckingSession(false);
          return;
        }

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

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Flujo de guardar nueva contraseña en modo recuperación
    if (isRecoveryMode) {
      if (newPassword.length < 6) {
        setErrorMsg("La nueva contraseña debe tener al menos 6 caracteres.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg("Las contraseñas no coinciden. Por favor verifícalas.");
        return;
      }
      setLoading(true);
      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setSuccessMsg("¡Contraseña restablecida con éxito! Ya puedes iniciar sesión con tu nueva contraseña.");
        setIsRecoveryMode(false);
        setIsLogin(true);
        setNewPassword("");
        setConfirmPassword("");
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, document.title, window.location.pathname);
        }
      } catch (err: any) {
        setErrorMsg(err?.message || "No se pudo actualizar la contraseña. El enlace puede haber caducado.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Flujo de solicitud de correo de recuperación de contraseña
    if (isForgot) {
      if (!email || !email.includes("@")) {
        setErrorMsg("Por favor ingresa un correo electrónico válido.");
        return;
      }
      setLoading(true);
      try {
        if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: "https://themiguedev.github.io/biocampus-download/",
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
      setUserUniversity(selectedUniversity, null);
      localStorage.setItem("biocampus-session-active", "true");
      navigate("/app");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        localStorage.setItem("biocampus-session-active", "true");
        // Sincronizar universidad si ya existe en el perfil
        if (data?.user?.id) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("university")
            .eq("id", data.user.id)
            .single();
          if (prof?.university) {
            setUserUniversity(prof.university as UniversityCode, data.user.id);
          }
        }
        navigate("/app");
      } else {
        const { data: signUpData, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              university: selectedUniversity,
            },
            emailRedirectTo: "https://themiguedev.github.io/biocampus-download/",
          },
        });
        if (error) throw error;
        if (signUpData?.user?.id) {
          await setUserUniversity(selectedUniversity, signUpData.user.id);
          // Actualizar/asegurar perfil con universidad
          await supabase.from("profiles").upsert({
            id: signUpData.user.id,
            email: email.trim(),
            full_name: fullName.trim(),
            university: selectedUniversity,
          }).catch(() => {});
        } else {
          await setUserUniversity(selectedUniversity, null);
        }
        setSuccessMsg("¡Registro exitoso! Te enviamos un correo de confirmación. Una vez confirmado en tu correo, podrás iniciar sesión con tu campus asignado.");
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
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28] flex items-center justify-center p-6 relative">
      {/* Botón directo a BioKids (sin iniciar sesión) */}
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.9, x: -10 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/app/kids")}
        className="fixed top-4 left-4 sm:top-6 sm:left-6 z-30 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/75 dark:bg-[#0f2e1f]/70 hover:bg-white/90 dark:hover:bg-[#163f28]/80 text-[#1b4332] dark:text-emerald-100 font-bold text-xs sm:text-sm border border-emerald-500/30 dark:border-emerald-400/40 hover:border-emerald-500/60 dark:hover:border-emerald-300/70 shadow-lg shadow-emerald-950/5 dark:shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-xl dark:hover:shadow-[0_0_28px_rgba(52,211,153,0.45)] backdrop-blur-xl cursor-pointer transition-all duration-300 group overflow-hidden"
        title="Acceder a BioKids (Módulo para niños)"
      >
        {/* Efecto de brillo de luz al pasar el cursor */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 dark:via-emerald-300/15 to-transparent pointer-events-none" />

        <span className="text-base sm:text-lg leading-none select-none group-hover:scale-125 group-hover:rotate-12 transition-all duration-300 drop-shadow-sm">
          🌱
        </span>
        <span className="tracking-wide font-extrabold bg-gradient-to-r from-emerald-900 via-emerald-700 to-teal-800 dark:from-emerald-200 dark:via-teal-100 dark:to-emerald-300 bg-clip-text text-transparent">
          BioKids
        </span>
        <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300 animate-pulse drop-shadow-[0_0_6px_rgba(251,191,36,0.65)]" />
      </motion.button>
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
            {isRecoveryMode
              ? "Restablecer Contraseña"
              : isForgot
              ? "Recuperar Contraseña"
              : isLogin
              ? "Iniciar Sesión"
              : "Crear Cuenta"}
          </h2>

          {isRecoveryMode && (
            <p className="text-xs text-center text-[#5a7a68] dark:text-[#8fcc9e] -mt-3 mb-5 leading-relaxed">
              Ingresa tu nueva contraseña para volver a acceder a tu cuenta de BioCampus.
            </p>
          )}

          {isForgot && !isRecoveryMode && (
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
            {isRecoveryMode ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="pl-10 pr-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a7a68] dark:text-[#8fcc9e] p-1"
                      title="Mostrar/ocultar contraseña"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                    Confirmar Nueva Contraseña
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repite tu nueva contraseña"
                      className="pl-10 pr-10 bg-white/60 dark:bg-white/5 border-[#2d7a4f]/20 focus:border-[#52b788] rounded-xl h-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a7a68] dark:text-[#8fcc9e] p-1"
                      title="Mostrar/ocultar contraseña"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {!isLogin && !isForgot && (
                  <>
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

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1.5 font-medium">
                          <GraduationCap className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
                          Universidad en Maracaibo
                        </label>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788]">
                          {getUniversity(selectedUniversity).badge}
                        </span>
                      </div>
                      <div className="relative">
                        <select
                          value={selectedUniversity}
                          onChange={(e) => setSelectedUniversity(e.target.value as UniversityCode)}
                          className="w-full bg-white/70 dark:bg-black/30 border border-[#2d7a4f]/25 dark:border-[#52b788]/30 focus:border-[#52b788] text-[#0f2e1f] dark:text-[#d8f3dc] text-sm rounded-xl h-12 pl-3.5 pr-8 outline-none font-medium appearance-none cursor-pointer transition-all shadow-sm"
                        >
                          {MARACAIBO_UNIVERSITIES.map((u) => (
                            <option key={u.code} value={u.code} className="bg-white dark:bg-[#0f2e1f] text-[#0f2e1f] dark:text-[#d8f3dc]">
                              {u.emoji} {u.shortName} · {u.campusName}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#5a7a68] dark:text-[#8fcc9e] text-xs">
                          ▼
                        </div>
                      </div>
                      <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] px-1 leading-tight">
                        📍 {getUniversity(selectedUniversity).address}
                      </p>
                    </div>
                  </>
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
              </>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg font-bold"
            >
              {loading
                ? "Cargando..."
                : isRecoveryMode
                ? "Guardar Nueva Contraseña"
                : isForgot
                ? "Enviar Enlace de Recuperación"
                : isLogin
                ? "Ingresar"
                : "Registrarse"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            {isRecoveryMode ? (
              <button
                type="button"
                onClick={() => {
                  setIsRecoveryMode(false);
                  setIsLogin(true);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-sm font-semibold text-[#2d7a4f] dark:text-[#52b788] hover:underline"
              >
                ← Cancelar y volver a Iniciar Sesión
              </button>
            ) : isForgot ? (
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
          BioCampus · Red Ecológica de Universidades de Maracaibo
        </p>
      </motion.div>
    </div>
  );
}

