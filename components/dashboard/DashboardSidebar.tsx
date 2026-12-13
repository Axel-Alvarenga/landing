"use client";

import Link from "next/link";
import type { DashboardTab } from "@/hooks/dashboard/useDashboard";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  pendingOrdersCount?: number;
}

const TABS: { id: DashboardTab; label: string; icon: string }[] = [
  { id: "resumen", label: "Resumen", icon: "📊" },
  { id: "productos", label: "Productos", icon: "📦" },
  { id: "pedidos", label: "Pedidos", icon: "🛒" },
  { id: "ajustes", label: "Ajustes", icon: "⚙️" },
];

export function DashboardSidebar({
  activeTab,
  onChangeTab,
  pendingOrdersCount = 0,
}: DashboardSidebarProps) {
  return (
    <aside className="hidden md:flex md:w-64 md:h-screen md:sticky md:top-0 shrink-0 bg-[#15181e] border-r border-slate-800 flex-col">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-2xl font-bold text-white tracking-tighter">ARAE</h2>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {TABS.map((tab) => {
          const isProductsGroupActive =
            tab.id === "productos" &&
            (activeTab === "productos" || activeTab === "campos");
          const isActive = activeTab === tab.id || isProductsGroupActive;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium transition ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "hover:bg-[#1a1e26] text-slate-400"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>{tab.icon}</span> {tab.label}
              </div>

              {tab.id === "pedidos" && pendingOrdersCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 shrink-0">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 bg-[#0f1115] border border-slate-700 text-slate-300 py-2.5 rounded-lg text-sm hover:bg-slate-800 transition"
        >
          ← Salir al inicio
        </Link>
      </div>
    </aside>
  );
}