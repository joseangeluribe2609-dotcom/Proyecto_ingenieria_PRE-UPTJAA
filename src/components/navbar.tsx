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
    <nav className="fixed top-0 left-0 right-0 z-50 w-full border-b bg-white/95 backdrop-blur-xl shadow-xl h-20 md:h-24">
      <div className="container mx-auto px-4 h-full flex items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2 md:gap-4 shrink-0 group">
          <div className="relative w-10 h-10 md:w-14 md:h-14">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-headline font-black text-xl md:text-2xl lg:text-3xl tracking-tighter text-primary whitespace-nowrap uppercase">
            PREINSCRIPCIONES-<span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">UPTJAA</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Button 
            variant="outline" 
            onClick={handleRefresh} 
            className="hidden lg:flex items-center gap-2 font-black border-2 border-accent text-accent hover:bg-accent hover:text-white transition-all h-10 md:h-14 px-4 md:px-8 rounded-xl shadow-lg"
          >
            <RefreshCw className="h-4 w-4 md:h-5 md:w-5 animate-spin-slow" />
            REINICIAR SISTEMA
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRefresh} 
            className="lg:hidden text-accent h-10 w-10"
          >
            <RefreshCw className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-1 md:gap-2">
            {!isAdminPath ? (
              <>
                <Link href="/dashboard" className="hidden sm:block">
                  <Button variant="ghost" className="flex items-center gap-2 font-bold text-sm md:text-lg">
                    <LayoutDashboard className="h-4 w-4 md:h-5 md:w-5" />
                    Catálogo
                  </Button>
                </Link>
                {isAdminUser && (
                  <Link href="/admin/dashboard" className="hidden sm:block">
                    <Button variant="outline" className="flex items-center gap-2 font-bold text-sm md:text-lg border-accent text-accent">
                      <Settings className="h-4 w-4 md:h-5 md:w-5" />
                      Admin
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href="/admin/dashboard" className="hidden md:block">
                  <Button variant="ghost" className={cn("flex items-center gap-2 font-bold text-sm md:text-lg", pathname === "/admin/dashboard" && "text-accent font-black")}>
                    <LayoutDashboard className="h-4 w-4 md:h-5 md:w-5" />
                    Dashboard
                  </Button>
                </Link>
                <Link href="/admin/adminplus" className="hidden lg:block">
                  <Button variant="ghost" className={cn("flex items-center gap-2 font-bold text-sm md:text-lg", pathname === "/admin/adminplus" && "text-accent font-black")}>
                    <Settings2 className="h-4 w-4 md:h-5 md:w-5" />
                    Admin+
                  </Button>
                </Link>
              </>
            )}

            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-destructive h-10 w-10 md:h-12 md:w-12">
              <LogOut className="h-5 w-5 md:h-6 md:w-6" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
