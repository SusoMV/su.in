import { Home, Building, Calculator, FileText, CreditCard, LogOut } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
const items = [{
  title: "Inicio",
  url: "/inicio",
  icon: Home
}, {
  title: "Pisos",
  url: "/pisos",
  icon: Building
}, {
  title: "Balance anual",
  url: "/balance-anual",
  icon: Calculator
}, {
  title: "Facturas",
  url: "/facturas",
  icon: FileText
}, {
  title: "Hipotecas",
  url: "/hipotecas",
  icon: CreditCard
}];
export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const isCollapsed = state === "collapsed";
  const { signOut } = useAuth();
  const isMobile = useIsMobile();
  
  const isActive = (path: string) => currentPath === path;

  // Mobile bottom navigation
  if (isMobile) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0070C0] border-t border-white/20">
        <div className="flex justify-around items-center py-2">
          {items.map(item => (
            <NavLink
              key={item.title}
              to={item.url}
              end
              className={({ isActive }) => 
                `flex flex-col items-center p-2 rounded-lg min-w-0 ${
                  isActive 
                    ? "text-white" 
                    : "text-white/70 hover:text-white"
                }`
              }
            >
              <item.icon className="h-6 w-6" />
            </NavLink>
          ))}
          <button
            onClick={signOut}
            className="flex flex-col items-center p-2 rounded-lg text-white/70 hover:text-white"
          >
            <LogOut className="h-6 w-6" />
          </button>
        </div>
      </div>
    );
  }
  return <Sidebar className={isCollapsed ? "w-16" : "w-64"} collapsible="icon" side="left">
      <SidebarContent className="border-r border-sidebar-border" style={{
      backgroundColor: '#0070C0'
    }}>
        {/* Logo section */}
        <div className="flex justify-center items-center py-4 px-2 border-b border-dashed border-white/60">
          <img src="/lovable-uploads/e6f731a1-702a-4ba3-af72-ffeebfc48cb1.png" alt="Logo de la aplicación" className={`transition-all duration-200 ${isCollapsed ? 'w-8 h-8' : 'w-16 h-16'}`} />
        </div>
        
        <SidebarGroup>
          <SidebarGroupContent className="px-2 py-[29px]">
            <SidebarMenu className="space-y-1">
              {items.map(item => <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="w-full" isActive={isActive(item.url)}>
                    <NavLink to={item.url} end className={isActive(item.url) ? "!bg-white/20 !text-white font-medium rounded-lg" : "text-white/90 hover:bg-white/20 hover:text-white transition-colors rounded-lg"}>
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!isCollapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {/* Logout section */}
        <div className="mt-auto">
          <div className="border-t border-dashed border-white/60 pt-1 px-[36px] mx-0 py-0">
            <Button variant="ghost" onClick={signOut} className="w-full justify-start text-white hover:bg-accent transition-colors rounded-lg py-0 my-[35px] px-[15px]">
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && <span className="ml-3">Cerrar sesión</span>}
            </Button>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>;
}