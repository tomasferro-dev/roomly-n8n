import Link from "next/link";

export const metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="max-w-sm text-center space-y-4">
        <p className="text-sm font-mono text-blue-400">404</p>
        <h1 className="text-2xl font-bold text-white">No encontramos esta página</h1>
        <p className="text-zinc-400 text-sm">
          Puede que el link esté mal escrito o que la página ya no exista.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
