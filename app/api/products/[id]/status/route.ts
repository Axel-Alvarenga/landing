import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { getSubscriptionInfo } from "@/lib/subscription";

type DeactivateDuration = "30m" | "today" | "indefinite";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { error: "El estado debe ser booleano" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        store: { userId: user.id },
      },
      include: {
        store: {
          select: {
            id: true,
            userId: true,
            createdAt: true,
            trialEndsAt: true,
            subscriptionEndsAt: true,
            planActivatedAt: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Producto no encontrado o sin permisos" },
        { status: 404 }
      );
    }

    const subscription = getSubscriptionInfo(product.store);
    if (!subscription.canManage) {
      return NextResponse.json(
        {
          error:
            "Tu suscripción no permite modificar productos. Renovala para continuar.",
        },
        { status: 403 }
      );
    }

    let inactiveUntil: Date | null = null;

    if (!body.isActive) {
      const duration: DeactivateDuration = body.duration || "indefinite";

      if (duration === "30m") {
        inactiveUntil = new Date(Date.now() + 30 * 60 * 1000);
      } else if (duration === "today") {
        if (
          typeof body.until === "string" &&
          !Number.isNaN(Date.parse(body.until))
        ) {
          inactiveUntil = new Date(body.until);
        } else {
          const endOfDay = new Date();
          endOfDay.setHours(23, 59, 59, 999);
          inactiveUntil = endOfDay;
        }
      } else {
        inactiveUntil = null;
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        isActive: body.isActive,
        inactiveUntil,
      },
      select: {
        id: true,
        isActive: true,
        inactiveUntil: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error al actualizar estado del producto:", error);
    return NextResponse.json(
      { error: "Error al actualizar estado del producto" },
      { status: 500 }
    );
  }
}