import { supabase } from "./supabase";

export type UniversityCode =
  | "URBE"
  | "LUZ"
  | "URU"
  | "UNICA"
  | "UJGH"
  | "IUPSM"
  | "UNERMB"
  | "OTRA";

export interface UniversityInfo {
  code: UniversityCode;
  name: string;
  shortName: string;
  campusName: string;
  address: string;
  city: string;
  badge: string;
  color: string;
  badgeBg: string;
  emoji: string;
  motto: string;
  description: string;
  coordinates: { lat: number; lng: number };
  logoUrl?: string;
}

export const MARACAIBO_UNIVERSITIES: UniversityInfo[] = [
  {
    code: "URBE",
    name: "Universidad Privada Dr. Rafael Belloso Chacín",
    shortName: "URBE",
    campusName: "Campus Central El Naranjal",
    address: "Prolongación Circunvalación 2 con Av. Guajira",
    city: "Maracaibo, Zulia",
    badge: "URBE",
    color: "#2d7a4f",
    badgeBg: "from-amber-500/20 to-emerald-600/20 border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
    emoji: "🏛️",
    motto: "Somos Comunidad Verde URBE",
    description: "Campus moderno con múltiples bloques académicos, feria central de comida, canchas y auditorio principal.",
    coordinates: { lat: 10.6974, lng: -71.6372 },
    logoUrl: "/urbe_logo.png",
  },
  {
    code: "LUZ",
    name: "La Universidad del Zulia",
    shortName: "LUZ",
    campusName: "Ciudad Universitaria / Núcleos Maracaibo",
    address: "Av. Guajira / Av. Universidad / Cecilio Acosta",
    city: "Maracaibo, Zulia",
    badge: "LUZ",
    color: "#1d4ed8",
    badgeBg: "from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-700 dark:text-blue-300",
    emoji: "🎓",
    motto: "Post Nubila Phoebus · Luz y Ecología",
    description: "La universidad autónoma centenaria del Zulia, con extensas facultades, Maczul y senderos arbolados.",
    coordinates: { lat: 10.6725, lng: -71.6341 },
  },
  {
    code: "URU",
    name: "Universidad Rafael Urdaneta",
    shortName: "URU",
    campusName: "Campus Parque La Marina",
    address: "Sector La Arreaga / Av. El Milagro, Vereda del Lago",
    city: "Maracaibo, Zulia",
    badge: "URU",
    color: "#0891b2",
    badgeBg: "from-teal-600/20 to-cyan-600/20 border-cyan-500/40 text-cyan-700 dark:text-cyan-300",
    emoji: "🌊",
    motto: "Hacia la Grandeza · Frente al Lago",
    description: "Hermoso campus bioclimático frente al Lago de Maracaibo, rodeado de manglares y el Aula Magna URU.",
    coordinates: { lat: 10.6382, lng: -71.6025 },
  },
  {
    code: "UNICA",
    name: "Universidad Católica Cecilio Acosta",
    shortName: "UNICA",
    campusName: "Campus La Arreaga / Cecilio Acosta",
    address: "Av. 15 (Las Delicias) con Circunvalación 2",
    city: "Maracaibo, Zulia",
    badge: "UNICA",
    color: "#7c3aed",
    badgeBg: "from-purple-600/20 to-pink-600/20 border-purple-500/40 text-purple-700 dark:text-purple-300",
    emoji: "🕊️",
    motto: "Educación, Humanismo y Valores Verdes",
    description: "Campus humanístico enfocado en comunicación, artes, educación y compromiso ecológico integral.",
    coordinates: { lat: 10.6611, lng: -71.6219 },
  },
  {
    code: "UJGH",
    name: "Universidad José Gregorio Hernández",
    shortName: "UJGH",
    campusName: "Sede Las Delicias",
    address: "Av. Las Delicias con Calle 67 (Cecilio Acosta)",
    city: "Maracaibo, Zulia",
    badge: "UJGH",
    color: "#059669",
    badgeBg: "from-emerald-700/20 to-teal-800/20 border-emerald-600/40 text-emerald-800 dark:text-emerald-200",
    emoji: "🩺",
    motto: "Ciencia y Vocación al Servicio del Planeta",
    description: "Sede centralizada con auditorios y patios ajardinados enfocados en ciencias de la salud y administración.",
    coordinates: { lat: 10.6658, lng: -71.6198 },
  },
  {
    code: "IUPSM",
    name: "Instituto Universitario Politécnico Santiago Mariño",
    shortName: "Santiago Mariño",
    campusName: "Extensión Maracaibo",
    address: "Av. La Limpia / Calle 72",
    city: "Maracaibo, Zulia",
    badge: "IUPSM",
    color: "#d97706",
    badgeBg: "from-amber-600/20 to-orange-600/20 border-amber-500/40 text-amber-700 dark:text-amber-300",
    emoji: "⚙️",
    motto: "Ingeniería y Tecnología Sustentable",
    description: "Centro politécnico con talleres de ingeniería, laboratorios y áreas tecnológicas de reciclaje.",
    coordinates: { lat: 10.6552, lng: -71.6433 },
  },
  {
    code: "UNERMB",
    name: "Universidad Nacional Experimental Rafael María Baralt",
    shortName: "UNERMB",
    campusName: "Sede Maracaibo",
    address: "Av. Los Haticos con Calle 100",
    city: "Maracaibo, Zulia",
    badge: "UNERMB",
    color: "#dc2626",
    badgeBg: "from-rose-600/20 to-red-600/20 border-red-500/40 text-red-700 dark:text-red-300",
    emoji: "📖",
    motto: "Educación Transformadora y Soberanía Verde",
    description: "Sede universitaria comunitaria con énfasis en proyectos de desarrollo agroecológico e investigación.",
    coordinates: { lat: 10.6278, lng: -71.6145 },
  },
  {
    code: "OTRA",
    name: "Otra Institución de Maracaibo",
    shortName: "Otra Institución",
    campusName: "Sede Maracaibo",
    address: "Municipio Maracaibo",
    city: "Maracaibo, Zulia",
    badge: "MCBO",
    color: "#4b5563",
    badgeBg: "from-gray-600/20 to-slate-600/20 border-gray-500/40 text-gray-700 dark:text-gray-300",
    emoji: "🌱",
    motto: "Cuidando el Ecosistema Zuliano",
    description: "Estudiantes y miembros comprometidos con la sostenibilidad y reciclaje en todo Maracaibo.",
    coordinates: { lat: 10.6666, lng: -71.6124 },
  },
];

