"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error de aplicación:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-neutral-950 text-white">
      <h1 className="text-2xl font-bold sm:text-3xl">
        Algo salió mal
      </h1>
      <p className="mt-2 max-w-md text-sm text-neutral-400">
        Ocurrió un error inesperado al cargar esta vista. Podés intentar recargarla.
      </p>
      <button
        onClick={() => reset()}
        className="mt-6 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-emerald-400 transition cursor-pointer"
      >
        Reintentar
      </button>
    </main>
  );
}