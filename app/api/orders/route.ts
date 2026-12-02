import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { prisma } from "@/lib/prisma";
import { getSubscriptionInfo } from "@/lib/subscription";
import { ordersRatelimit, getClientIp } from "@/lib/rate-limit";

async function getAuthenticatedUser(req: Request) {
  const authorization = req.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

type SanitizedOption = {
  fieldName: string;
  value: string;
};

function sanitizeSelectedOptions(raw: unknown): SanitizedOption[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter(
      (opt): opt is { fieldName: string; value: string } =>
        Boolean(opt) &&
        typeof opt === "object" &&
        typeof (opt as Record<string, unknown>).fieldName === "string" &&
        typeof (opt as Record<string, unknown>).value === "string" &&
        (opt as Record<string, string>).value.trim().length > 0
    )
    .slice(0, 20)
    .map((opt) => ({
      fieldName: opt.fieldName.trim().slice(0, 40),
      value: opt.value.trim().slice(0, 80),
    }));
}

// POST: registrar un pedido desde la tienda pública y reservar/descontar stock al instante
export async function POST(req: Request) {
  try {
    if (ordersRatelimit) {
      const ip = getClientIp(req);
      const { success } = await ordersRatelimit.limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: "Demasiados pedidos seguidos. Esperá un minuto e intentá de nuevo." },
          { status: 429 }
        );
      }
    }

    const body = await req.json();
    const { storeSlug, customerName, paymentMethod, items } = body;

    if (
      typeof storeSlug !== "string" ||
      !storeSlug.trim() ||
      typeof customerName !== "string" ||
      !customerName.trim() ||
      typeof paymentMethod !== "string" ||
      !paymentMethod.trim() ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 100
    ) {
      return NextResponse.json(
        { error: "Datos del pedido inválidos" },
        { status: 400 }
      );
    }

    const ALLOWED_PAYMENT_METHODS = ["Efectivo", "Transferencia bancaria"];

    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod.trim())) {
      return NextResponse.json(
        { error: "Método de pago no válido" },
        { status: 400 }
      );
    }

    const sanitizedCustomerName = customerName.trim().slice(0, 80);

    if (sanitizedCustomerName.length === 0) {
      return NextResponse.json(
        { error: "El nombre del cliente es demasiado corto" },
        { status: 400 }
      );
    }

    const store = await prisma.store.findUnique({
      where: { slug: storeSlug.trim() },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No se encontró la tienda" },
        { status: 404 }
      );
    }

    const subscription = getSubscriptionInfo(store);

    if (!subscription.canReceiveOrders) {
      return NextResponse.json(
        { error: "Esta tienda no está habilitada para recibir pedidos" },
        { status: 403 }
      );
    }

    const quantities = new Map<string, number>();

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          { error: "Producto o cantidad inválida" },
          { status: 400 }
        );
      }

      if (item.quantity > 999) {
        return NextResponse.json(
          { error: "La cantidad máxima por producto es 999" },
          { status: 400 }
        );
      }

      const currentQty = quantities.get(item.productId) || 0;
      const newQty = currentQty + item.quantity;

      if (newQty > 999) {
        return NextResponse.json(
          { error: "La cantidad total por producto no puede superar 999 unidades" },
          { status: 400 }
        );
      }

      quantities.set(item.productId, newQty);
    }

    const { order, productsMap } = await prisma.$transaction(
      async (tx) => {
        const productIds = Array.from(quantities.keys());

        const products = await tx.product.findMany({
          where: {
            id: { in: productIds },
            storeId: store.id,
          },
        });

        if (products.length !== productIds.length) {
          throw new Error("PRODUCT_NOT_FOUND");
        }

        let total = 0;
        const orderItems = [];

        for (const product of products) {
          const quantity = quantities.get(product.id)!;

          // Reserva atómica: descuenta el stock inmediatamente al registrar el pedido
          const stockReserved = await tx.product.updateMany({
            where: {
              id: product.id,
              storeId: store.id,
              stock: { gte: quantity },
            },
            data: {
              stock: { decrement: quantity },
            },
          });

          if (stockReserved.count !== 1) {
            throw new Error("INSUFFICIENT_STOCK");
          }

          const subtotal = product.price * quantity;
          total += subtotal;

          orderItems.push({
            productId: product.id,
            productName: product.name,
            unitPrice: product.price,
            quantity,
            subtotal,
          });
        }

        const createdOrder = await tx.order.create({
          data: {
            customerName: sanitizedCustomerName,
            paymentMethod: paymentMethod.trim(),
            total,
            storeId: store.id,
            items: {
              create: orderItems,
            },
          },
          include: {
            items: true,
          },
        });

        return {
          order: createdOrder,
          productsMap: new Map(products.map((p) => [p.id, p])),
        };
      },
      {
        isolationLevel: "Serializable",
      }
    );

    const formatGs = (amount: number) =>
      `Gs. ${Number(amount || 0).toLocaleString("es-PY")}`;

    let message = `PEDIDO - ${store.name}\n\n`;
    message += `DATOS DEL CLIENTE\n`;
    message += `Nombre: ${sanitizedCustomerName}\n`;
    message += `Método de pago: ${paymentMethod.trim()}\n\n`;
    message += `DETALLE DEL PEDIDO\n\n`;

    for (const reqItem of items) {
      const product = productsMap.get(reqItem.productId);
      if (!product) continue;

      message += `${reqItem.quantity} x ${product.name}\n`;

      const options = sanitizeSelectedOptions(reqItem.selectedOptions);
      for (const opt of options) {
        message += `   ${opt.fieldName}: ${opt.value}\n`;
      }

      const subtotal = product.price * reqItem.quantity;
      message += `Subtotal: ${formatGs(subtotal)}\n\n`;
    }

    message += `TOTAL DEL PEDIDO: ${formatGs(order.total)}\n\n`;
    message += `Número de pedido: ${order.id}\n\n`;
    message += `Quedo atento a la confirmación del pedido. Muchas gracias.`;

    const whatsappPhone = store.whatsapp.replace(/\D/g, "");

    return NextResponse.json(
      {
        ...order,
        whatsappPhone,
        whatsappMessage: message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al registrar pedido:", error);

    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Uno o más productos no existen en esta tienda" },
          { status: 404 }
        );
      }

      if (error.message === "INSUFFICIENT_STOCK") {
        return NextResponse.json(
          { error: "Uno de los productos ya no tiene stock disponible" },
          { status: 409 }
        );
      }

      if ("code" in error && error.code === "P2034") {
        return NextResponse.json(
          { error: "Otro cliente acaba de reservar este producto. Actualizá el catálogo." },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: "No se pudo registrar el pedido" },
      { status: 500 }
    );
  }
}

