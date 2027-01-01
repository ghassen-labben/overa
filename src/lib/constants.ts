import type { Theme } from "./types";

export const FREE_DELIVERY_THRESHOLD_TND = 150;
export const STANDARD_DELIVERY_FEE_TND = 7;
export const GIFT_WRAP_FEE_TND = 5;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const TUNISIAN_GOVERNORATES = [
  "Tunis",
  "Ariana",
  "Ben Arous",
  "Manouba",
  "Nabeul",
  "Zaghouan",
  "Bizerte",
  "Béja",
  "Jendouba",
  "Le Kef",
  "Siliana",
  "Sousse",
  "Monastir",
  "Mahdia",
  "Sfax",
  "Kairouan",
  "Kasserine",
  "Sidi Bouzid",
  "Gabès",
  "Médenine",
  "Tataouine",
  "Gafsa",
  "Tozeur",
  "Kébili",
] as const;

export const STUDIO_IMAGE_PRESETS = [
  { label: "Boisé & Ambre", url: "/images/bottle_woody_amber.jpg" },
  { label: "Agrumes & Frais", url: "/images/bottle_citrus_fresh.jpg" },
  { label: "Floral Velours", url: "/images/bottle_floral_velvet.jpg" },
  { label: "Épicé Noir", url: "/images/bottle_spicy_noir.jpg" },
  { label: "Aquatique Minéral", url: "/images/bottle_aquatic_mineral.jpg" },
  { label: "Oriental Safran", url: "/images/bottle_oriental_saffron.jpg" },
] as const;

