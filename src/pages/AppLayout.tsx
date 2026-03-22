import { useEffect } from "react";
import { Head } from "@/components/Head";
import { seedIfNeeded } from "@/data/localdb";
import { Route, Routes, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Inicio from "@/pages/Inicio";
import Pisos from "@/pages/Pisos";
import BalanceAnual from "@/pages/BalanceAnual";
import Facturas from "@/pages/Facturas";
import Anuncios from "@/pages/Anuncios";
import Hipotecas from "@/pages/Hipotecas";
import Contratos from "@/pages/Contratos";
import NotFound from "@/pages/NotFound";
import Auth from "@/pages/Auth";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { formatDateGl } from "@/lib/format";
function ProtectedAppContent() {
  const {
    signOut
  } = useAuth();
  const navigate = useNavigate();
  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };
  useEffect(() => {
    seedIfNeeded();
  }, []);
  return <SidebarProvider>
      <div className="min-h-screen w-full flex bg-background">
        <Head title="Suin · Contabilidade e Alugueres" description="Xestión local-first de alugueres, gastos, facturas e anuncios." />
        
        {/* Left sidebar */}
        <AppSidebar />

        {/* Main content area */}
        <div className="flex-1 flex flex-col pb-16 lg:pb-0">
          {/* Blue header */}
          <header className="text-primary-foreground px-6 bg-slate-300 my-0 py-0">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Benvido/a,</h1>
                <p className="text-primary-foreground/80 text-sm">{formatDateGl(new Date())}</p>
              </div>
              <div className="flex items-center gap-3">
                
                <SidebarTrigger className="lg:hidden text-primary-foreground hover:bg-primary-foreground/10" />
                <img src="/lovable-uploads/2a79a648-09ef-408c-9aa0-355badce672d.png" alt="SUIN" className="h-24 w-auto" />
              </div>
            </div>
          </header>

          {/* Main content */}
          <main className="flex-1 p-6 bg-background overflow-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/inicio" replace />} />
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/pisos" element={<Pisos />} />
              <Route path="/balance-anual" element={<BalanceAnual />} />
              <Route path="/facturas" element={<Facturas />} />
              <Route path="/anuncios" element={<Anuncios />} />
              <Route path="/hipotecas" element={<Hipotecas />} />
              <Route path="/contratos" element={<Contratos />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>;
}
export default function AppLayout() {
  return <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/*" element={<ProtectedRoute>
          <ProtectedAppContent />
        </ProtectedRoute>} />
    </Routes>;
}