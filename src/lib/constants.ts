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
  unisexe: { bg: "#1f1d19", fg: "#e5cfa4", border: "rgba(216, 190, 143, 0.30)" },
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
