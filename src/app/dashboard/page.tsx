
"use client";

import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { careers } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, CalendarDays, ArrowRight, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCareers = careers.filter(career => 
    career.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <header className="mb-12">
          <h1 className="text-3xl font-bold text-primary mb-4">Catálogo de Carreras</h1>
          <p className="text-muted-foreground max-w-2xl mb-8">
            Explora nuestra oferta académica y selecciona el programa que impulsará tu carrera profesional. 
            Haz clic en "Ver detalles" para conocer más e iniciar tu preinscripción.
          </p>
          
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Buscar carrera..." 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCareers.map((career) => {
            const careerImg = PlaceHolderImages.find(img => img.id === "career-detail"); // Use a general placeholder if specific not found
            // Use specific ID logic if possible, otherwise fallback
            const specificImg = PlaceHolderImages.find(img => img.id === career.imageKey);
            
            return (
              <Card key={career.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all flex flex-col">
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={specificImg?.imageUrl || "https://picsum.photos/seed/career/400/300"}
                    alt={career.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    data-ai-hint={career.name}
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-primary/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
                      PNF Disponible
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl text-primary">{career.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {career.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <CalendarDays className="h-4 w-4 text-accent" />
                    <span>Inscripciones: {career.enrollmentDates}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Link href={`/careers/${career.id}`} className="w-full">
                    <Button className="w-full bg-primary flex items-center gap-2">
                      Ver detalles
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {filteredCareers.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">No se encontraron carreras con ese nombre.</p>
          </div>
        )}
      </main>

      <footer className="border-t py-8 bg-card mt-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4 text-accent" />
            <span>¿Necesitas ayuda con el proceso? Contacta a Control de Estudios: <strong>(0283) 241.11.22</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
