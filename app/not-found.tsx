import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-neutral-950 text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Página no encontrada
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-400">
        El enlace que seguiste no existe o la tienda cambió de dirección.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-emerald-400 transition"
      >
        Volver al inicio
      </Link>
    </main>
  );
}