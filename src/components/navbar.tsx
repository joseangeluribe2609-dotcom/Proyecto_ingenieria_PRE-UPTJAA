"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, LayoutDashboard, Settings, RefreshCw, Home, Users, MapPin, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth, useUser, useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [isAdminUser, setIsAdminUser] = useState(false);
  
  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole } = useDoc(adminDocRef);

  const isAdminPath = pathname.startsWith("/admin");
  const isAuthPage = ["/", "/login", "/register"].includes(pathname);
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  useEffect(() => {
    // Solo permitir acceso admin si el rol existe y NO está inhabilitado
    if (adminRole && !adminRole.isDisabled) {
      setIsAdminUser(true);
    } else {
      setIsAdminUser(false);
    }
  }, [adminRole]);

  const handleLogout = () => {
    if (!auth) return;
    
    signOut(auth)
      .then(() => {
        window.location.href = "/";
      })
      .catch((error) => {
        console.error("Logout error:", error);
        window.location.href = "/";
      });
  };

  const handleRefresh = () => {
    toast({
      title: "Sincronizando Sistema...",
      description: "Restableciendo conexión con los servidores de la UPTJAA.",
    });
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  if (isAuthPage) return null;

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl border bg-white/90 backdrop-blur-xl shadow-2xl h-16 rounded-full transition-all">
      <div className="container mx-auto px-4 h-full flex items-center justify-between gap-4 overflow-hidden">
        <Link href="/dashboard" className="flex items-center gap-2 md:gap-3 shrink-0 group">
          <div className="relative w-8 h-8 md:w-10 md:h-10">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo" 
              fill 
              priority
              sizes="40px"
              className="object-contain" 
            />
          </div>
          <span className="font-headline font-black text-lg md:text-xl tracking-tighter text-primary whitespace-nowrap uppercase hidden sm:inline">
            UPTJAA
          </span>
        </Link>

        {/* Enlaces de Navegación Institucional */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8 px-6 border-x border-gray-100 mx-2">
          <Link href="/#inicio" className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-2">
            <Home className="h-3 w-3" /> Inicio
          </Link>
          <Link href="/#nuestra-institucion" className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-2">
            <Users className="h-3 w-3" /> Nuestra Institución
          </Link>
          <Link href="/#ubicanos-aqui" className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-2">
            <MapPin className="h-3 w-3" /> Ubícanos Aquí
          </Link>
          <Link href="/#redes-sociales" className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-2">
            <Share2 className="h-3 w-3" /> Redes Sociales
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 md:gap-3 whitespace-nowrap">
            {!isAdminPath ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" className="flex items-center gap-2 font-black text-[10px] md:text-xs rounded-full h-9 px-3">
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:inline">Catálogo</span>
                  </Button>
                </Link>
                {isAdminUser && (
                  <Link href="/admin/dashboard">
                    <Button variant="outline" className="flex items-center gap-2 font-black text-[10px] md:text-xs border-accent text-accent rounded-full h-9 px-3">
                      <Settings className="h-4 w-4" />
                      <span>Admin</span>
                    </Button>
                  </Link>
                )}
              </>
            ) : null}

            <Button variant="ghost" size="icon" onClick={handleRefresh} className="text-accent h-9 w-9 rounded-full shrink-0" title="Reiniciar Sistema">
              <RefreshCw className="h-4 w-4" />
            </Button>

            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-destructive h-9 w-9 md:h-10 md:w-10 rounded-full shrink-0" title="Cerrar Sesión">
              <LogOut className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
