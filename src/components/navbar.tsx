"use client";

import Link from "next/link";
import Image from "next/image";
import { LogOut, User, LayoutDashboard, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isAuthPage = ["/", "/login", "/register"].includes(pathname);
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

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
            PRE-<span className="text-accent">UPJAA</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {!isAdmin ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" className="hidden sm:flex items-center gap-2 font-bold text-lg">
                  <LayoutDashboard className="h-5 w-5" />
                  Catálogo
                </Button>
              </Link>
              <Link href="/admin/dashboard">
                <Button variant="outline" className="hidden sm:flex items-center gap-2 font-bold text-lg">
                  <Settings className="h-5 w-5" />
                  Admin
                </Button>
              </Link>
            </>
          ) : (
            <Link href="/dashboard">
              <Button variant="ghost" className="hidden sm:flex items-center gap-2 font-bold text-lg">
                <User className="h-5 w-5" />
                Vista Estudiante
              </Button>
            </Link>
          )}

          <Link href="/">
            <Button variant="ghost" size="icon" className="text-destructive h-12 w-12">
              <LogOut className="h-6 w-6" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
