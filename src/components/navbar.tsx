"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, User, LayoutDashboard, Settings, RefreshCw, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth, useUser, useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
    if (adminRole) {
      setIsAdminUser(true);
    } else {
      setIsAdminUser(false);
    }
  }, [adminRole]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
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
    <nav className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-24 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-4">
          <div className="relative w-16 h-16">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-headline font-black text-4xl tracking-tighter text-primary">
            PREINSCRIPCIONES-<span className="text-accent">UPTJAA</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Botón de Refresco Prominente */}
          <Button 
            variant="outline" 
            onClick={handleRefresh} 
            className="hidden md:flex items-center gap-2 font-black border-2 border-accent text-accent hover:bg-accent hover:text-white transition-all h-12 px-6 rounded-xl shadow-lg"
          >
            <RefreshCw className="h-5 w-5 animate-spin-slow" />
            REINICIAR SISTEMA
          </Button>

          {/* Versión móvil del botón */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRefresh} 
            className="md:hidden text-accent h-12 w-12"
          >
            <RefreshCw className="h-6 w-6" />
          </Button>

          {!isAdminPath ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" className="hidden sm:flex items-center gap-2 font-bold text-lg">
                  <LayoutDashboard className="h-5 w-5" />
                  Catálogo
                </Button>
              </Link>
              {isAdminUser && (
                <Link href="/admin/dashboard">
                  <Button variant="outline" className="hidden sm:flex items-center gap-2 font-bold text-lg border-accent text-accent">
                    <Settings className="h-5 w-5" />
                    Panel Admin
                  </Button>
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/admin/dashboard">
                <Button variant="ghost" className={cn("hidden sm:flex items-center gap-2 font-bold text-lg", pathname === "/admin/dashboard" && "text-accent font-black")}>
                  <LayoutDashboard className="h-5 w-5" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/admin/adminplus">
                <Button variant="ghost" className={cn("hidden sm:flex items-center gap-2 font-bold text-lg", pathname === "/admin/adminplus" && "text-accent font-black")}>
                  <Settings2 className="h-5 w-5" />
                  Admin+
                </Button>
              </Link>
              <Link href="/dashboard?preview=true">
                <Button variant="ghost" className="hidden sm:flex items-center gap-2 font-bold text-lg">
                  <User className="h-5 w-5" />
                  Vista Estudiante
                </Button>
              </Link>
            </>
          )}

          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-destructive h-12 w-12">
            <LogOut className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
