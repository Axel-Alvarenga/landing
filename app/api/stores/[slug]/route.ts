import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";
import { getSubscriptionInfo } from "@/lib/subscription";

// GET: consulta pública de la tienda
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const now = new Date();

    // Reactivar automáticamente los productos cuya pausa temporal ya expiró
    await prisma.product.updateMany({
      where: {
        store: { slug },
        isActive: false,
        inactiveUntil: { lte: now },
      },
      data: {
        isActive: true,
        inactiveUntil: null,
      },
    });

    const store = await prisma.store.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        template: true,
        logoUrl: true,
        bannerUrl: true,
        whatsapp: true,
        description: true,
        address: true,
        mapsUrl: true,
        businessHours: true,
        instagram: true,
        tiktok: true,
        facebook: true,
        offersDelivery: true,
        offersPickup: true,
        deliveryCost: true,
        deliveryNote: true,
        bankDetails: true,

        customFields: {
          where: { showInStore: true },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            name: true,
            type: true,
            options: true,
            required: true,
            sortOrder: true,
          },
        },

        products: {
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            price: true,
            stock: true,
            imageUrl: true,
            category: true,

            customFieldValues: {
              select: {
                fieldId: true,
                value: true,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(store);
  } catch (error) {
    console.error("Error al consultar tienda:", error);

    return NextResponse.json(
      { error: "Error al consultar tienda" },
      { status: 500 }
    );
  }
}

function cleanOptionalString(value: unknown, maxLength = 500): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

// PUT: actualización protegida de la tienda
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data, error } = await supabaseAuth.auth.getUser(token);

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Sesión inválida" },
        { status: 401 }
      );
    }

    const { slug } = await params;

    const store = await prisma.store.findFirst({
      where: {
        slug,
        userId: data.user.id,
      },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No tenés permiso para modificar esta tienda" },
        { status: 403 }
      );
    }

    const subscription = getSubscriptionInfo(store);

    if (!subscription.canManage) {
      return NextResponse.json(
        {
          error:
            "Tu suscripción no permite modificar la tienda. Renovala para continuar.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();

    const updateData: Record<string, unknown> = {};

    if (body.template !== undefined) {
      if (typeof body.template !== "string" || !body.template.trim()) {
        return NextResponse.json(
          { error: "Diseño inválido" },
          { status: 400 }
        );
      }
      updateData.template = body.template.trim();
    }

    if (body.logoUrl !== undefined) {
      if (body.logoUrl !== null && typeof body.logoUrl !== "string") {
        return NextResponse.json(
          { error: "Logo inválido" },
          { status: 400 }
        );
      }
      updateData.logoUrl = cleanOptionalString(body.logoUrl, 1000);
    }

    if (body.bannerUrl !== undefined) {
      if (body.bannerUrl !== null && typeof body.bannerUrl !== "string") {
        return NextResponse.json(
          { error: "Banner inválido" },
          { status: 400 }
        );
      }
      updateData.bannerUrl = cleanOptionalString(body.bannerUrl, 1000);
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          { error: "El nombre de la tienda es obligatorio" },
          { status: 400 }
        );
      }
      updateData.name = body.name.trim().slice(0, 80);
    }

    if (body.category !== undefined) {
      if (typeof body.category !== "string" || !body.category.trim()) {
        return NextResponse.json(
          { error: "La categoría es obligatoria" },
          { status: 400 }
        );
      }
      updateData.category = body.category.trim().slice(0, 60);
    }

    if (body.whatsapp !== undefined) {
      if (typeof body.whatsapp !== "string" || !body.whatsapp.trim()) {
        return NextResponse.json(
          { error: "El número de WhatsApp es obligatorio" },
          { status: 400 }
        );
      }
      const digits = body.whatsapp.replace(/\D/g, "");
      if (digits.length < 8 || digits.length > 15) {
        return NextResponse.json(
          { error: "Número de WhatsApp inválido" },
          { status: 400 }
        );
      }
      updateData.whatsapp = digits;
    }

    if (body.description !== undefined) {
      updateData.description = cleanOptionalString(body.description, 300);
    }
    if (body.address !== undefined) {
      updateData.address = cleanOptionalString(body.address, 200);
    }
    if (body.mapsUrl !== undefined) {
      const maps = cleanOptionalString(body.mapsUrl, 500);
      if (maps && !maps.startsWith("https://") && !maps.startsWith("http://")) {
        return NextResponse.json(
          { error: "El link de Google Maps debe empezar con https://" },
          { status: 400 }
        );
      }
      updateData.mapsUrl = maps;
    }
    if (body.businessHours !== undefined) {
      updateData.businessHours = cleanOptionalString(body.businessHours, 200);
    }
    if (body.instagram !== undefined) {
      updateData.instagram = cleanOptionalString(body.instagram, 200);
    }
    if (body.tiktok !== undefined) {
      updateData.tiktok = cleanOptionalString(body.tiktok, 200);
    }
    if (body.facebook !== undefined) {
      updateData.facebook = cleanOptionalString(body.facebook, 200);
    }

    if (body.offersDelivery !== undefined) {
      updateData.offersDelivery = Boolean(body.offersDelivery);
    }
    if (body.offersPickup !== undefined) {
      updateData.offersPickup = Boolean(body.offersPickup);
    }
    if (body.deliveryCost !== undefined) {
      if (body.deliveryCost === null || body.deliveryCost === "") {
        updateData.deliveryCost = null;
      } else {
        const parsed = Number(body.deliveryCost);
        if (!Number.isFinite(parsed) || parsed < 0) {
          return NextResponse.json(
            { error: "El costo de envío debe ser un número válido" },
            { status: 400 }
          );
        }
        updateData.deliveryCost = Math.round(parsed);
      }
    }
    if (body.deliveryNote !== undefined) {
      updateData.deliveryNote = cleanOptionalString(body.deliveryNote, 200);
    }
    if (body.bankDetails !== undefined) {
      updateData.bankDetails = cleanOptionalString(body.bankDetails, 600);
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No hay datos para actualizar" },
        { status: 400 }
      );
    }

    const updatedStore = await prisma.store.update({
      where: { id: store.id },
      data: updateData,
      select: {
        id: true,
        slug: true,
        name: true,
        category: true,
        whatsapp: true,
        template: true,
        logoUrl: true,
        bannerUrl: true,
        description: true,
        address: true,
        mapsUrl: true,
        businessHours: true,
        instagram: true,
        tiktok: true,
        facebook: true,
        offersDelivery: true,
        offersPickup: true,
        deliveryCost: true,
        deliveryNote: true,
        bankDetails: true,
      },
    });

    return NextResponse.json(updatedStore);
  } catch (error) {
    console.error("Error al actualizar tienda:", error);

    return NextResponse.json(
      { error: "Error al actualizar tienda" },
      { status: 500 }
    );
  }
}