export function getUniversity(code?: string | null): UniversityInfo {
  if (!code) return MARACAIBO_UNIVERSITIES[0];
  const normalized = code.toUpperCase().trim();
  const found = MARACAIBO_UNIVERSITIES.find(
    (u) =>
      u.code === normalized ||
      u.shortName.toUpperCase() === normalized ||
      u.name.toUpperCase().includes(normalized)
  );
  return found || MARACAIBO_UNIVERSITIES[0];
}

export function getUserUniversity(userId?: string | null): UniversityInfo {
  try {
    if (userId) {
      const stored = localStorage.getItem(`biocampus_university_${userId}`);
      if (stored) return getUniversity(stored);
    }
    const globalStored = localStorage.getItem("biocampus_user_university");
    if (globalStored) return getUniversity(globalStored);
  } catch (e) {}
  return MARACAIBO_UNIVERSITIES[0];
}

export async function setUserUniversity(
  universityCode: UniversityCode,
  userId?: string | null
): Promise<void> {
  try {
    localStorage.setItem("biocampus_user_university", universityCode);
    if (userId) {
      localStorage.setItem(`biocampus_university_${userId}`, universityCode);
    }
    // Disparar evento para que todos los componentes reactivos actualicen mapas y perfiles
    window.dispatchEvent(
      new CustomEvent("biocampus_university_changed", {
        detail: { university: universityCode },
      })
    );

    if (
      userId &&
      import.meta.env.VITE_SUPABASE_URL &&
      import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL"
    ) {
      await supabase
        .from("profiles")
        .update({ university: universityCode })
        .eq("id", userId);
    }
  } catch (e) {
    console.error("Error al actualizar universidad:", e);
  }
}

// ── Adaptative Maps Data per University ──────────────────────────────────────

export interface CampusRecyclingPoint {
  id: string;
  num: number;
  name: string;
  building: string;
  zone: string;
  locationDesc: string;
  coords: { x: number; y: number }; // Relative coordinates (0-1000 scale)
  acceptedTypes: ("plastic" | "paper" | "glass" | "organic")[];
  tips: string;
  status: "Operativo" | "Activo";
}

export interface CampusZone {
  id: string;
  name: string;
  emoji: string;
  description: string;
  xpReward: number;
  gradient: string;
  checkedIn: boolean;
  cooldownMinutes: number | null;
  activeUsers: number;
}

export interface CampusRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  distance: string;
  shadeLevel: number;
  trees: number;
}

