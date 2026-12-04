import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { TRIAL_DAYS } from "@/lib/subscription";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "dashboard",
  "login",
  "registro",
  "upgrade",
  "t",
  "tienda",
  "soporte",
  "ayuda",
  "terminos",
  "privacidad",
]);

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function POST(req: Request) {
  try {
    // 1. Verificar sesión
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json(
        { error: "Tu sesión no es válida. Iniciá sesión nuevamente." },
        { status: 401 }
      );
    }

    // 2. Comprobar si el usuario ya tiene una tienda
    const existingUserStore = await prisma.store.findUnique({
      where: { userId: user.id },
    });

    if (existingUserStore) {
      return NextResponse.json(
        {
          error: "Ya tenés una tienda registrada.",
          existingStore: {
            id: existingUserStore.id,
            slug: existingUserStore.slug,
            name: existingUserStore.name,
          },
        },
        { status: 409 }
      );
    }

    // 3. Obtener y validar los datos
    const body = await req.json();
    const {
      slug,
      name,
      category,
      template,
      email,
      whatsapp,
      recaptchaToken,
    } = body;

    if (
      typeof slug !== "string" ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof template !== "string" ||
      !template.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof whatsapp !== "string" ||
      !whatsapp.trim()
    ) {
      return NextResponse.json(
        { error: "Completá todos los campos obligatorios." },
        { status: 400 }
      );
    }

    const normalizedSlug = slug.trim().toLowerCase();

    if (
      normalizedSlug.length < 3 ||
      normalizedSlug.length > 50 ||
      !SLUG_REGEX.test(normalizedSlug) ||
      RESERVED_SLUGS.has(normalizedSlug)
    ) {
      return NextResponse.json(
        {
          error:
            "El enlace de la tienda solo puede contener letras minúsculas, números y guiones (entre 3 y 50 caracteres).",
        },
        { status: 400 }
      );
    }

    const cleanWhatsapp = whatsapp.replace(/\D/g, "");
    if (cleanWhatsapp.length < 8 || cleanWhatsapp.length > 15) {
      return NextResponse.json(
        { error: "Ingresá un número de WhatsApp válido." },
        { status: 400 }
      );
    }

    // 4. Verificar reCAPTCHA
    if (!recaptchaToken || !process.env.RECAPTCHA_SECRET_KEY) {
      return NextResponse.json(
        { error: "No se pudo verificar la seguridad." },
        { status: 400 }
      );
    }

    const googleRes = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: recaptchaToken,
        }),
      }
    );

    const googleData = await googleRes.json();

    if (
      !googleData.success ||
      googleData.score < 0.5 ||
      googleData.action !== "registro_tienda"
    ) {
      return NextResponse.json(
        {
          error: "No se pudo verificar la actividad. Intentá nuevamente.",
        },
        { status: 403 }
      );
    }

    // 5. Comprobar disponibilidad del slug
    const existingSlug = await prisma.store.findUnique({
      where: { slug: normalizedSlug },
    });

    if (existingSlug) {
      return NextResponse.json(
        { error: "Ya existe una tienda con ese enlace. Elegí otro." },
        { status: 409 }
      );
    }

    // 6. Crear la tienda con días de prueba gratuita
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + TRIAL_DAYS);

    const newStore = await prisma.store.create({
      data: {
        slug: normalizedSlug,
        name: name.trim().slice(0, 80),
        category: category.trim().slice(0, 50),
        template: template.trim().slice(0, 40),
        email: email.trim().toLowerCase().slice(0, 120),
        whatsapp: cleanWhatsapp,
        userId: user.id,
        trialEndsAt,
        subscriptionEndsAt: null,
        planActivatedAt: null,
      },
    });

    return NextResponse.json(newStore, { status: 201 });
  } catch (error) {
    console.error("ERROR EN API STORES:", error);

    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 }
    );
  }
}