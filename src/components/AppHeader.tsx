import { NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { exportAsJSON, exportAsZIP, importFromJSON, importFromZIP } from "@/data/export";
import { useRef } from "react";
export default function AppHeader() {
  const fileJsonRef = useRef<HTMLInputElement>(null);
  const fileZipRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const baseLinkCls = ({
    isActive
  }: {
    isActive: boolean;
  }) => `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-accent text-primary' : 'hover:bg-secondary'}`;
  return <header className="sticky top-0 z-40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <nav className="flex items-center gap-2">
          <span className="text-lg font-semibold bg-clip-text text-transparent" style={{
          backgroundImage: 'var(--gradient-primary)'
        }}>Pisos</span>
          <NavLink to="/inicio" className={baseLinkCls} end>Inicio</NavLink>
          <NavLink to="/pisos" className={baseLinkCls}>Pisos</NavLink>
          <NavLink to="/balance-anual" className={baseLinkCls}>Balance anual</NavLink>
          <NavLink to="/facturas" className={baseLinkCls}>Facturas</NavLink>
          <NavLink to="/anuncios" className={baseLinkCls}>Anuncios</NavLink>
        </nav>
        
      </div>
    </header>;
}