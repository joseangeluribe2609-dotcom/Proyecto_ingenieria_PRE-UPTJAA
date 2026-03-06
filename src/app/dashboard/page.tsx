
"use client";

import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, CalendarDays, ArrowRight, Phone, X, Loader2, CheckCircle2, Clock, AlertCircle, CalendarRange, MessageSquare, RefreshCw, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useCollection, useFirestore, useMemoFirebase, useDoc, useUser, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc, where } from "firebase/firestore";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";
import { useToast } from "@/hooks/use-toast";

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const queryParam = searchParams.get("q") || "";
  const isPreview = searchParams.get("preview") === "true";
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingAdminRole } = useDoc(adminDocRef);
  
  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const careersRef = useMemoFirebase(() => db ? query(collection(db, "careers"), orderBy("name", "asc")) : null, [db]);
  const { data: careers, isLoading } = useCollection(careersRef);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const myRegistrationsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(collection(db, "preRegistrations"), where("studentId", "==", user.uid));
  }, [db, user]);
  const { data: myRegistrations } = useCollection(myRegistrationsQuery);

  useEffect(() => {
    if (isClient && !isUserLoading && user && !isPreview) {
      if (!loadingAdminRole && adminRole) {
        router.push("/admin/dashboard");
        return;
      }

      if (!loadingStudent && studentProfile) {
        const userCedula = studentProfile?.cedulaNumber?.split('-')[1] || studentProfile?.cedulaNumber;
        const isSuperAdmin = userCedula === "31964109" || ADMIN_CEDULAS.includes(userCedula);
        
        if (isSuperAdmin) {
          router.push("/admin/dashboard");
        }
      }
    }
  }, [isClient, user, isUserLoading, adminRole, loadingAdminRole, studentProfile, loadingStudent, router, isPreview]);

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    const params = new URLSearchParams(searchParams.toString());
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    router.replace(`/dashboard?${params.toString()}`);
  };

  const clearSearch = () => {
    setSearchTerm("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    router.replace(`/dashboard?${params.toString()}`);
  };

  const handleDeleteRegistration = (regId: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "preRegistrations", regId));
    toast({
      title: "Registro Eliminado",
      description: "Tu solicitud de preinscripción ha sido removida del sistema.",
    });
  };

  const filteredCareers = (careers || []).filter(career => 
    career.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formattedDates = globalSettings?.startDate && globalSettings?.endDate 
    ? `Del ${format(new Date(globalSettings.startDate), 'dd')} al ${format(new Date(globalSettings.endDate), 'dd')} de ${format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}, ${format(new Date(globalSettings.endDate), 'yyyy')}`
    : "Fechas por confirmar";

  if (!isClient || isLoading || isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-primary font-bold animate-pulse uppercase">Sincronizando con Firestore Cloud...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {myRegistrations && myRegistrations.length > 0 && (
          <div className="mb-12 animate-in slide-in-from-top-4 duration-1000">
            <h2 className="text-2xl font-black text-primary mb-6 flex items-center gap-3">
              <CheckCircle2 className="h-7 w-7 text-accent" />
              Estado de mi Preinscripción
            </h2>
            <div className="grid gap-6">
              {myRegistrations.map((reg) => (
                <Card key={reg.id} className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white group relative">
                  <div className="grid md:grid-cols-4">
                    <div className={cn(
                      "p-8 flex flex-col items-center justify-center text-white text-center gap-2",
                      reg.status === 'Aprobado' ? 'bg-blue-600' : 
                      reg.status === 'Rechazado' ? 'bg-red-600' : 'bg-gray-500'
                    )}>
                      {reg.status === 'Aprobado' ? <CheckCircle2 className="h-12 w-12 mb-2" /> : 
                       reg.status === 'Rechazado' ? <AlertCircle className="h-12 w-12 mb-2" /> : 
                       <Clock className="h-12 w-12 mb-2" />}
                      <p className="font-black text-xs uppercase tracking-[0.2em]">Estatus Actual</p>
                      <h3 className="text-2xl font-black">{reg.status}</h3>
                    </div>
                    <div className="md:col-span-3 p-8">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-6 relative">
                        <div className="space-y-4 flex-1">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Carrera Seleccionada</p>
                            <h4 className="text-2xl font-black text-primary">{reg.careerName}</h4>
                          </div>
                          
                          {reg.notes && (
                            <div className="bg-orange-50 p-6 rounded-2xl border-2 border-dashed border-orange-200">
                              <div className="flex items-center gap-2 text-orange-700 font-black text-xs uppercase tracking-widest mb-2">
                                <MessageSquare className="h-4 w-4" /> Observaciones del Administrador
                              </div>
                              <p className="text-orange-900 font-medium">{reg.notes}</p>
                            </div>
                          )}
                        </div>

                        <div className="flex items-start gap-4">
                          {reg.appointmentDate && (
                            <div className="bg-blue-50 p-6 rounded-[2rem] border-2 border-blue-100 min-w-[280px]">
                              <div className="flex items-center gap-2 text-blue-700 font-black text-xs uppercase tracking-widest mb-3">
                                <CalendarRange className="h-5 w-5" /> Cita Presencial
                              </div>
                              <p className="text-3xl font-black text-primary tracking-tighter">
                                {format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}
                              </p>
                              <p className="text-sm font-bold text-blue-600/60 mt-1 uppercase tracking-tighter">Acude a la sede con tus documentos</p>
                            </div>
                          )}
                          
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteRegistration(reg.id)}
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-all"
                            title="Eliminar preinscripción"
                          >
                            <X className="h-6 w-6" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <header className="mb-12">
          <div className="flex items-center gap-2 text-accent mb-2">
            <span className="font-bold uppercase tracking-widest text-xs">Oferta Académica Digital</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-primary mb-4 tracking-tight">Catálogo de Carreras (PNF)</h1>
          <p className="text-muted-foreground max-w-2xl mb-8 text-lg">
            Explora nuestra oferta académica gestionada en tiempo real por la UPTJAA. Selecciona tu programa para iniciar tu preinscripción digital.
          </p>
          
          <div className="relative max-w-xl group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground group-focus-within:text-accent transition-colors" />
            <Input 
              placeholder="¿Qué carrera deseas estudiar? (Ej: Informática, Turismo...)" 
              className="pl-12 pr-12 h-14 rounded-2xl border-2 shadow-sm focus-visible:ring-accent text-lg" 
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-secondary rounded-full text-muted-foreground hover:text-primary transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </header>

        {filteredCareers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCareers.map((career) => {
              const specificImg = PlaceHolderImages.find(img => img.id === career.imageKey);
              
              return (
                <Card key={career.id} className="group overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all flex flex-col hover:-translate-y-2 duration-500 rounded-[2rem]">
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={specificImg?.imageUrl || "https://picsum.photos/seed/career/600/400"}
                      alt={career.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute top-4 right-4">
                      <span className="bg-white/90 text-primary text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-primary/10">
                        Admisión Abierta
                      </span>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl text-primary font-black group-hover:text-accent transition-colors">
                      {career.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-base leading-relaxed">
                      {career.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="flex items-center gap-3 text-sm text-primary/70 bg-secondary/30 p-3 rounded-xl border border-dashed border-accent/20">
                      <CalendarDays className="h-5 w-5 text-accent" />
                      <span className="font-bold">Jornada: {globalSettings?.startDate ? formattedDates : career.enrollmentDates}</span>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-4">
                    <Link href={`/careers/${career.id}`} className="w-full">
                      <Button className="w-full bg-primary hover:bg-primary/90 flex items-center justify-between group/btn px-8 py-7 rounded-2xl text-xl font-black shadow-xl shadow-primary/10 transition-all">
                        Preinscribirse
                        <ArrowRight className="h-6 w-6 transition-transform group-hover/btn:translate-x-2" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-24 animate-in zoom-in-95 duration-700 flex flex-col items-center">
            <div className="bg-secondary/40 p-10 rounded-full mb-8 relative">
              <Search className="h-20 w-20 text-muted-foreground opacity-30" />
            </div>
            <p className="text-3xl font-black text-primary mb-4">No se encontraron resultados</p>
            <p className="text-xl text-muted-foreground mb-10 max-w-md">
              Asegúrate de que la colección <code className="bg-muted px-2 py-1 rounded">careers</code> en Firestore contenga documentos.
            </p>
            <Button onClick={clearSearch} variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white rounded-2xl px-12 h-16 text-xl font-black transition-all">
              Ver Todas las Carreras
            </Button>
          </div>
        )}
      </main>

      <footer className="border-t py-16 bg-white/50 backdrop-blur-md mt-20">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex flex-col md:flex-row items-center justify-center gap-6 md:gap-16 p-8 rounded-[3rem] bg-secondary/10 border border-accent/5 shadow-inner">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-2xl">
                <Phone className="h-8 w-8 text-accent" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Soporte Técnico</p>
                <span className="text-2xl text-primary font-black">0412-312-9614</span>
              </div>
            </div>
          </div>
          <p className="mt-12 text-sm text-muted-foreground/60 font-medium">
            &copy; {new Date().getFullYear()} UPTJAA - Portal Conectado a Firestore Cloud Database.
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
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-primary font-bold italic">Iniciando sesión segura...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
