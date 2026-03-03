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
    <nav className="border-b bg-card sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="relative w-12 h-12">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-headline font-black text-3xl tracking-tighter text-primary">
            PRE-<span className="text-accent">UPJAA</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {!isAdmin ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2 font-bold">
                  <LayoutDashboard className="h-4 w-4" />
                  Catálogo
                </Button>
              </Link>
              <Link href="/admin/dashboard">
                <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 font-bold">
                  <Settings className="h-4 w-4" />
                  Admin
                </Button>
              </Link>
            </>
          ) : (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2 font-bold">
                <User className="h-4 w-4" />
                Vista Estudiante
              </Button>
            </Link>
          )}

          <Link href="/">
            <Button variant="ghost" size="icon" className="text-destructive">
              <LogOut className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
