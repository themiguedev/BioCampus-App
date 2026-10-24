import { useState, useEffect, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Sparkles, Crown, Heart, Check } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { supabase, getUnlockedItems, addUnlockedItemLocally, setEquippedTitleLocally, setEquippedPetLocally, recordLifetimeXp, getCachedProfileLocally, cacheProfileLocally } from "../../lib/supabase";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { EcoTooltip } from "../components/EcoTooltip";
import { PdfExportButton } from "../components/PdfExportButton";

interface ShopItem {
  id: string;
  key: string;
  name: string;
  emoji: string;
  description: string;
  price: number;
  category: "avatar" | "pet" | "title" | "frame";
  owned: boolean;
}

const initialShopItems: ShopItem[] = [
  // Avatars
  { id: "1",  key: "fox",       name: "Zorro Guardián",      emoji: "🦊", description: "Avatar inicial", price: 0, category: "avatar", owned: true },
  { id: "2",  key: "owl",       name: "Búho Sabio",          emoji: "🦉", description: "Símbolo de sabiduría", price: 500, category: "avatar", owned: false },
  { id: "3",  key: "plant",     name: "Brote Místico",       emoji: "🌱", description: "Guardián del bosque", price: 300, category: "avatar", owned: false },
  { id: "4",  key: "turtle",    name: "Tortuga Eterna",      emoji: "🐢", description: "Espíritu paciente", price: 400, category: "avatar", owned: false },
  { id: "5",  key: "drop",      name: "Gota Pura",           emoji: "💧", description: "Esencia del agua limpia", price: 350, category: "avatar", owned: false },
  { id: "6",  key: "bear",      name: "Oso Robusto",         emoji: "🐻", description: "Fuerza de la naturaleza", price: 450, category: "avatar", owned: false },
  { id: "7",  key: "lion",      name: "León Solar",          emoji: "🦁", description: "Líder de la manada verde", price: 500, category: "avatar", owned: false },
  { id: "8",  key: "eagle",     name: "Águila del Viento",   emoji: "🦅", description: "Visión panorámica", price: 550, category: "avatar", owned: false },
  { id: "9",  key: "wolf",      name: "Lobo Guardián",       emoji: "🐺", description: "Protector nocturno", price: 600, category: "avatar", owned: false },
  { id: "10", key: "chameleon", name: "Camaleón Adaptativo", emoji: "🦎", description: "Adaptado al cambio eco", price: 650, category: "avatar", owned: false },
  { id: "11", key: "panda",     name: "Panda Sostenible",    emoji: "🐼", description: "Simboliza la conservación", price: 700, category: "avatar", owned: false },
  { id: "12", key: "dragon",    name: "Dragón Verde",        emoji: "🐉", description: "Leyenda ecológica", price: 850, category: "avatar", owned: false },

  // Pets
  { id: "13", key: "butterfly", name: "Mariposa",        emoji: "🦋", description: "Mascota inicial", price: 0, category: "pet", owned: true },
  { id: "14", key: "bee",       name: "Abeja",           emoji: "🐝", description: "Trabajadora incansable", price: 400, category: "pet", owned: false },
  { id: "15", key: "ladybug",   name: "Mariquita",       emoji: "🐞", description: "Trae buena suerte", price: 350, category: "pet", owned: false },
  { id: "16", key: "firefly",   name: "Luciérnaga",      emoji: "✨", description: "Brilla en la oscuridad", price: 550, category: "pet", owned: false },
  { id: "17", key: "frog",      name: "Rana Verde",      emoji: "🐸", description: "Guardiana del agua", price: 600, category: "pet", owned: false },
  { id: "18", key: "squirrel",  name: "Ardilla Eco",     emoji: "🐿️", description: "Recolectora de semillas", price: 300, category: "pet", owned: false },
  { id: "19", key: "dolphin",   name: "Delfín Azul",     emoji: "🐬", description: "Guardián del océano", price: 500, category: "pet", owned: false },
  { id: "20", key: "axolotl",   name: "Ajolote Real",    emoji: "🦎", description: "Símbolo de regeneración", price: 650, category: "pet", owned: false },
  { id: "21", key: "koala",     name: "Koala Forestal",  emoji: "🐨", description: "Amante de los árboles", price: 700, category: "pet", owned: false },
  { id: "22", key: "phoenix",   name: "Fénix Verde",     emoji: "🦅", description: "Renace con cada acción eco", price: 900, category: "pet", owned: false },
  { id: "23", key: "cat",       name: "Gato Solar",      emoji: "🐱", description: "Cazador de sombras", price: 450, category: "pet", owned: false },
  { id: "24", key: "dog",       name: "Canino Leal",     emoji: "🐶", description: "Compañero de aventuras", price: 400, category: "pet", owned: false },

  // Titles
  { id: "25", key: "alma",      name: "Alma Verde",       emoji: "💚", description: "Título inicial", price: 0, category: "title", owned: true },
  { id: "26", key: "protector", name: "El Protector",     emoji: "🛡️", description: "Guardián del campus", price: 700, category: "title", owned: false },
  { id: "27", key: "maestro",   name: "Eco Maestro",      emoji: "🎓", description: "Experto en ecología", price: 1000, category: "title", owned: false },
  { id: "28", key: "guardia",   name: "Guardián Ecológico", emoji: "🌿", description: "Defensor activo de la naturaleza", price: 350, category: "title", owned: false },
  { id: "29", key: "campeon",   name: "Campeón Verde",    emoji: "🏆", description: "Líder de la clasificación campus", price: 500, category: "title", owned: false },
  { id: "30", key: "urbe_hero", name: "Héroe URBE",       emoji: "⚡", description: "Orgullo universitario", price: 750, category: "title", owned: false },
  { id: "31", key: "sabio",     name: "Sabio Sostenible", emoji: "🦉", description: "Conocimiento ambiental ancestral", price: 900, category: "title", owned: false },
  { id: "32", key: "leyenda",   name: "Leyenda Planeta",  emoji: "👑", description: "El máximo honor ecologista", price: 1200, category: "title", owned: false },
  { id: "33", key: "reciclador",name: "Rey del Reciclaje",emoji: "♻️", description: "Maestro de las 3R", price: 600, category: "title", owned: false },
  { id: "34", key: "hidro",     name: "Señor del Agua",   emoji: "💧", description: "Protector hídrico del campus", price: 650, category: "title", owned: false },
];

