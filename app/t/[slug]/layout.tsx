
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const store = await prisma.store.findUnique({
    where: { slug },
    select: {
      name: true,
      category: true,
      logoUrl: true,
    },
  });

  if (!store) {
    return {
      title: "Tienda no encontrada | ARAE",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = store.name;
  const description = store.category
    ? `Descubrí los productos de ${store.name}. Encontrá productos de ${store.category} y realizá tu pedido online.`
    : `Descubrí los productos de ${store.name} y realizá tu pedido online.`;

  const images = store.logoUrl
    ? [
        {
          url: store.logoUrl,
          alt: `Logo de ${store.name}`,
        },
      ]
    : undefined;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "es_PY",
      siteName: store.name,
      title,
      description,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: store.logoUrl ? [store.logoUrl] : undefined,
    },
  };
}

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
