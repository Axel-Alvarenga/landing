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

import {
  getTemplatesByGroup,
  getTemplatesForCategory,
  type TemplateDefinition,
} from "@/lib/templates";

function toTemplateOption(t: TemplateDefinition): TemplateOption {
  return {
    id: t.id,
    name: t.name,
    color: t.color,
    textColor: t.textColor,
  };
}

export const TEMPLATES_BY_CATEGORY: Record<string, TemplateOption[]> =
  Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      getTemplatesForCategory(category).map(toTemplateOption),
    ])
  );

export const DEFAULT_TEMPLATES: TemplateOption[] =
  getTemplatesByGroup("Global").map(toTemplateOption);