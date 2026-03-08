'use client';

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { 
  ArrowRight, 
  ClipboardCheck, 
  BookOpen, 
  History, 
  Users, 
  CheckCircle2,
  AlertCircle,
  CalendarRange,
  Loader2,
  MapPin,
  Phone,
  Instagram,
  Facebook,
  Menu,
  Clock,
  CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

const BENEFITS_DATA = [
  {
    icon: <History className="h-5 w-5 text-white" />,
    title: "Nuestra Historia",
    desc: "La UPTJAA nace con la misión de transformar la educación técnica.",
    color: "bg-gradient-to-br from-[#284D99] to-[#3b82f6]",
    modalContent: (
      <div className="space-y-4 text-sm text-[#284D99]/70 leading-relaxed font-medium">
        <p>La Universidad Politécnica Territorial José Antonio Anzoátegui (UPTJAA) es una institution pública fundada originalmente in 1977.</p>
        <p>Bajo la Misión Alma Mater, se consolidó como un eje educativo estratégico enfocado en el desarrollo territorial bajo el principio de "Aprender Haciendo".</p>
      </div>
    )
  },
  {
    icon: <BookOpen className="h-5 w-5 text-white" />,
    title: "PNFs Disponibles",
    desc: "Consulta la oferta académica y nuestras carreras actuales.",
    color: "bg-gradient-to-br from-[#4DCEE5] to-[#284D99]",
    modalContent: (
      <div className="space-y-4">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Programas Nacionales</p>
        <div className="grid gap-2">
          {["Informática", "Administración", "Contaduría", "Turismo", "Educación Inicial"].map((name) => (
            <div key={name} className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 font-bold text-[#284D99]">{name}</div>
          ))}
        </div>
      </div>
    )
  },
  {
    icon: <Users className="h-5 w-5 text-white" />,
    title: "Nuestros Valores",
    desc: "Formamos ciudadanos con consciencia social y ética profesional.",
    color: "bg-gradient-to-br from-[#1e3a8a] to-[#4DCEE5]",
    modalContent: (
      <div className="space-y-4">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Valores</p>
        <div className="grid gap-2">
          {["Aprender Haciendo", "Compromiso Social", "Ética", "Soberanía"].map((v) => (
            <div key={v} className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 font-bold text-[#284D99]">{v}</div>
          ))}
        </div>
      </div>
    )
  }
];

export default function Home() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [currentYear, setCurrentYear] = useState(2025);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  useEffect(() => {
    setIsClient(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

  // Cargar configuraciones globales (fechas)
  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const myRegistrationsQuery = useMemoFirebase(() => {
    if (!user || user.isAnonymous || !db) return null;
    return query(collection(db, "preRegistrations"), where("studentId", "==", user.uid));
  }, [db, user]);
  
  const { data: myRegistrations, isLoading: loadingRegs } = useCollection(myRegistrationsQuery);

  const heroImage = useMemo(() => PlaceHolderImages.find(img => img.id === "university-hero"), []);
  const logoImage = useMemo(() => PlaceHolderImages.find(img => img.id === "university-logo"), []);

  const handleStatusCheck = () => {
    if (!user || user.isAnonymous) {
      router.push("/login");
    } else {
      setIsStatusDialogOpen(true);
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 font-bold text-primary animate-pulse uppercase tracking-tighter text-center">Preparando portal seguro...</p>
      </div>
    );
  }

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      <Link 
        href="#inicio" 
        className={cn(
          "text-[10px] md:text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#nuestra-institucion" 
        className={cn(
          "text-[10px] md:text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#ubicanos-aqui" 
        className={cn(
          "text-[10px] md:text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Ubícanos Aquí
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
    </>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden scroll-smooth">
      {/* Menu de Navegacion Interactivo y Fijo Circular Flotante */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl h-11 md:h-13 bg-white/80 backdrop-blur-xl border border-gray-100 shadow-2xl rounded-full transition-all duration-500">
        <div className="h-full px-5 md:px-10 flex justify-between items-center gap-8 md:gap-12">
          <Link href="/" className="flex items-center gap-2 md:gap-4 group md:ml-1">
            <div className="relative w-7 h-7 md:w-9 md:h-9 shrink-0 transition-transform group-hover:scale-110 duration-500">
              <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
            </div>
            <span className="font-headline font-black text-xs md:text-sm tracking-tighter text-[#284D99] uppercase">
              UPTJAA
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-10 md:gap-16">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-5 md:gap-10 md:mr-1">
            <div className="hidden sm:flex items-center gap-6 md:gap-10">
              <Link href="/login" className="text-[9px] md:text-[11px] font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all hover:scale-105">
                Iniciar Sesión
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-5 h-8 md:h-9 text-[9px] md:text-[11px] font-black shadow-xl shadow-primary/20 hover:scale-105 transition-all uppercase tracking-widest border-b-2 border-primary-foreground/10">
                  Registrarse
                </Button>
              </Link>
            </div>

            {/* Mobile Navigation Trigger */}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] hover:bg-[#284D99]/5 h-9 w-9 rounded-full">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2rem] p-8 border-none bg-white">
                  <SheetHeader className="mb-8 text-left">
                    <div className="relative w-14 h-14 mb-4">
                      <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" />
                    </div>
                    <SheetTitle className="text-xl font-black text-[#284D99] uppercase tracking-tighter">Portal Institucional</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start gap-2">
                    <NavLinks mobile />
                    <div className="pt-8 w-full space-y-4">
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full h-12 rounded-xl font-black text-base text-[#284D99] border-2 border-primary/10 hover:bg-primary/5 transition-all">INICIAR SESIÓN</Button>
                      </Link>
                      <Link href="/register" className="block">
                        <Button className="w-full h-12 rounded-xl font-black text-base bg-primary shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all">REGISTRARSE</Button>
                      </Link>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Espaciador para el header flotante */}
      <div className="h-20 md:h-24 shrink-0"></div>

      <main className="flex-1">
        {/* Seccion Inicio - Fondo Universitario y Tecnológico Estético */}
        <section id="inicio" className="relative min-h-[75vh] flex items-center py-10 scroll-mt-24 overflow-hidden">
          {/* Capas de Fondo Estilizadas y Profesionales */}
          <div className="absolute inset-0 z-0">
            {/* Imagen Universitaria de Fondo con Opacidad Controlada */}
            <div className="absolute inset-0">
              <Image 
                src={heroImage?.imageUrl || ""} 
                alt="Fachada Institucional UPTJAA" 
                fill 
                className="object-cover opacity-[0.22] scale-105" 
                priority
              />
            </div>

            {/* Gradientes de Claridad y Enfoque */}
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#F8FAFC]" />
            
            {/* Capa de Refinado Tecnológico (Cuadrícula Sutil) */}
            <div 
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage: `radial-gradient(#284D99 0.8px, transparent 0.8px)`,
                backgroundSize: '32px 32px'
              }}
            />
            
            {/* Efectos de Luz de Acento Profesional */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/10 blur-[130px] rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/4" />
          </div>

          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="grid lg:grid-cols-5 gap-10 items-center w-full max-w-6xl mx-auto">
              {/* Columna Izquierda: Información Principal */}
              <div className="lg:col-span-3 space-y-6 flex flex-col items-center lg:items-start text-center lg:text-left animate-in fade-in slide-in-from-left-8 duration-1000">
                <div className="space-y-3">
                  <div className="relative w-16 h-16 lg:w-20 lg:h-20 mx-auto lg:mx-0 mb-3">
                    <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                  </div>
                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-[#284D99] tracking-tighter leading-tight uppercase">
                    PREINSCRIPCIONES<br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4DCEE5] to-[#284D99]">UPTJAA</span>
                  </h1>
                  <p className="text-[10px] md:text-xs text-[#284D99]/40 font-black uppercase tracking-[0.4em]">
                    Forjando el futuro profesional
                  </p>
                </div>

                <p className="text-base md:text-lg text-[#284D99]/70 font-medium max-w-lg leading-relaxed bg-white/40 backdrop-blur-sm p-4 rounded-2xl border border-white/50">
                  Inicia tu preinscripción digital de forma rápida y segura en la universidad politécnica líder del estado Anzoátegui.
                </p>

                <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-3 w-full">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full h-12 md:h-14 text-sm md:text-base font-black rounded-xl bg-primary hover:scale-[1.05] transition-all flex justify-between items-center gap-6 px-8 shadow-2xl shadow-primary/30 border-b-4 border-primary-foreground/10">
                      EMPEZAR PREINSCRIPCIÓN <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button 
                    onClick={handleStatusCheck}
                    size="lg" 
                    variant="outline" 
                    className="w-full sm:w-auto h-12 md:h-14 text-sm md:text-base font-black rounded-xl border-2 border-primary/10 bg-white hover:bg-primary/5 transition-all hover:scale-[1.05] shadow-xl text-[#284D99] hover:text-[#284D99] active:text-[#284D99]"
                  >
                    Ver Mi Estatus
                  </Button>
                </div>
              </div>

              {/* Columna Derecha: Recuadro de Fechas Llamativo */}
              <div className="lg:col-span-2 flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
                {globalSettings?.startDate && globalSettings?.endDate ? (
                  <div className="relative group">
                    {/* Efecto de resplandor de fondo */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-[#4DCEE5] to-[#284D99] rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                    
                    <div className="relative bg-white/95 backdrop-blur-sm p-8 md:p-10 rounded-[2rem] shadow-2xl border-t-[10px] border-accent flex flex-col items-center text-center gap-5 min-w-[280px] aspect-square justify-center overflow-hidden">
                      <div className="p-4 bg-accent/10 rounded-2xl animate-bounce">
                        <CalendarDays className="h-10 w-10 text-accent" />
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Periodo Académico</p>
                        <h2 className="text-xl font-black text-primary uppercase tracking-tighter">Inscripciones Abiertas</h2>
                      </div>

                      <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>

                      <div className="space-y-1">
                        <p className="text-3xl md:text-4xl font-black text-[#284D99] tracking-tighter">
                          {format(new Date(globalSettings.startDate), 'dd')} <span className="text-accent text-lg font-bold uppercase">AL</span> {format(new Date(globalSettings.endDate), 'dd')}
                        </p>
                        <p className="text-lg font-black text-accent uppercase tracking-widest">
                          {format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}
                        </p>
                        <p className="text-xs font-bold text-muted-foreground mt-1">
                          Año Escolar {format(new Date(globalSettings.endDate), 'yyyy')}
                        </p>
                      </div>

                      <div className="absolute bottom-4 right-6 opacity-10 rotate-12">
                        <CalendarRange className="h-20 w-20 text-primary" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/50 backdrop-blur p-8 rounded-[2rem] border-4 border-dashed border-gray-200 flex flex-col items-center gap-3 text-center grayscale opacity-60 aspect-square justify-center min-w-[280px]">
                    <Clock className="h-14 w-14 text-gray-400" />
                    <p className="font-black text-gray-500 uppercase tracking-widest text-xs">Próximamente</p>
                    <p className="text-[10px] font-medium text-gray-400">Las fechas serán publicadas pronto.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Imagen Hero Inferior (Fachada Secundaría) */}
            <div className="w-full max-w-4xl relative animate-in fade-in zoom-in-95 duration-1000 delay-500 mt-16 mx-auto">
              <div className="relative w-full aspect-[21/9] rounded-[2rem] overflow-hidden shadow-[0_25px_50px_-12px_rgba(40,77,153,0.25)] border-[6px] border-white group">
                <Image src={heroImage?.imageUrl || ""} alt="Hero" fill className="object-cover group-hover:scale-110 transition-transform duration-1000" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[#284D99]/40 via-transparent to-transparent"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Seccion Nuestra Institucion */}
        <section id="nuestra-institucion" className="py-14 md:py-20 container mx-auto px-4 md:px-6 scroll-mt-24">
          <div className="text-center mb-8 md:mb-12 space-y-2">
            <h2 className="text-2xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">Nuestra Institución</h2>
            <div className="h-1.5 w-20 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx}>
                <DialogTrigger asChild>
                  <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border-2 border-transparent shadow-xl hover:shadow-2xl hover:border-accent/20 transition-all cursor-pointer group space-y-5">
                    <div className={cn("p-4 rounded-[0.75rem] w-fit text-white shadow-xl group-hover:rotate-6 transition-all duration-500", benefit.color)}>{benefit.icon}</div>
                    <div className="space-y-2">
                      <h3 className="text-lg md:text-xl font-black text-[#284D99] uppercase tracking-tighter">{benefit.title}</h3>
                      <p className="text-[#284D99]/60 font-medium text-sm leading-relaxed">{benefit.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 text-accent font-black text-[10px] uppercase tracking-[0.2em] pt-3 group-hover:gap-4 transition-all">
                      Saber más <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[90vw] max-w-lg rounded-[2rem] p-6 md:p-10 border-none shadow-2xl overflow-y-auto max-h-[90vh]">
                  <DialogHeader>
                    <div className="flex items-center gap-5 mb-6">
                      <div className={cn("p-3 rounded-[0.75rem] text-white shadow-xl", benefit.color)}>{benefit.icon}</div>
                      <DialogTitle className="text-xl md:text-2xl font-black text-[#284D99] tracking-tighter uppercase">{benefit.title}</DialogTitle>
                    </div>
                  </DialogHeader>
                  <div className="bg-blue-50/50 p-6 rounded-[1.25rem] border-2 border-dashed border-blue-100 text-sm md:text-base">{benefit.modalContent}</div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      {/* Modal de Estatus */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[90vw] max-w-xl rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
          <div className="p-6 md:p-10 bg-primary text-white shrink-0">
            <div className="flex items-center gap-2 text-accent mb-3">
              <ClipboardCheck className="h-5 w-5" />
              <span className="font-black uppercase tracking-widest text-[10px]">Expediente Digital</span>
            </div>
            <DialogTitle className="text-xl md:text-3xl font-black tracking-tighter uppercase">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-6 md:p-10 bg-white min-h-[250px] overflow-y-auto flex-1">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-bold text-primary italic text-sm">Sincronizando con Firestore Cloud...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-5">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-6 bg-gray-50 rounded-[1.5rem] border-2 border-dashed border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-4">
                      <div>
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Programa Nacional</p>
                        <h4 className="text-lg md:text-xl font-black text-primary">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest w-full sm:w-auto text-center shadow-sm",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/50 p-4 rounded-[1.25rem] border-2 border-blue-200 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-3">
                          <CalendarRange className="h-6 w-6 text-blue-600" />
                          <div>
                            <p className="text-[9px] font-black text-blue-800 uppercase tracking-widest">Cita de Inscripción</p>
                            <p className="text-lg font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 space-y-6">
                <AlertCircle className="h-16 w-16 text-muted-foreground/20 mx-auto" />
                <p className="text-muted-foreground font-bold italic text-lg">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-xl h-12 px-8 text-base">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer / Ubícanos */}
      <footer id="ubicanos-aqui" className="py-16 md:py-24 bg-white border-t mt-12 scroll-mt-24">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-12">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-2xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">Ubícanos Aquí</h2>
            <div className="h-1.5 w-20 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="max-w-5xl mx-auto space-y-12 flex flex-col items-center">
            <div className="flex flex-col items-center gap-8 w-full">
              <div className="w-full h-[350px] md:h-[450px] rounded-[2rem] overflow-hidden border-[8px] md:border-[12px] border-gray-50 shadow-2xl relative">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.064560410453!2d-64.13535942416187!3d8.873516591181825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c460f852e9e6f3d%3A0x6b77c5e9334586d0!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1717000000000!5m2!1ses!2sve" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={false} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale hover:grayscale-0 transition-all duration-1000"
                />
              </div>
              <div className="flex flex-col items-center gap-2">
                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-sm md:text-base tracking-widest mb-1 flex items-center justify-center gap-2 group-hover:text-accent transition-all hover:scale-105">
                    <MapPin className="h-5 w-5 text-accent" /> Sede San José de Guanipa
                  </h4>
                </Link>
                <p className="text-muted-foreground font-medium text-xs md:text-sm">Principal Avenida, Sector Los Potocos, Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center w-full">
              <div className="flex flex-col items-center gap-8 p-8 md:p-12 bg-gray-50 rounded-[2rem] shadow-inner border-2 border-dashed">
                <div className="p-5 md:p-6 bg-primary text-white rounded-[1.5rem] shadow-2xl hover:rotate-12 transition-all">
                  <Phone className="h-6 w-6 md:h-10 md:w-10" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-xs tracking-widest mb-1">Centro de Atención</h4>
                  <p className="text-xl md:text-3xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-8">
                <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">Instagram</span>
                      <Instagram className="h-5 w-5 md:h-8 md:w-8" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">X (Twitter)</span>
                      <svg className="h-5 w-5 md:h-8 md:w-8" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">Facebook</span>
                      <Facebook className="h-5 w-5 md:h-8 md:w-8" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-xs tracking-widest mb-1">Comunidad Digital</h4>
                  <p className="text-muted-foreground font-bold text-xs md:text-sm">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-12 md:pt-16 border-t-2 border-dashed mx-auto text-center">
            <p className="text-[9px] md:text-sm font-bold text-[#284D99]/40">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
