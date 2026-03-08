"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, LayoutDashboard, Settings, RefreshCw } from "lucide-react";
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
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl border bg-white/90 backdrop-blur-xl shadow-2xl h-20 rounded-full transition-all">
      <div className="container mx-auto px-6 h-full flex items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2 md:gap-4 shrink-0 group">
          <div className="relative w-10 h-10 md:w-12 md:h-12">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-headline font-black text-xl md:text-2xl tracking-tighter text-primary whitespace-nowrap uppercase">
            PREINSCRIPCIONES-<span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">UPTJAA</span>
          </span>
        </Link>

        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex items-center gap-2 md:gap-4">
            {!isAdminPath ? (
              <>
                <Link href="/dashboard" className="hidden sm:block">
                  <Button variant="ghost" className="flex items-center gap-3 font-black text-base md:text-lg rounded-full h-12">
                    <LayoutDashboard className="h-5 w-5" />
                    Catálogo
                  </Button>
                </Link>
                {isAdminUser && (
                  <Link href="/admin/dashboard" className="hidden sm:block">
                    <Button variant="outline" className="flex items-center gap-3 font-black text-base md:text-lg border-accent text-accent rounded-full h-12">
                      <Settings className="h-5 w-5" />
                      Admin
                    </Button>
                  </Link>
                )}
              </>
            ) : null}

            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleRefresh} 
              className="text-accent h-11 w-11 rounded-full"
              title="Reiniciar Sistema"
            >
              <RefreshCw className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-destructive h-11 w-11 md:h-12 md:w-12 rounded-full" title="Cerrar Sesión">
              <LogOut className="h-5 w-5 md:h-6 md:w-6" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