export const OLFACTORY_PILL_STYLES: Record<string, { bg: string; fg: string; border: string }> = {
  // Genders
  homme: { bg: "#1d1d22", fg: "#f2efe9", border: "rgba(242, 239, 233, 0.22)" },
  femme: { bg: "#241d20", fg: "#f2d8de", border: "rgba(242, 216, 222, 0.22)" },
  unisexe: { bg: "#1c1c20", fg: "#ffffff", border: "rgba(255, 255, 255, 0.28)" },
  // Accords (restrained satin tones on dark surfaces)
  boise: { bg: "rgba(156, 114, 72, 0.16)", fg: "#e4be92", border: "rgba(156, 114, 72, 0.38)" },
  woody: { bg: "rgba(156, 114, 72, 0.16)", fg: "#e4be92", border: "rgba(156, 114, 72, 0.38)" },
  agrumes: { bg: "rgba(212, 180, 92, 0.15)", fg: "#eed38a", border: "rgba(212, 180, 92, 0.35)" },
  citrus: { bg: "rgba(212, 180, 92, 0.15)", fg: "#eed38a", border: "rgba(212, 180, 92, 0.35)" },
  frais: { bg: "rgba(116, 168, 178, 0.15)", fg: "#b7dfe6", border: "rgba(116, 168, 178, 0.35)" },
  fresh: { bg: "rgba(116, 168, 178, 0.15)", fg: "#b7dfe6", border: "rgba(116, 168, 178, 0.35)" },
  aquatique: { bg: "rgba(104, 152, 176, 0.16)", fg: "#b3d7ea", border: "rgba(104, 152, 176, 0.36)" },
  aquatic: { bg: "rgba(104, 152, 176, 0.16)", fg: "#b3d7ea", border: "rgba(104, 152, 176, 0.36)" },
  floral: { bg: "rgba(186, 108, 126, 0.15)", fg: "#ebc0ca", border: "rgba(186, 108, 126, 0.36)" },
  ambre: { bg: "rgba(202, 138, 76, 0.16)", fg: "#f0c89a", border: "rgba(202, 138, 76, 0.38)" },
  amber: { bg: "rgba(202, 138, 76, 0.16)", fg: "#f0c89a", border: "rgba(202, 138, 76, 0.38)" },
  oriental: { bg: "rgba(184, 118, 86, 0.16)", fg: "#ecc1ac", border: "rgba(184, 118, 86, 0.38)" },
  epice: { bg: "rgba(186, 98, 74, 0.16)", fg: "#eeb7a8", border: "rgba(186, 98, 74, 0.38)" },
  spicy: { bg: "rgba(186, 98, 74, 0.16)", fg: "#eeb7a8", border: "rgba(186, 98, 74, 0.38)" },
  vanille: { bg: "rgba(216, 190, 143, 0.16)", fg: "#efe0c0", border: "rgba(216, 190, 143, 0.38)" },
  vanilla: { bg: "rgba(216, 190, 143, 0.16)", fg: "#efe0c0", border: "rgba(216, 190, 143, 0.38)" },
  musque: { bg: "rgba(176, 168, 162, 0.15)", fg: "#ddd6d0", border: "rgba(176, 168, 162, 0.32)" },
  musky: { bg: "rgba(176, 168, 162, 0.15)", fg: "#ddd6d0", border: "rgba(176, 168, 162, 0.32)" },
  aromatique: { bg: "rgba(130, 158, 122, 0.16)", fg: "#c7dbb8", border: "rgba(130, 158, 122, 0.35)" },
  aromatic: { bg: "rgba(130, 158, 122, 0.16)", fg: "#c7dbb8", border: "rgba(130, 158, 122, 0.35)" },
  sucre: { bg: "rgba(196, 144, 132, 0.15)", fg: "#eccbc3", border: "rgba(196, 144, 132, 0.35)" },
  sweet: { bg: "rgba(196, 144, 132, 0.15)", fg: "#eccbc3", border: "rgba(196, 144, 132, 0.35)" },
  cuire: { bg: "rgba(148, 118, 96, 0.16)", fg: "#dec4b0", border: "rgba(148, 118, 96, 0.38)" },
  leather: { bg: "rgba(148, 118, 96, 0.16)", fg: "#dec4b0", border: "rgba(148, 118, 96, 0.38)" },
  safran: { bg: "rgba(196, 94, 72, 0.16)", fg: "#f0b9aa", border: "rgba(196, 94, 72, 0.38)" },
  saffron: { bg: "rgba(196, 94, 72, 0.16)", fg: "#f0b9aa", border: "rgba(196, 94, 72, 0.38)" },
  gourmand: { bg: "rgba(192, 148, 108, 0.16)", fg: "#ebd0b4", border: "rgba(192, 148, 108, 0.38)" },
};

