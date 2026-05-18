// src/app/dashboard/layout.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const isAdmin = session.user.role === "ADMIN";

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#08111e" }}>
      {/* SIDEBAR */}
      <aside className="w-60 hidden md:flex flex-col border-r" style={{ background: "#0a1628", borderColor: "#1e3050" }}>
        {/* Logo */}
        <div className="p-5 border-b" style={{ borderColor: "#1e3050" }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded flex items-center justify-center text-lg" style={{ background: "#f59e0b22" }}>
              ⛅
            </div>
            <div>
              <p className="font-display font-bold text-sm tracking-widest uppercase" style={{ color: "#f59e0b" }}>
                E.M.
              </p>
              <p className="text-xs" style={{ color: "#4a6080" }}>Estação Meteorológica</p>
            </div>
          </div>
          <div className="rounded px-2 py-1 text-xs" style={{ background: "#142035", color: "#4a6080" }}>
            <span style={{ color: "#e2e8f0" }}>{session.user.email}</span>
            <br />
            <span className="uppercase tracking-wider text-xs" style={{ color: "#f59e0b" }}>
              {session.user.role}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          <p className="px-3 py-1 text-xs tracking-widest uppercase" style={{ color: "#4a6080" }}>
            Monitoramento
          </p>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:bg-white/5"
            style={{ color: "#94a3b8" }}
          >
            <span>📊</span> Dashboard
          </Link>

          <p className="px-3 py-1 text-xs tracking-widest uppercase mt-3" style={{ color: "#4a6080" }}>
            Gestão
          </p>
          {isAdmin && (
            <>
              <Link
                href="/dashboard/users"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:bg-white/5"
                style={{ color: "#94a3b8" }}
              >
                <span>👥</span> Usuários
              </Link>
            </>
          )}
        </nav>

        {/* Docs */}
        <div className="p-3 border-t" style={{ borderColor: "#1e3050" }}>
          <Link
            href="/dashboard/docs"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:bg-white/5"
            style={{ color: "#94a3b8" }}
          >
            <span>📄</span> Documentação
          </Link>
        </div>

        {/* Logout */}
        <div className="p-3 border-t" style={{ borderColor: "#1e3050" }}>
          <a
            href="/api/auth/signout"
            className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{ background: "#ef444415", color: "#ef4444", border: "1px solid #ef444430" }}
          >
            ← Sair do Sistema
          </a>
        </div>
      </aside>

      {/* CONTEÚDO */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Mobile header */}
        <header
          className="md:hidden flex justify-between items-center p-4 border-b"
          style={{ background: "#0a1628", borderColor: "#1e3050" }}
        >
          <span className="font-display font-bold tracking-widest" style={{ color: "#f59e0b" }}>
            ⛅ E.M.
          </span>
          <a
            href="/api/auth/signout"
            className="text-xs px-3 py-1 rounded"
            style={{ background: "#ef444415", color: "#ef4444" }}
          >
            Sair
          </a>
        </header>

        <div className="flex-1 w-full">{children}</div>
      </main>
    </div>
  );
}
