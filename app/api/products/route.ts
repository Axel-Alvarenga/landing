import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { getSubscriptionInfo } from "@/lib/subscription";

function isValidHttpsUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateCustomFieldValue(
  type: string,
  value: string,
  options: string[]
) {
  switch (type) {
    case "TEXT":
      return value.length <= 300;
    case "NUMBER":
      return value.trim() !== "" && Number.isFinite(Number(value));
    case "SELECT": {
      const values = value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      return values.length > 0 && values.every((v) => options.includes(v));
    }
    case "DATE":
      return value.trim() !== "" && !Number.isNaN(Date.parse(value));
    case "CHECKBOX":
      return value === "true" || value === "false";
    default:
      return false;
  }
}

export async function POST(req: Request) {
  try {
    // 1. Verificar sesión
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // 2. Obtener datos
    const body = await req.json();
    const {
      storeId,
      name,
      price,
      stock,
      imageUrl,
      category,
      customFieldValues,
    } = body;

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (
      !storeId ||
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isInteger(numericPrice) ||
      !Number.isInteger(numericStock) ||
      numericPrice < 0 ||
      numericStock < 0
    ) {
      return NextResponse.json(
        { error: "Datos del producto inválidos (precio y stock deben ser enteros positivos)." },
        { status: 400 }
      );
    }

    let sanitizedImageUrl: string | null = null;
    if (typeof imageUrl === "string" && imageUrl.trim()) {
      const trimmedUrl = imageUrl.trim();
      if (!isValidHttpsUrl(trimmedUrl)) {
        return NextResponse.json(
          { error: "La URL de la imagen debe comenzar con https://." },
          { status: 400 }
        );
      }
      sanitizedImageUrl = trimmedUrl;
    }

    // 3. Verificar tienda + traer custom fields
    const store = await prisma.store.findFirst({
      where: {
        id: storeId,
        userId: user.id,
      },
      include: {
        customFields: true,
      },
    });

    if (!store) {
      return NextResponse.json(
        { error: "No tenés permiso para esta tienda" },
        { status: 403 }
      );
    }

    // 4. Verificar suscripción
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

    // 5. Validar estructura de campos personalizados
    const values = customFieldValues ?? [];

    if (!Array.isArray(values)) {
      return NextResponse.json(
        { error: "Los campos personalizados no son válidos" },
        { status: 400 }
      );
    }

    const receivedFieldIds = values.map((item: unknown) =>
      item && typeof item === "object"
        ? (item as Record<string, unknown>).fieldId
        : null
    );

    if (
      receivedFieldIds.some((fieldId) => typeof fieldId !== "string") ||
      new Set(receivedFieldIds).size !== receivedFieldIds.length
    ) {
      return NextResponse.json(
        { error: "Hay campos personalizados duplicados o inválidos" },
        { status: 400 }
      );
    }

    const fields = store.customFields;
    const fieldsMap = new Map(fields.map((field) => [field.id, field]));

    // 6. Validar cada valor recibido
    for (const item of values) {
      if (
        !item ||
        typeof item.fieldId !== "string" ||
        typeof item.value !== "string"
      ) {
        return NextResponse.json(
          { error: "Valor de campo personalizado inválido" },
          { status: 400 }
        );
      }

      const field = fieldsMap.get(item.fieldId);

      if (!field) {
        return NextResponse.json(
          { error: "Uno de los campos no pertenece a esta tienda" },
          { status: 400 }
        );
      }

      const trimmedVal = item.value.trim();

      if (trimmedVal === "" && field.required) {
        return NextResponse.json(
          { error: `El campo "${field.name}" es obligatorio` },
          { status: 400 }
        );
      }

      if (
        field.type === "CHECKBOX" &&
        field.required &&
        trimmedVal !== "true"
      ) {
        return NextResponse.json(
          { error: `Debés marcar el campo "${field.name}"` },
          { status: 400 }
        );
      }

      if (
        trimmedVal !== "" &&
        !validateCustomFieldValue(field.type, trimmedVal, field.options)
      ) {
        return NextResponse.json(
          { error: `El valor del campo "${field.name}" no es válido` },
          { status: 400 }
        );
      }
    }

    // 7. Comprobar que estén presentes los campos obligatorios
    for (const field of fields) {
      if (field.required) {
        const match = values.find(
          (item: { fieldId: string; value: string }) =>
            item.fieldId === field.id
        );
        const isEmpty = !match || match.value.trim() === "";
        const isUncheckedRequired =
          field.type === "CHECKBOX" && match?.value.trim() !== "true";

        if (isEmpty || isUncheckedRequired) {
          return NextResponse.json(
            { error: `El campo "${field.name}" es obligatorio` },
            { status: 400 }
          );
        }
      }
    }

    // 8. Crear producto
    const product = await prisma.product.create({
      data: {
        storeId,
        name: name.trim().slice(0, 120),
        price: numericPrice,
        stock: numericStock,
        imageUrl: sanitizedImageUrl,
        category:
          typeof category === "string" && category.trim()
            ? category.trim().slice(0, 60)
            : "General",
        customFieldValues: {
          create: values
            .filter(
              (item: { fieldId: string; value: string }) =>
                item.value.trim() !== ""
            )
            .map((item: { fieldId: string; value: string }) => ({
              fieldId: item.fieldId,
              value: item.value.trim(),
            })),
        },
      },
      include: {
        customFieldValues: {
          include: {
            field: true,
          },
        },
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error al crear producto:", error);

    return NextResponse.json(
      { error: "Error al crear producto" },
      { status: 500 }
    );
  }
}