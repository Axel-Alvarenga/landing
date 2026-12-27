import { allTemplates, type TemplateDefinition } from "@/lib/templates";
import type { TemplateTheme } from "./types";

const defaultTheme: TemplateTheme = {
  bg: "bg-[#0f1115]",
  text: "text-white",
  accent: "text-emerald-500",
  card: "bg-[#15181e]",
  nav: "bg-[#0f1115]/80",
  fontClass: "font-sans",
  radius: "rounded-2xl",
  cardStyle: "border border-white/10 shadow-md",
  buttonRadius: "rounded-lg",
  headingClass: "tracking-tight",
};

const templateMap: Record<string, TemplateDefinition> = Object.fromEntries(
  allTemplates.map((t) => [t.id, t])
);

export function getTheme(template: string): TemplateTheme {
  const found = templateMap[template];
  if (!found) return defaultTheme;

  return {
    bg: found.bg,
    text: found.text,
    accent: found.accent,
    card: found.card,
    nav: found.nav,
    fontClass: found.fontClass,
    radius: found.radius,
    cardStyle: found.cardStyle,
    buttonRadius: found.buttonRadius,
    headingClass: found.headingClass,
    layout: found.layout || "grid",
  };
}

export function isLight(template: string): boolean {
  return templateMap[template]?.isLight ?? false;
}
