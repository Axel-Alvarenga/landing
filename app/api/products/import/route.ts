import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";
import { getSubscriptionInfo } from "@/lib/subscription";

const MAX_IMPORT_ROWS = 500;

type NormalizedImportRow = {
  name: string;
  price: number;
  stock: number;
  category: string;
  customFields: Record<string, unknown> | null;
};

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await supabaseAuth.auth.getUser(token);
    if (error || !data.user) {
      return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
    }

    const body = await req.json();
    const { storeId, products } = body;

    if (!storeId || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: "Datos inválidos o lista vacía" },
        { status: 400 }
      );
    }

    if (products.length > MAX_IMPORT_ROWS) {
      return NextResponse.json(
        { error: `El máximo permitido por importación es de ${MAX_IMPORT_ROWS} productos.` },
        { status: 400 }
      );
    }

    // Validar estructura de cada fila antes de abrir transacción
    const normalizedRows: NormalizedImportRow[] = [];

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const rowNum = i + 1;

      if (!p || typeof p.name !== "string" || !p.name.trim()) {
        return NextResponse.json(
          { error: `Fila ${rowNum}: el nombre del producto es obligatorio.` },
          { status: 400 }
        );
      }

      const price = Number(p.price);
      const stock = p.stock === undefined || p.stock === "" ? 0 : Number(p.stock);

      if (!Number.isInteger(price) || price < 0) {
        return NextResponse.json(
          { error: `Fila ${rowNum} ("${p.name}"): el precio debe ser un entero mayor o igual a 0.` },
          { status: 400 }
        );
      }

      if (!Number.isInteger(stock) || stock < 0) {
        return NextResponse.json(
          { error: `Fila ${rowNum} ("${p.name}"): el stock debe ser un número entero mayor o igual a 0.` },
          { status: 400 }
        );
      }

      normalizedRows.push({
        name: p.name.trim().slice(0, 120),
        price,
        stock,
        category:
          typeof p.category === "string" && p.category.trim()
            ? p.category.trim().slice(0, 60)
            : "General",
        customFields:
          p.customFields && typeof p.customFields === "object"
            ? (p.customFields as Record<string, unknown>)
            : null,
      });
    }

    const store = await prisma.store.findFirst({
      where: { id: storeId, userId: data.user.id },
      include: { customFields: true },
    });

    if (!store) {
      return NextResponse.json({ error: "No tenés permiso" }, { status: 403 });
    }

    const subscription = getSubscriptionInfo(store);
    if (!subscription.canManage) {
      return NextResponse.json(
        { error: "Tu suscripción no permite modificar productos" },
        { status: 403 }
      );
    }

    const fieldsByName = new Map(
      store.customFields.map((f) => [f.name.toLowerCase(), f])
    );

    const result = await prisma.$transaction(
      async (tx) => {
        const allCustomValues: {
          productId: string;
          fieldId: string;
          value: string;
        }[] = [];

        for (const row of normalizedRows) {
          const newProduct = await tx.product.create({
            data: {
              storeId: store.id,
              name: row.name,
              price: row.price,
              stock: row.stock,
              category: row.category,
            },
          });

          if (row.customFields) {
            for (const [key, rawValue] of Object.entries(row.customFields)) {
              const strValue = String(rawValue ?? "").trim();
              if (!strValue) continue;

              const field = fieldsByName.get(key.toLowerCase());
              if (field) {
                allCustomValues.push({
                  productId: newProduct.id,
                  fieldId: field.id,
                  value: strValue.slice(0, 200),
                });
              }
            }
          }
        }

        if (allCustomValues.length > 0) {
          await tx.productCustomFieldValue.createMany({
            data: allCustomValues,
          });
        }

        return { count: normalizedRows.length };
      },
      { timeout: 20000 }
    );

    return NextResponse.json({ success: true, count: result.count });
  } catch (error) {
    console.error("Error al importar CSV:", error);
    return NextResponse.json(
      { error: "Error interno al importar" },
      { status: 500 }
    );
  }
}