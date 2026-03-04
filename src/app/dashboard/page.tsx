
"use client";

import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, CalendarDays, ArrowRight, Phone, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase"; // Importar la configuración de Firebase
import { collection, getDocs } from "firebase/firestore"; // Importar funciones de Firestore

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(query);
  const [careers, setCareers] = useState<any[]>([]); // Estado para las carreras de Firestore
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        const careersCollection = collection(db, 'careers');
        const careerSnapshot = await getDocs(careersCollection);
        const careersList = careerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCareers(careersList);
      } catch (error) {
        console.error("Error fetching careers: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCareers();
  }, []);

  // Sincronizar el estado local con la URL cuando esta cambie (ej. al pulsar Catálogo en la Navbar)
  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    const params = new URLSearchParams(searchParams.toString());
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    // Usamos replace para no llenar el historial de navegación con cada tecla pulsada
    router.replace(`/dashboard?${params.toString()}`);
  };

  const clearSearch = () => {
    setSearchTerm("");
    router.push("/dashboard");
  };

  const filteredCareers = careers.filter(career => 
    career.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-primary font-bold animate-pulse">Cargando carreras...</p>
        </div>
      </div>
    );
  }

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
          
          <div className="relative max-w-md group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-accent transition-colors" />
            <Input 
              placeholder="Buscar carrera..." 
              className="pl-10 pr-10 h-12 rounded-xl border-2 focus-visible:ring-accent" 
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-secondary rounded-full text-muted-foreground hover:text-primary transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="mt-4 text-sm text-muted-foreground animate-in fade-in slide-in-from-left-2">
              Mostrando resultados para: <span className="font-bold text-primary">"{searchTerm}"</span>
            </p>
          )}
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCareers.map((career) => {
            const specificImg = PlaceHolderImages.find(img => img.id === career.imageKey);
            
            return (
              <Card key={career.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all flex flex-col hover:-translate-y-1 duration-300">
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
                    <span className="bg-primary/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm shadow-lg">
                      PNF Disponible
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl text-primary group-hover:text-accent transition-colors">{career.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {career.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <CalendarDays className="h-4 w-4 text-accent" />
                    <span className="font-medium">Inscripciones: {career.enrollmentDates}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Link href={`/careers/${career.id}`} className="w-full">
                    <Button className="w-full bg-primary hover:bg-primary/90 flex items-center justify-between group/btn px-6 py-6 rounded-xl text-lg font-bold">
                      Ver detalles
                      <ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-2" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {filteredCareers.length === 0 && !loading && (
          <div className="text-center py-20 animate-in zoom-in-95 duration-500">
            <div className="bg-secondary/30 inline-block p-6 rounded-full mb-4">
              <Search className="h-12 w-12 text-muted-foreground opacity-20" />
            </div>
            <p className="text-xl font-bold text-primary mb-2">No se encontraron carreras</p>
            <p className="text-muted-foreground mb-8">Intenta con otros términos o limpia la búsqueda.</p>
            <Button onClick={clearSearch} variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white rounded-xl px-8 h-12 font-bold">
              Ver todas las carreras
            </Button>
          </div>
        )}
      </main>

      <footer className="border-t py-12 bg-card mt-12">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 p-6 rounded-3xl bg-secondary/20 border border-accent/10">
            <div className="flex items-center gap-3">
              <Phone className="h-6 w-6 text-accent" />
              <span className="text-lg text-primary font-medium">Control de Estudios: <strong className="font-black">0412-312-9614</strong></span>
            </div>
          </div>
          <p className="mt-8 text-sm text-muted-foreground/60">
            &copy; {new Date().getFullYear()} Universidad Politécnica Territorial José Antonio Anzoátegui.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-primary font-bold animate-pulse">Cargando catálogo...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