export const OLFACTORY_PILL_STYLES_LIGHT: Record<string, { bg: string; fg: string; border: string }> = {
  // Genders
  homme: { bg: "#ececef", fg: "#18181b", border: "rgba(24, 24, 27, 0.20)" },
  femme: { bg: "#faecee", fg: "#7d293e", border: "rgba(125, 41, 62, 0.22)" },
  unisexe: { bg: "#e6e6e8", fg: "#0b0b0d", border: "rgba(11, 11, 13, 0.24)" },
  // Accords (WCAG-AA legible satin tones on light surfaces)
  boise: { bg: "rgba(138, 92, 46, 0.12)", fg: "#6e441c", border: "rgba(138, 92, 46, 0.28)" },
  woody: { bg: "rgba(138, 92, 46, 0.12)", fg: "#6e441c", border: "rgba(138, 92, 46, 0.28)" },
  agrumes: { bg: "rgba(180, 132, 22, 0.12)", fg: "#755206", border: "rgba(180, 132, 22, 0.28)" },
  citrus: { bg: "rgba(180, 132, 22, 0.12)", fg: "#755206", border: "rgba(180, 132, 22, 0.28)" },
  frais: { bg: "rgba(38, 118, 132, 0.11)", fg: "#155561", border: "rgba(38, 118, 132, 0.28)" },
  fresh: { bg: "rgba(38, 118, 132, 0.11)", fg: "#155561", border: "rgba(38, 118, 132, 0.28)" },
  aquatique: { bg: "rgba(34, 102, 142, 0.11)", fg: "#164d6d", border: "rgba(34, 102, 142, 0.28)" },
  aquatic: { bg: "rgba(34, 102, 142, 0.11)", fg: "#164d6d", border: "rgba(34, 102, 142, 0.28)" },
  floral: { bg: "rgba(164, 62, 88, 0.11)", fg: "#7f253c", border: "rgba(164, 62, 88, 0.28)" },
  ambre: { bg: "rgba(172, 98, 28, 0.12)", fg: "#783f0a", border: "rgba(172, 98, 28, 0.28)" },
  amber: { bg: "rgba(172, 98, 28, 0.12)", fg: "#783f0a", border: "rgba(172, 98, 28, 0.28)" },
  oriental: { bg: "rgba(154, 78, 42, 0.12)", fg: "#733315", border: "rgba(154, 78, 42, 0.28)" },
  epice: { bg: "rgba(166, 62, 38, 0.12)", fg: "#7d2712", border: "rgba(166, 62, 38, 0.28)" },
  spicy: { bg: "rgba(166, 62, 38, 0.12)", fg: "#7d2712", border: "rgba(166, 62, 38, 0.28)" },
  vanille: { bg: "rgba(168, 128, 52, 0.13)", fg: "#6c4f12", border: "rgba(168, 128, 52, 0.30)" },
  vanilla: { bg: "rgba(168, 128, 52, 0.13)", fg: "#6c4f12", border: "rgba(168, 128, 52, 0.30)" },
  musque: { bg: "rgba(92, 88, 86, 0.11)", fg: "#3f3c3a", border: "rgba(92, 88, 86, 0.26)" },
  musky: { bg: "rgba(92, 88, 86, 0.11)", fg: "#3f3c3a", border: "rgba(92, 88, 86, 0.26)" },
  aromatique: { bg: "rgba(74, 114, 62, 0.12)", fg: "#335728", border: "rgba(74, 114, 62, 0.28)" },
  aromatic: { bg: "rgba(74, 114, 62, 0.12)", fg: "#335728", border: "rgba(74, 114, 62, 0.28)" },
  sucre: { bg: "rgba(164, 88, 76, 0.11)", fg: "#7b3529", border: "rgba(164, 88, 76, 0.28)" },
  sweet: { bg: "rgba(164, 88, 76, 0.11)", fg: "#7b3529", border: "rgba(164, 88, 76, 0.28)" },
  cuire: { bg: "rgba(116, 82, 56, 0.12)", fg: "#593b22", border: "rgba(116, 82, 56, 0.28)" },
  leather: { bg: "rgba(116, 82, 56, 0.12)", fg: "#593b22", border: "rgba(116, 82, 56, 0.28)" },
  safran: { bg: "rgba(176, 56, 36, 0.12)", fg: "#822212", border: "rgba(176, 56, 36, 0.28)" },
  saffron: { bg: "rgba(176, 56, 36, 0.12)", fg: "#822212", border: "rgba(176, 56, 36, 0.28)" },
  gourmand: { bg: "rgba(154, 102, 54, 0.12)", fg: "#6e4418", border: "rgba(154, 102, 54, 0.28)" },
};

export function getOlfactoryPillStyle(
  key: string,
  theme: Theme
): { bg: string; fg: string; border: string } {
  const map = theme === "light" ? OLFACTORY_PILL_STYLES_LIGHT : OLFACTORY_PILL_STYLES;
  return (
    map[key] ||
    (theme === "light"
      ? { bg: "rgba(0, 0, 0, 0.06)", fg: "#27272a", border: "rgba(0, 0, 0, 0.16)" }
      : { bg: "rgba(255, 255, 255, 0.08)", fg: "#ddd8cf", border: "rgba(255, 255, 255, 0.18)" })
  );
}
