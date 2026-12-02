export type PlanType = "trial" | "pro";

export interface CountryOption {
  code: string;
  dial: string;
  name: string;
}

export interface TemplateOption {
  id: string;
  name: string;
  color: string;
  textColor: string;
}

export interface RegistroFormData {
  name: string;
  category: string;
  email: string;
  password: string;
  countryCode: string;
  countryIso: string;
  whatsapp: string;
  template: string;
  plan: PlanType;
}

export const CATEGORIES: string[] = [
  "Gastronomía",
  "Restaurante",
  "Comida rápida",
  "Cafetería",
  "Panadería y confitería",
  "Pastelería y repostería",
  "Heladería",
  "Bebidas y jugos",
  "Almacén y minimercado",
  "Supermercado",
  "Carnicería",
  "Pollería",
  "Pescadería",
  "Frutería y verdulería",
  "Indumentaria",
  "Remeras y Jeans",
  "Calzados",
  "Zapatos",
  "Ropa Interior",
  "Accesorios y bijouterie",
  "Relojes",
  "Joyería",
  "Perfumería",
  "Cosmética y maquillaje",
  "Peluquería y barbería",
  "Estética y uñas",
  "Electrónica",
  "Celulares y accesorios",
  "Informática",
  "Electrodomésticos",
  "Hogar y decoración",
  "Muebles",
  "Bazar y artículos de cocina",
  "Ferretería",
  "Construcción",
  "Librería y papelería",
  "Juguetería",
  "Deportes",
  "Mascotas",
  "Repuestos y accesorios para vehículos",
  "Bicicletería",
  "Regalos",
  "Florería",
  "Artesanías",
  "Agro y jardinería",
  "Farmacia",
  "Óptica",
  "Servicios profesionales",
  "Otros",
];

export const COUNTRIES: CountryOption[] = [
  { code: "PY", dial: "+595", name: "Paraguay" },
  { code: "AR", dial: "+54", name: "Argentina" },
  { code: "BO", dial: "+591", name: "Bolivia" },
  { code: "BR", dial: "+55", name: "Brasil" },
  { code: "CL", dial: "+56", name: "Chile" },
  { code: "CO", dial: "+57", name: "Colombia" },
  { code: "CR", dial: "+506", name: "Costa Rica" },
  { code: "CU", dial: "+53", name: "Cuba" },
  { code: "EC", dial: "+593", name: "Ecuador" },
  { code: "SV", dial: "+503", name: "El Salvador" },
  { code: "ES", dial: "+34", name: "España" },
  { code: "US", dial: "+1", name: "Estados Unidos" },
  { code: "GT", dial: "+502", name: "Guatemala" },
  { code: "HN", dial: "+504", name: "Honduras" },
  { code: "MX", dial: "+52", name: "México" },
  { code: "NI", dial: "+505", name: "Nicaragua" },
  { code: "PA", dial: "+507", name: "Panamá" },
  { code: "PE", dial: "+51", name: "Perú" },
  { code: "DO", dial: "+1", name: "Rep. Dominicana" },
  { code: "UY", dial: "+598", name: "Uruguay" },
  { code: "VE", dial: "+58", name: "Venezuela" },
];

export const TEMPLATES_BY_CATEGORY: Record<string, TemplateOption[]> = {
  Gastronomía: [
    { id: "g1", name: "Menú Oscuro", color: "bg-zinc-900", textColor: "text-amber-400" },
    { id: "g2", name: "Orgánico", color: "bg-emerald-50", textColor: "text-emerald-800" },
    { id: "g3", name: "Fast Food", color: "bg-red-500", textColor: "text-white" },
    { id: "g4", name: "Cafetería", color: "bg-orange-100", textColor: "text-orange-900" },
  ],
  "Remeras y Jeans": [
    { id: "r1", name: "Streetwear", color: "bg-slate-900", textColor: "text-white" },
    { id: "r2", name: "Minimalista", color: "bg-stone-100", textColor: "text-stone-900" },
    { id: "r3", name: "Vintage", color: "bg-amber-200", textColor: "text-amber-900" },
    { id: "r4", name: "Urbano", color: "bg-blue-600", textColor: "text-white" },
  ],
  Relojes: [
    { id: "rl1", name: "Lujo Clásico", color: "bg-black", textColor: "text-yellow-500" },
    { id: "rl2", name: "Moderno", color: "bg-slate-200", textColor: "text-slate-900" },
    { id: "rl3", name: "Deportivo", color: "bg-blue-900", textColor: "text-white" },
    { id: "rl4", name: "Elegante", color: "bg-stone-800", textColor: "text-stone-200" },
  ],
  Calzados: [
    { id: "z1", name: "Sneakers", color: "bg-white border-slate-200", textColor: "text-black" },
    { id: "z2", name: "Formal", color: "bg-slate-800", textColor: "text-white" },
    { id: "z3", name: "Deportivo", color: "bg-lime-400", textColor: "text-black" },
    { id: "z4", name: "Casual", color: "bg-amber-800", textColor: "text-amber-50" },
  ],
  Zapatos: [
    { id: "z1", name: "Sneakers", color: "bg-white border-slate-200", textColor: "text-black" },
    { id: "z2", name: "Formal", color: "bg-slate-800", textColor: "text-white" },
    { id: "z3", name: "Deportivo", color: "bg-lime-400", textColor: "text-black" },
    { id: "z4", name: "Casual", color: "bg-amber-800", textColor: "text-amber-50" },
  ],
  "Ropa Interior": [
    { id: "ri1", name: "Lencería", color: "bg-rose-100", textColor: "text-rose-900" },
    { id: "ri2", name: "Básicos", color: "bg-slate-100", textColor: "text-slate-600" },
    { id: "ri3", name: "Seducción", color: "bg-black", textColor: "text-rose-500" },
    { id: "ri4", name: "Deportivo", color: "bg-teal-600", textColor: "text-white" },
  ],
};

export const DEFAULT_TEMPLATES: TemplateOption[] = [
  { id: "d1", name: "Clásico", color: "bg-slate-200", textColor: "text-slate-900" },
  { id: "d2", name: "Oscuro", color: "bg-slate-800", textColor: "text-white" },
  { id: "d3", name: "Moderno", color: "bg-indigo-500", textColor: "text-white" },
  { id: "d4", name: "Elegante", color: "bg-stone-100", textColor: "text-stone-900" },
];