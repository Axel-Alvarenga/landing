import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { getSubscriptionInfo } from "@/lib/subscription";

export async function PATCH(req: Request) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { storeId, oldCategory, newCategory } = body;

    if (
      !storeId ||
      typeof oldCategory !== "string" ||
      typeof newCategory !== "string" ||
      !oldCategory.trim() ||
      !newCategory.trim()
    ) {
      return NextResponse.json(
        { error: "Nombre de categoría inválido" },
        { status: 400 }
      );
    }

    const store = await prisma.store.findFirst({
      where: {
        id: storeId,
        userId: user.id,
      },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No tenés permiso para esta tienda" },
        { status: 403 }
      );
    }

    const subscription = getSubscriptionInfo(store);
    if (!subscription.canManage) {
      return NextResponse.json(
        {
          error:
            "Tu suscripción no permite modificar productos. Renovala para continuar.",
        },
        { status: 403 }
      );
    }

    const trimmedNew = newCategory.trim().slice(0, 60);
    const trimmedOld = oldCategory.trim();

    const result = await prisma.product.updateMany({
      where: {
        storeId,
        ...(trimmedOld === "General"
          ? { OR: [{ category: "General" }, { category: null }, { category: "" }] }
          : { category: trimmedOld }),
      },
      data: {
        category: trimmedNew,
      },
    });

    return NextResponse.json({
      success: true,
      updatedCount: result.count,
      newCategory: trimmedNew,
    });
  } catch (error) {
    console.error("Error al renombrar categoría:", error);
    return NextResponse.json(
      { error: "Error al renombrar categoría" },
      { status: 500 }
    );
  }
}