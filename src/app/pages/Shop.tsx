import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Sparkles, Crown, Heart, Check } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  price: number;
  category: "avatar" | "pet" | "title" | "frame";
  owned: boolean;
}

export function Shop() {
  const [userXP] = useState(750);
  const [activeTab, setActiveTab] = useState("avatar");
  const [items, setItems] = useState<ShopItem[]>([
    // Avatars
    {
      id: "1",
      name: "Zorro Guardián",
      emoji: "🦊",
      description: "Avatar inicial",
      price: 0,
      category: "avatar",
      owned: true,
    },
    {
      id: "2",
      name: "Búho Sabio",
      emoji: "🦉",
      description: "Símbolo de sabiduría",
      price: 500,
      category: "avatar",
      owned: false,
    },
    {
      id: "3",
      name: "Árbol Ancestral",
      emoji: "🌳",
      description: "Guardián del bosque",
      price: 800,
      category: "avatar",
      owned: false,
    },
    {
      id: "4",
      name: "Colibrí Veloz",
      emoji: "🐦",
      description: "Rápido y ágil",
      price: 600,
      category: "avatar",
      owned: false,
    },
    // Pets
    {
      id: "5",
      name: "Mariposa",
      emoji: "🦋",
      description: "Mascota inicial",
      price: 0,
      category: "pet",
      owned: true,
    },
    {
      id: "6",
      name: "Abeja",
      emoji: "🐝",
      description: "Trabajadora incansable",
      price: 400,
      category: "pet",
      owned: false,
    },
    {
      id: "7",
      name: "Mariquita",
      emoji: "🐞",
      description: "Trae buena suerte",
      price: 350,
      category: "pet",
      owned: false,
    },
    {
      id: "8",
      name: "Luciérnaga",
      emoji: "✨",
      description: "Brilla en la oscuridad",
      price: 550,
      category: "pet",
      owned: false,
    },
    // Titles
    {
      id: "9",
      name: "Alma Verde",
      emoji: "💚",
      description: "Título inicial",
      price: 0,
      category: "title",
      owned: true,
    },
    {
      id: "10",
      name: "El Protector",
      emoji: "🛡️",
      description: "Guardián del campus",
      price: 700,
      category: "title",
      owned: false,
    },
    {
      id: "11",
      name: "Eco Maestro",
      emoji: "🎓",
      description: "Experto en ecología",
      price: 1000,
      category: "title",
      owned: false,
    },
    {
      id: "12",
      name: "Héroe Verde",
      emoji: "🦸",
      description: "Salvador del planeta",
      price: 900,
      category: "title",
      owned: false,
    },
  ]);

  const handlePurchase = (item: ShopItem) => {
    if (item.owned) {
      toast.info("Ya posees este artículo");
      return;
    }

    if (userXP < item.price) {
      toast.error("No tienes suficiente XP");
      return;
    }

    // Simulate purchase
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, owned: true } : i))
    );
    toast.success(`¡${item.name} comprado! 🎉`, {
      description: `Se descontaron ${item.price} XP`,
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
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Tienda 🛍️
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Personaliza tu perfil
        </p>
      </motion.div>

      {/* XP Balance */}
      <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mb-1">
              Tu saldo
            </p>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-[#ffd700]" />
              <h2 className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {userXP} XP
              </h2>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              Completa acciones
            </p>
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              para ganar más XP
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