export function Shop() {
  const shopContainerRef = useRef<HTMLDivElement>(null);
  const [userXP, setUserXP] = useState(750);
  const [activeTab, setActiveTab] = useState("pet");
  const [items, setItems] = useState<ShopItem[]>(initialShopItems);

  useEffect(() => {
    async function loadShopData() {
      try {
        const unlockedList = getUnlockedItems(null);

        if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", user.id)
              .single();

            if (profile) {
              let userPoints = profile.points;
              if (userPoints === undefined || userPoints === null || userPoints === 0) {
                userPoints = 1000;
                await supabase.from("profiles").update({ points: 1000 }).eq("id", user.id);
              }
              recordLifetimeXp(user.id, userPoints);
              setUserXP(userPoints);

              const fullUnlocked = getUnlockedItems(profile.unlocked_pets, user.id);
              setItems((prev) =>
                prev.map((item) => ({
                  ...item,
                  owned: item.price === 0 || fullUnlocked.includes(item.key) || fullUnlocked.includes(item.id),
                }))
              );
              return;
            }
          }
        }

        setItems((prev) =>
          prev.map((item) => ({
            ...item,
            owned: item.price === 0 || unlockedList.includes(item.key) || unlockedList.includes(item.id),
          }))
        );
      } catch (err) {
        console.error("Error al cargar datos de la tienda desde Supabase:", err);
      }
    }
    loadShopData();
  }, []);

  const handlePurchase = async (item: ShopItem) => {
    if (item.owned) {
      toast.info("Ya posees este artículo");
      return;
    }

    if (userXP < item.price) {
      toast.error(`Te faltan ${item.price - userXP} EcoPuntos para comprar ${item.name}`);
      return;
    }

    let userId: string | null = null;
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) userId = user.id;
    }

    // Asegurar que el XP histórico acumulado del usuario se conserve intacto en su valor máximo
    recordLifetimeXp(userId, userXP);
    const newBalance = userXP - item.price;

    const currentUnlockedList = addUnlockedItemLocally(item.key, userId);
    const updatedUnlockedStr = currentUnlockedList.join(",");

    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          if (item.category === "pet") {
            setEquippedPetLocally(item.key, userId);
          } else if (item.category === "title") {
            setEquippedTitleLocally(item.key, userId);
          }

          const updatePayload: Record<string, any> = { points: newBalance };
          if (item.category === "pet") {
            updatePayload.equipped_pet = item.key;
          }

          const { error } = await supabase
            .from("profiles")
            .update(updatePayload)
            .eq("id", user.id);

          if (error) {
            console.warn("Error al guardar compra en Supabase:", error);
          }
        }
      } catch (err) {
        console.error("Error al realizar compra:", err);
      }
    }

    try {
      window.dispatchEvent(new Event("biocampus_items_updated"));
    } catch (e) {}

    setUserXP(newBalance);
    localStorage.setItem("biocampus_user_points", String(newBalance));
    if (userId) {
      const cached = getCachedProfileLocally(userId);
      if (cached) {
        cacheProfileLocally({ ...cached, points: newBalance }, userId);
      }
    }
    setItems((prev) =>
      prev.map((i) => (i.id === item.id || i.key === item.key ? { ...i, owned: true } : i))
    );
    triggerBadgeConfetti();
    triggerHapticSuccess();
    toast.success(`¡${item.name} desbloqueado con éxito! 🎉`, {
      description: item.category === "pet" || item.category === "title"
        ? `Se equipó ${item.name} automáticamente.`
        : `Se descontaron ${item.price} XP de tu saldo.`,
    });
  };


  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "avatar":
        return "Avatares";
      case "pet":
        return "Mascotas";
      case "title":
        return "Títulos";
      default:
        return category;
    }
  };

  const renderItems = (category: string) => {
    const filteredItems = items.filter((item) => item.category === category);
    return (
      <div className="grid grid-cols-2 gap-4">
        {filteredItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard
              className={`p-5 ${
                item.owned ? "bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10" : ""
              }`}
            >
              <div className="text-5xl text-center mb-3">{item.emoji}</div>
              <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-center mb-1">
                {item.name}
              </h3>
              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] text-center mb-3">
                {item.description}
              </p>
              <Button
                onClick={() => handlePurchase(item)}
                disabled={item.owned}
                className={`w-full h-10 rounded-xl ${
                  item.owned
                    ? "bg-[#8fcc9e] dark:bg-[#2d7a4f] cursor-not-allowed"
                    : "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f]"
                } text-white shadow-lg`}
              >
                {item.owned ? (
                  <>
                    <Check className="mr-1 h-4 w-4" />
                    Comprado
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-1 h-4 w-4" />
                    {item.price} XP
                  </>
                )}
              </Button>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div ref={shopContainerRef} className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
              Tienda 🛍️
            </h1>
            <EcoTooltip
              title="Tienda de Cosméticos Ecológicos"
              position="bottom"
              align="start"
              icon="info"
              content="Canjea tus EcoPuntos por avatares de animales, mascotas animadas que te acompañan por la app y títulos de prestigio ecológico."
            />
          </div>

          <PdfExportButton
            targetRef={shopContainerRef}
            title="Reporte de Tienda Ecológica e Inventario"
            subtitle="Saldo de EcoPuntos y Catálogo de Cosméticos Desbloqueados"
            fileName="Reporte_Tienda_BioCampus"
            metadata={[
              { label: "Saldo Disponible", value: `${userXP} EcoPuntos` },
              { label: "Artículos Desbloqueados", value: `${items.filter((i) => i.owned).length}/${items.length}` },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
        </div>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Personaliza tu perfil
        </p>
      </motion.div>

      {/* XP Balance */}
      <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                Tu saldo canjeable
              </p>
              <EcoTooltip
                title="EcoPuntos vs Nivel XP"
                position="bottom"
                align="start"
                icon="help"
                size={15}
                content="Los EcoPuntos son tu saldo gastable en la tienda. Tu Nivel y puesto en el Ranking se calculan con tus puntos de por vida (Lifetime XP), por lo que comprar cosméticos ¡nunca te bajará de nivel ni de ranking!"
              />
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-[#ffd700]" />
              <h2 className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {userXP} EcoPuntos
              </h2>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              Tus compras no
            </p>
            <p className="text-xs font-semibold text-[#2d7a4f] dark:text-[#52b788]">
              afectan tu ranking 🏆
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-1">
          <TabsTrigger
            value="avatar"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            Avatares
          </TabsTrigger>
          <TabsTrigger
            value="pet"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            Mascotas
          </TabsTrigger>
          <TabsTrigger
            value="title"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            Títulos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="avatar" className="mt-6">
          {renderItems("avatar")}
        </TabsContent>

        <TabsContent value="pet" className="mt-6">
          {renderItems("pet")}
        </TabsContent>

        <TabsContent value="title" className="mt-6">
          {renderItems("title")}
        </TabsContent>
      </Tabs>

      {/* Info */}
      <GlassCard className="p-4 bg-gradient-to-br from-[#52b788]/10 to-[#2d7a4f]/10">
        <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] text-center">
          💡 Los artículos comprados se guardan en tu perfil
        </p>
      </GlassCard>
    </div>
  );
}