// GET: obtener los pedidos de la tienda del usuario autenticado
export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const store = await prisma.store.findFirst({
      where: { userId: user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No se encontró tu tienda" },
        { status: 404 }
      );
    }

    const subscription = getSubscriptionInfo(store);

    if (!subscription.canManage) {
      return NextResponse.json(
        {
          error:
            "Tu suscripción no permite administrar pedidos. Renovala para continuar.",
        },
        { status: 403 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { storeId: store.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error al obtener pedidos:", error);

    return NextResponse.json(
      { error: "No se pudieron cargar los pedidos" },
      { status: 500 }
    );
  }
}

// PATCH: confirmar venta (el stock ya está reservado) o cancelar (devuelve stock)
export async function PATCH(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId, action } = body;

    if (
      typeof orderId !== "string" ||
      !["confirm", "cancel"].includes(action)
    ) {
      return NextResponse.json(
        { error: "Datos de operación inválidos" },
        { status: 400 }
      );
    }

    const store = await prisma.store.findFirst({
      where: { userId: user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No se encontró tu tienda" },
        { status: 404 }
      );
    }

    const subscription = getSubscriptionInfo(store);

    if (!subscription.canManage) {
      return NextResponse.json(
        {
          error:
            "Tu suscripción no permite administrar pedidos. Renovala para continuar.",
        },
        { status: 403 }
      );
    }

    const updatedOrder = await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findFirst({
          where: {
            id: orderId,
            storeId: store.id,
          },
          include: { items: true },
        });

        if (!order) {
          throw new Error("ORDER_NOT_FOUND");
        }

        if (action === "confirm") {
          if (order.status !== "PENDING") {
            throw new Error("ORDER_NOT_PENDING");
          }

          // El stock ya fue descontado al crear el pedido en reserva; solo consolidamos la venta
          const result = await tx.order.updateMany({
            where: {
              id: order.id,
              storeId: store.id,
              status: "PENDING",
            },
            data: {
              status: "SOLD",
              soldAt: new Date(),
            },
          });

          if (result.count !== 1) {
            throw new Error("ORDER_ALREADY_CHANGED");
          }
        } else {
          if (order.status === "CANCELLED") {
            throw new Error("ORDER_ALREADY_CANCELLED");
          }

          const result = await tx.order.updateMany({
            where: {
              id: order.id,
              storeId: store.id,
              status: order.status,
            },
            data: {
              status: "CANCELLED",
              cancelledAt: new Date(),
            },
          });

          if (result.count !== 1) {
            throw new Error("ORDER_ALREADY_CHANGED");
          }

          // Tanto si estaba PENDING (en reserva) como SOLD, devolvemos las unidades al inventario
          for (const item of order.items) {
            if (item.productId) {
              await tx.product.updateMany({
                where: {
                  id: item.productId,
                  storeId: store.id,
                },
                data: {
                  stock: { increment: item.quantity },
                },
              });
            }
          }
        }

        return await tx.order.findUnique({
          where: { id: order.id },
          include: { items: true },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Error al actualizar pedido:", error);

    if (error instanceof Error) {
      const messages: Record<string, { message: string; status: number }> = {
        ORDER_NOT_FOUND: { message: "Pedido no encontrado", status: 404 },
        ORDER_NOT_PENDING: {
          message: "Este pedido ya no está pendiente",
          status: 409,
        },
        ORDER_ALREADY_CHANGED: {
          message: "El pedido fue modificado. Actualizá la página.",
          status: 409,
        },
        ORDER_ALREADY_CANCELLED: {
          message: "Este pedido ya está cancelado",
          status: 409,
        },
      };

      const knownError = messages[error.message];

      if (knownError) {
        return NextResponse.json(
          { error: knownError.message },
          { status: knownError.status }
        );
      }

      if ("code" in error && error.code === "P2034") {
        return NextResponse.json(
          {
            error:
              "Hubo una operación simultánea. Actualizá los pedidos e intentá nuevamente.",
          },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: "No se pudo actualizar el pedido" },
      { status: 500 }
    );
  }
}