// Map dataset per university
export const UNIVERSITY_MAPS_DATA: Record<
  UniversityCode,
  {
    recyclingPoints: CampusRecyclingPoint[];
    zones: CampusZone[];
    routes: CampusRoute[];
  }
> = {
  URBE: {
    recyclingPoints: [
      {
        id: "urbe-central",
        num: 1,
        name: "Punto Edificio Central URBE",
        building: "Edificio Central",
        zone: "Cafetería y Feria de Comida",
        locationDesc: "Planta baja del Edificio Central, acceso a la feria y mesas centrales.",
        coords: { x: 442, y: 355 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Ideal para botellas PET, envases de almuerzo limpios y residuos orgánicos.",
        status: "Operativo",
      },
      {
        id: "urbe-biblioteca",
        num: 2,
        name: "Punto Biblioteca Central URBE",
        building: "Biblioteca Central",
        zone: "Hall de Entrada y Módulos",
        locationDesc: "Junto a casilleros y módulos de estudio planta baja.",
        coords: { x: 505, y: 245 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Depósito especial de hojas reciclables, cuadernos y botellas de agua.",
        status: "Operativo",
      },
      {
        id: "urbe-bloque-g",
        num: 3,
        name: "Punto Bloque G (Ingeniería e Informática)",
        building: "Bloque G",
        zone: "Pasillo de Laboratorios",
        locationDesc: "Pasillo techado frente a laboratorios de informática y redes.",
        coords: { x: 260, y: 530 },
        acceptedTypes: ["plastic", "glass", "organic"],
        tips: "Especial para recipientes de refrigerio y botellas tras prácticas.",
        status: "Operativo",
      },
      {
        id: "urbe-bloques-abc",
        num: 4,
        name: "Punto Interbloques A, B y C",
        building: "Bloque B y C",
        zone: "Caminería Techada Interbloques",
        locationDesc: "Caminería techada central conectando Bloque B con Bloque C.",
        coords: { x: 395, y: 460 },
        acceptedTypes: ["plastic", "paper", "organic"],
        tips: "Punto de paso constante entre cambio de clases en aulas.",
        status: "Operativo",
      },
      {
        id: "urbe-rectorado",
        num: 5,
        name: "Punto Rectorado y Auditorio",
        building: "Rectorado / Auditorio",
        zone: "Plaza Cultural",
        locationDesc: "Explanada entre el Auditorio y la entrada de Rectorado.",
        coords: { x: 585, y: 520 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Papelería administrativa, sobres y botellas personales.",
        status: "Operativo",
      },
      {
        id: "urbe-bloque-f",
        num: 6,
        name: "Punto Bloque F y E (Humanidades)",
        building: "Bloque F / E",
        zone: "Decanatos y Aulas",
        locationDesc: "Acceso central a las aulas de Comunicación Social y Decanatos.",
        coords: { x: 610, y: 345 },
        acceptedTypes: ["plastic", "paper"],
        tips: "Punto de alta afluencia para estudiantes matutinos y vespertinos.",
        status: "Operativo",
      },
      {
        id: "urbe-canchas",
        num: 7,
        name: "Punto Canchas Deportivas",
        building: "Complejo Deportivo URBE",
        zone: "Cancha Multiusos",
        locationDesc: "Lateral de las canchas junto a bebederos de hidratación.",
        coords: { x: 360, y: 155 },
        acceptedTypes: ["plastic", "glass"],
        tips: "Botellas isotónicas, tapas y recipientes de hidratación.",
        status: "Operativo",
      },
      {
        id: "urbe-estacionamiento",
        num: 8,
        name: "Punto Estacionamiento General Oeste",
        building: "Estacionamiento Oeste",
        zone: "Caminería de Entrada Oeste",
        locationDesc: "Caminería peatonal desde el estacionamiento hacia Talleres.",
        coords: { x: 235, y: 260 },
        acceptedTypes: ["plastic", "paper"],
        tips: "Punto de llegada y salida vehicular del campus URBE.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "urbe-bloque-a",
        name: "Bloque A (Rectorado)",
        emoji: "🏛️",
        description: "Administración Central y Rectorado URBE",
        xpReward: 30,
        gradient: "from-[#2d7a4f] to-[#52b788]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 8,
      },
      {
        id: "urbe-bloque-g",
        name: "Bloque G (Ingeniería)",
        emoji: "🔬",
        description: "Laboratorios de Ciencias e Informática URBE",
        xpReward: 35,
        gradient: "from-[#52b788] to-[#8fcc9e]",
        checkedIn: true,
        cooldownMinutes: 47,
        activeUsers: 14,
      },
      {
        id: "urbe-biblioteca",
        name: "Biblioteca Central URBE",
        emoji: "📚",
        description: "Salas de Lectura e Investigación",
        xpReward: 25,
        gradient: "from-[#8fcc9e] to-[#b7e4c7]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 22,
      },
      {
        id: "urbe-jardin-central",
        name: "Jardín Central URBE",
        emoji: "🌳",
        description: "Área verde principal y caminerías de sombra",
        xpReward: 50,
        gradient: "from-[#1f5a38] to-[#2d7a4f]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 5,
      },
      {
        id: "urbe-cafeteria",
        name: "Feria de Comida Central",
        emoji: "☕",
        description: "Área recreativa y de alimentación estudiantil",
        xpReward: 20,
        gradient: "from-[#cd7f32] to-[#e5a55d]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 31,
      },
      {
        id: "urbe-cancha",
        name: "Canchas Polideportivas",
        emoji: "⚽",
        description: "Complejo deportivo techado URBE",
        xpReward: 30,
        gradient: "from-[#52b788] to-[#2d7a4f]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 17,
      },
    ],
    routes: [
      {
        id: "urbe-r1",
        name: "Ruta Principal de los Cujíes",
        from: "Entrada Principal Guajira",
        to: "Edificio Central URBE",
        distance: "350m",
        shadeLevel: 85,
        trees: 16,
      },
      {
        id: "urbe-r2",
        name: "Camino del Jardín Botánico",
        from: "Biblioteca Central",
        to: "Feria de Comida",
        distance: "280m",
        shadeLevel: 92,
        trees: 20,
      },
      {
        id: "urbe-r3",
        name: "Paseo Interbloques Techado",
        from: "Bloque B / C",
        to: "Auditorio URBE",
        distance: "420m",
        shadeLevel: 75,
        trees: 12,
      },
      {
        id: "urbe-r4",
        name: "Senda Verde Deportiva",
        from: "Estacionamiento Oeste",
        to: "Canchas Multiusos",
        distance: "310m",
        shadeLevel: 95,
        trees: 24,
      },
    ],
  },

  LUZ: {
    recyclingPoints: [
      {
        id: "luz-maczul",
        num: 1,
        name: "Punto Museo de Arte Contemporáneo (MACZUL)",
        building: "MACZUL",
        zone: "Plaza Exterior y Jardines de Escultura",
        locationDesc: "Junto al acceso principal del Maczul frente a Av. Universidad.",
        coords: { x: 420, y: 280 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Residuos de eventos culturales, botellas plásticas y folletos reciclables.",
        status: "Operativo",
      },
      {
        id: "luz-ingenieria",
        num: 2,
        name: "Punto Facultad de Ingeniería LUZ",
        building: "Facultad de Ingeniería (Núcleo Técnico)",
        zone: "Patio Central de Talleres y Aulas",
        locationDesc: "Pasillo central entre la Escuela de Civil y Mecánica.",
        coords: { x: 310, y: 490 },
        acceptedTypes: ["plastic", "paper", "glass"],
        tips: "Ideal para botellas plásticas y papel de proyectos técnicos.",
        status: "Operativo",
      },
      {
        id: "luz-biblioteca-lossada",
        num: 3,
        name: "Punto Biblioteca Central Dr. Jesús Enrique Lossada",
        building: "Biblioteca Central LUZ",
        zone: "Hall Central de Consulta",
        locationDesc: "Lobby de acceso a las salas de lectura generales.",
        coords: { x: 530, y: 350 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Hojas de apuntes, libros de descarte y botellas personales de estudio.",
        status: "Operativo",
      },
      {
        id: "luz-humanidades",
        num: 4,
        name: "Punto Facultad de Humanidades y Educación (FHE)",
        building: "FHE LUZ",
        zone: "Pasillo Los Samanes",
        locationDesc: "Pasillo sombreado de conexión entre las escuelas de Educación y Letras.",
        coords: { x: 620, y: 440 },
        acceptedTypes: ["plastic", "paper", "organic"],
        tips: "Contenedores para envases de meriendas y papel de evaluaciones.",
        status: "Operativo",
      },
      {
        id: "luz-rectorado",
        num: 5,
        name: "Punto Sede Rectoral LUZ",
        building: "Rectorado Nuevo",
        zone: "Plaza de los Laureles",
        locationDesc: "Explanada de entrada de la sede administrativa central de LUZ.",
        coords: { x: 510, y: 580 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Recolección de correspondencia institucional y botellas PET.",
        status: "Operativo",
      },
      {
        id: "luz-deporte",
        num: 6,
        name: "Punto Villa Universitaria y Complejo Deportivo",
        building: "Polideportivo LUZ",
        zone: "Gimnasio y Pista Atlética",
        locationDesc: "Entrada del complejo deportivo universitario de LUZ.",
        coords: { x: 260, y: 220 },
        acceptedTypes: ["plastic", "glass"],
        tips: "Envases para bebidas hidratantes y botellas plásticas deportivas.",
        status: "Operativo",
      },
      {
        id: "luz-faces",
        num: 7,
        name: "Punto FACES (Ciencias Económicas y Sociales)",
        building: "FACES LUZ",
        zone: "Planta Baja Cafetería",
        locationDesc: "Junto al área de cafetines y decanato de FACES.",
        coords: { x: 680, y: 310 },
        acceptedTypes: ["plastic", "organic"],
        tips: "Residuos de comida clasificados y bandejas reciclables.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "luz-fac-ing",
        name: "Facultad de Ingeniería LUZ",
        emoji: "⚙️",
        description: "Núcleo Técnico y Laboratorios Centrales LUZ",
        xpReward: 35,
        gradient: "from-[#1d4ed8] to-[#3b82f6]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 19,
      },
      {
        id: "luz-maczul-zone",
        name: "MACZUL (Museo de Arte)",
        emoji: "🎨",
        description: "Espacios Culturales y Esculturas al Aire Libre",
        xpReward: 40,
        gradient: "from-[#8b5cf6] to-[#6366f1]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 11,
      },
      {
        id: "luz-biblio-zone",
        name: "Biblioteca Central Jesús E. Lossada",
        emoji: "📚",
        description: "Centro de Investigación y Documentación",
        xpReward: 30,
        gradient: "from-[#0284c7] to-[#0ea5e9]",
        checkedIn: true,
        cooldownMinutes: 30,
        activeUsers: 25,
      },
      {
        id: "luz-fhe-zone",
        name: "Facultad de Humanidades (FHE)",
        emoji: "🏛️",
        description: "Escuelas de Comunicación, Educación y Filosofía",
        xpReward: 30,
        gradient: "from-[#10b981] to-[#059669]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 16,
      },
      {
        id: "luz-rectorado-zone",
        name: "Sede Rectoral LUZ",
        emoji: "🏛️",
        description: "Edificio de Autoridades Universitarias",
        xpReward: 25,
        gradient: "from-[#d97706] to-[#f59e0b]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 7,
      },
      {
        id: "luz-deporte-zone",
        name: "Complejo Deportivo Villa LUZ",
        emoji: "🏃",
        description: "Pista y Áreas Deportivas Universitarias",
        xpReward: 35,
        gradient: "from-[#ef4444] to-[#f87171]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 21,
      },
    ],
    routes: [
      {
        id: "luz-r1",
        name: "Paseo Las Acacias Maczul - Ingeniería",
        from: "Entrada Maczul Av. Universidad",
        to: "Facultad de Ingeniería",
        distance: "480m",
        shadeLevel: 90,
        trees: 28,
      },
      {
        id: "luz-r2",
        name: "Senda Los Samanes FHE - Biblioteca",
        from: "Facultad de Humanidades",
        to: "Biblioteca Central Lossada",
        distance: "390m",
        shadeLevel: 94,
        trees: 32,
      },
      {
        id: "luz-r3",
        name: "Corredor Verde Rectorado - FACES",
        from: "Rectorado Nuevo LUZ",
        to: "FACES",
        distance: "510m",
        shadeLevel: 80,
        trees: 22,
      },
    ],
  },

  URU: {
    recyclingPoints: [
      {
        id: "uru-aula-magna",
        num: 1,
        name: "Punto Aula Magna URU",
        building: "Aula Magna",
        zone: "Plaza de Acceso Principal",
        locationDesc: "Junto a la fuente y explanada frente a la Vereda del Lago.",
        coords: { x: 490, y: 270 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Punto central de graduaciones y eventos con vista al Lago.",
        status: "Operativo",
      },
      {
        id: "uru-ingenieria",
        num: 2,
        name: "Punto Decanato de Ingeniería y Arquitectura",
        building: "Edificio de Ingeniería",
        zone: "Talleres de Maquetas y Diseño",
        locationDesc: "Patio interno con bancos sombreados.",
        coords: { x: 340, y: 440 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Cartulinas, planos de descarte y botellas plásticas de agua.",
        status: "Operativo",
      },
      {
        id: "uru-esculturas",
        num: 3,
        name: "Punto Plaza de las Esculturas URU",
        building: "Plaza Central",
        zone: "Paseo Escultórico",
        locationDesc: "Caminería central entre el edificio de aulas y cafetines.",
        coords: { x: 440, y: 520 },
        acceptedTypes: ["plastic", "organic"],
        tips: "Ideal para depositar empaques de refrigerio tras clases.",
        status: "Operativo",
      },
      {
        id: "uru-biblioteca",
        num: 4,
        name: "Punto Biblioteca URU",
        building: "Biblioteca General",
        zone: "Entrada Principal",
        locationDesc: "Planta baja al lado del área de computación.",
        coords: { x: 570, y: 390 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Punto silencioso de recolección de material impreso.",
        status: "Operativo",
      },
      {
        id: "uru-manglares",
        num: 5,
        name: "Punto Mirador de los Manglares",
        building: "Sendero Ecológico URU",
        zone: "Mirador del Lago de Maracaibo",
        locationDesc: "Plataforma de observación hacia la ribera del Lago.",
        coords: { x: 670, y: 220 },
        acceptedTypes: ["plastic", "glass"],
        tips: "¡Evita que los plásticos lleguen al Lago! Cuida los mangles.",
        status: "Operativo",
      },
      {
        id: "uru-cafeteria",
        num: 6,
        name: "Punto Cafetería Los Cocoteros",
        building: "Feria Estudiantil",
        zone: "Mesas Exteriores",
        locationDesc: "Zona techada con brisa del lago y cafetines.",
        coords: { x: 300, y: 290 },
        acceptedTypes: ["plastic", "organic", "glass"],
        tips: "Residuos de comida y botellas de vidrio.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "uru-aula-magna-zone",
        name: "Aula Magna URU",
        emoji: "🏛️",
        description: "Hito arquitectónico frente al Lago de Maracaibo",
        xpReward: 40,
        gradient: "from-[#0891b2] to-[#06b6d4]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 14,
      },
      {
        id: "uru-plaza-esculturas",
        name: "Plaza de las Esculturas",
        emoji: "🗿",
        description: "Área de encuentro estudiantil y arte",
        xpReward: 30,
        gradient: "from-[#0d9488] to-[#14b8a6]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 20,
      },
      {
        id: "uru-mirador-lago",
        name: "Mirador Ecológico del Lago",
        emoji: "🌊",
        description: "Vista panorámica al Puente y manglares",
        xpReward: 50,
        gradient: "from-[#0284c7] to-[#38bdf8]",
        checkedIn: true,
        cooldownMinutes: 15,
        activeUsers: 8,
      },
      {
        id: "uru-ing-zone",
        name: "Facultad de Ingeniería y Arquitectura",
        emoji: "📐",
        description: "Talleres de diseño bioclimático",
        xpReward: 35,
        gradient: "from-[#475569] to-[#64748b]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 18,
      },
    ],
    routes: [
      {
        id: "uru-r1",
        name: "Paseo de la Brisa Lacustre",
        from: "Aula Magna URU",
        to: "Mirador de los Manglares",
        distance: "320m",
        shadeLevel: 92,
        trees: 25,
      },
      {
        id: "uru-r2",
        name: "Camino de las Esculturas y Cocoteros",
        from: "Edificio de Aulas",
        to: "Cafetería Los Cocoteros",
        distance: "260m",
        shadeLevel: 88,
        trees: 18,
      },
    ],
  },

  UNICA: {
    recyclingPoints: [
      {
        id: "unica-patio-central",
        num: 1,
        name: "Punto Patio Central San Juan Pablo II",
        building: "Edificio Central UNICA",
        zone: "Patio Ajardinado",
        locationDesc: "Jardín central rodeado de palmas y pasillos techados.",
        coords: { x: 480, y: 350 },
        acceptedTypes: ["plastic", "paper", "organic"],
        tips: "Punto principal de separación de residuos para toda la comunidad UNICA.",
        status: "Operativo",
      },
      {
        id: "unica-comunicacion",
        num: 2,
        name: "Punto Escuela de Comunicación Social y Artes",
        building: "Edificio de Artes y Medios",
        zone: "Planta Baja Estudios de Grabación",
        locationDesc: "Frente al estudio de radio y televisión universitaria.",
        coords: { x: 330, y: 480 },
        acceptedTypes: ["plastic", "paper"],
        tips: "Guiones impresos, botellas plásticas y papel de producción.",
        status: "Operativo",
      },
      {
        id: "unica-biblioteca",
        num: 3,
        name: "Punto Biblioteca Monseñor Roa Pérez",
        building: "Biblioteca UNICA",
        zone: "Recepción de Lectores",
        locationDesc: "Lobby de la biblioteca central de UNICA.",
        coords: { x: 580, y: 270 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Hojas y revistas educativas reciclables.",
        status: "Operativo",
      },
      {
        id: "unica-capilla",
        num: 4,
        name: "Punto Capilla y Pastoral Universitaria",
        building: "Capilla UNICA",
        zone: "Atrio Ajardinado",
        locationDesc: "Jardín lateral de la capilla con bancos de descanso.",
        coords: { x: 620, y: 510 },
        acceptedTypes: ["paper", "glass"],
        tips: "Materiales limpios y botellas de hidratación de encuentros pastorales.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "unica-patio",
        name: "Patio Central San Juan Pablo II",
        emoji: "🕊️",
        description: "Espacio central de convivencia universitaria",
        xpReward: 30,
        gradient: "from-[#7c3aed] to-[#a855f7]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 12,
      },
      {
        id: "unica-artes",
        name: "Edificio de Comunicación y Música",
        emoji: "🎭",
        description: "Talleres artísticos y estudios de radio",
        xpReward: 35,
        gradient: "from-[#ec4899] to-[#f43f5e]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 15,
      },
      {
        id: "unica-biblioteca-zone",
        name: "Biblioteca Monseñor Roa Pérez",
        emoji: "📚",
        description: "Salas de estudio humanístico y teológico",
        xpReward: 25,
        gradient: "from-[#6366f1] to-[#818cf8]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 9,
      },
    ],
    routes: [
      {
        id: "unica-r1",
        name: "Camino de la Paz y los Cujíes",
        from: "Entrada Principal Cecilio Acosta",
        to: "Patio Central UNICA",
        distance: "230m",
        shadeLevel: 94,
        trees: 22,
      },
      {
        id: "unica-r2",
        name: "Sendero de los Artistas",
        from: "Edificio de Comunicación",
        to: "Biblioteca UNICA",
        distance: "190m",
        shadeLevel: 86,
        trees: 15,
      },
    ],
  },

  UJGH: {
    recyclingPoints: [
      {
        id: "ujgh-central",
        num: 1,
        name: "Punto Sede Principal Las Delicias",
        building: "Edificio Principal UJGH",
        zone: "Hall Central de Acceso",
        locationDesc: "Lobby de entrada frente a Av. Las Delicias.",
        coords: { x: 450, y: 320 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Punto principal de recepción ecológica de la UJGH.",
        status: "Operativo",
      },
      {
        id: "ujgh-auditorio",
        num: 2,
        name: "Punto Auditorio Dr. Hernández",
        building: "Auditorio UJGH",
        zone: "Pasillo de Conferencias",
        locationDesc: "Junto al auditorio médico y académico de la universidad.",
        coords: { x: 570, y: 440 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Ideal para materiales de conferencias y botellas de agua.",
        status: "Operativo",
      },
      {
        id: "ujgh-patio",
        num: 3,
        name: "Punto Patio Ajardinado Estudiantil",
        building: "Patio Interior",
        zone: "Zona de Cafetines",
        locationDesc: "Área abierta con vegetación y mesas de estudio.",
        coords: { x: 340, y: 510 },
        acceptedTypes: ["plastic", "organic"],
        tips: "Residuos de alimentación y tapas plásticas.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "ujgh-sede-zone",
        name: "Sede Las Delicias UJGH",
        emoji: "🩺",
        description: "Campus central y aulas de postgrado y pregrado",
        xpReward: 30,
        gradient: "from-[#059669] to-[#10b981]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 14,
      },
      {
        id: "ujgh-auditorio-zone",
        name: "Auditorio Dr. José Gregorio Hernández",
        emoji: "🏛️",
        description: "Eventos científicos y actos académicos",
        xpReward: 35,
        gradient: "from-[#0d9488] to-[#14b8a6]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 8,
      },
    ],
    routes: [
      {
        id: "ujgh-r1",
        name: "Corredor Ecológico Delicias",
        from: "Entrada Av. Delicias",
        to: "Patio Ajardinado UJGH",
        distance: "180m",
        shadeLevel: 88,
        trees: 14,
      },
    ],
  },

  IUPSM: {
    recyclingPoints: [
      {
        id: "iupsm-principal",
        num: 1,
        name: "Punto Edificio de Ingenierías Santiago Mariño",
        building: "Edificio Aulas Central",
        zone: "Planta Baja Pasillo Central",
        locationDesc: "Acceso a la coordinación de Ingeniería de Sistemas e Industrial.",
        coords: { x: 420, y: 360 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Punto para toda la comunidad politécnica mariñista.",
        status: "Operativo",
      },
      {
        id: "iupsm-talleres",
        num: 2,
        name: "Punto Talleres de Ingeniería Mecánica y Civil",
        building: "Talleres y Galpones",
        zone: "Área de Prácticas Técnicas",
        locationDesc: "Lateral de los talleres técnicos de prototipado.",
        coords: { x: 580, y: 520 },
        acceptedTypes: ["plastic", "paper"],
        tips: "Depósito de envases plásticos y papel de planos técnicos.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "iupsm-aulas-zone",
        name: "Edificio Central de Ingenierías",
        emoji: "⚙️",
        description: "Coordinaciones académicas y laboratorios de sistemas",
        xpReward: 30,
        gradient: "from-[#d97706] to-[#b45309]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 16,
      },
      {
        id: "iupsm-talleres-zone",
        name: "Talleres Politécnicos",
        emoji: "🔧",
        description: "Área de ingeniería aplicada y proyectos",
        xpReward: 35,
        gradient: "from-[#ca8a04] to-[#eab308]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 10,
      },
    ],
    routes: [
      {
        id: "iupsm-r1",
        name: "Caminería Tecnológica Techada",
        from: "Acceso La Limpia",
        to: "Talleres de Ingeniería",
        distance: "210m",
        shadeLevel: 82,
        trees: 11,
      },
    ],
  },

  UNERMB: {
    recyclingPoints: [
      {
        id: "unermb-central",
        num: 1,
        name: "Punto Sede Maracaibo UNERMB",
        building: "Edificio Administrativo y Aulas",
        zone: "Plaza Central Comunitaria",
        locationDesc: "Patio principal de acceso a las aulas de educación y gerencia.",
        coords: { x: 450, y: 380 },
        acceptedTypes: ["plastic", "paper", "organic"],
        tips: "Punto comunitario de reciclaje y separación agroecológica.",
        status: "Operativo",
      },
      {
        id: "unermb-biblioteca",
        num: 2,
        name: "Punto Biblioteca Comunitaria UNERMB",
        building: "Biblioteca de Sede",
        zone: "Sala de Lectura Popular",
        locationDesc: "Lobby de la biblioteca de la sede Maracaibo.",
        coords: { x: 550, y: 290 },
        acceptedTypes: ["paper", "plastic"],
        tips: "Papelería de investigación y proyectos comunitarios.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "unermb-sede-zone",
        name: "Sede Maracaibo UNERMB",
        emoji: "📖",
        description: "Aulas de educación, administración e investigación social",
        xpReward: 30,
        gradient: "from-[#dc2626] to-[#b91c1c]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 11,
      },
    ],
    routes: [
      {
        id: "unermb-r1",
        name: "Senda Comunitaria Los Haticos",
        from: "Entrada Principal",
        to: "Plaza Central UNERMB",
        distance: "160m",
        shadeLevel: 85,
        trees: 13,
      },
    ],
  },

  OTRA: {
    recyclingPoints: [
      {
        id: "otra-central",
        num: 1,
        name: "Punto Verde Maracaibo Sostenible",
        building: "Sede Institucional",
        zone: "Plaza Central",
        locationDesc: "Espacio central de reciclaje y conciencia ambiental.",
        coords: { x: 450, y: 350 },
        acceptedTypes: ["plastic", "paper", "glass", "organic"],
        tips: "Punto ecológico para todos los estudiantes marabinos.",
        status: "Operativo",
      },
    ],
    zones: [
      {
        id: "otra-zone-1",
        name: "Sede Académica Maracaibo",
        emoji: "🌱",
        description: "Campus de estudio y formación ecológica",
        xpReward: 30,
        gradient: "from-[#2d7a4f] to-[#52b788]",
        checkedIn: false,
        cooldownMinutes: null,
        activeUsers: 8,
      },
    ],
    routes: [
      {
        id: "otra-r1",
        name: "Ruta Verde Maracaibo",
        from: "Entrada General",
        to: "Plaza Verde",
        distance: "200m",
        shadeLevel: 85,
        trees: 15,
      },
    ],
  },
};

export function getCampusMapData(universityCode?: string | null) {
  const uni = getUniversity(universityCode);
  const data = UNIVERSITY_MAPS_DATA[uni.code] || UNIVERSITY_MAPS_DATA.URBE;
  return {
    university: uni,
    recyclingPoints: data.recyclingPoints,
    zones: data.zones,
    routes: data.routes,
  };
}
