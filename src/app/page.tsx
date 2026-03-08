
'use client';

import { useState, useEffect, useMemo, useCallback } from "react";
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
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages, ImagePlaceholder } from "@/lib/placeholder-images";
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

  // Carrusel de fondo
  const sliderImages = useMemo(() => [
    PlaceHolderImages.find(img => img.id === "university-hero"),
    PlaceHolderImages.find(img => img.id === "informatica"),
    PlaceHolderImages.find(img => img.id === "turismo"),
    PlaceHolderImages.find(img => img.id === "administracion-empresas"),
  ].filter(Boolean) as ImagePlaceholder[], []);

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliderImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [sliderImages.length]);

  const handlePrevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);
  }, [sliderImages.length]);

  const handleNextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % sliderImages.length);
  }, [sliderImages.length]);

  // Cargar configuraciones globales (fechas)
  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const myRegistrationsQuery = useMemoFirebase(() => {
    if (!user || user.isAnonymous || !db) return null;
    return query(collection(db, "preRegistrations"), where("studentId", "==", user.uid));
  }, [db, user]);
  
  const { data: myRegistrations, isLoading: loadingRegs } = useCollection(myRegistrationsQuery);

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
        {/* Seccion Inicio - Hero Section con Carrusel de Fondo Full-Width */}
        <section id="inicio" className="relative min-h-[85vh] flex items-center overflow-hidden bg-black">
          {/* Slideshow Container */}
          <div className="absolute inset-0 z-0">
            {sliderImages.map((img, index) => (
              <div 
                key={img.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-1000 ease-in-out",
                  activeSlide === index ? "opacity-40" : "opacity-0"
                )}
              >
                <Image 
                  src={img.imageUrl} 
                  alt={img.description} 
                  fill 
                  className={cn(
                    "object-cover transition-transform duration-[6000ms] ease-linear",
                    activeSlide === index ? "scale-110" : "scale-100"
                  )} 
                  priority={index === 0}
                />
              </div>
            ))}
            
            {/* Overlay y Gradientes */}
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#F8FAFC] z-10" />
            
            {/* Controles del Carrusel (Flechas) */}
            <div className="absolute inset-0 z-20 flex items-center justify-between px-4 md:px-10 pointer-events-none">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handlePrevSlide}
                className="pointer-events-auto h-12 w-12 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border border-white/20 transition-all opacity-0 group-hover:opacity-100 lg:opacity-100"
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleNextSlide}
                className="pointer-events-auto h-12 w-12 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border border-white/20 transition-all opacity-0 group-hover:opacity-100 lg:opacity-100"
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>

            {/* Indicadores (Dots) */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {sliderImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveSlide(index)}
                  className={cn(
                    "h-1.5 transition-all duration-300 rounded-full",
                    activeSlide === index ? "w-8 bg-accent" : "w-2 bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="container mx-auto px-4 md:px-6 relative z-30">
            <div className="grid lg:grid-cols-5 gap-10 items-center w-full max-w-6xl mx-auto py-12 md:py-20">
              {/* Columna Izquierda: Información Principal */}
              <div className="lg:col-span-3 space-y-6 flex flex-col items-center lg:items-start text-center lg:text-left animate-in fade-in slide-in-from-left-8 duration-1000">
                <div className="space-y-3">
                  <div className="relative w-16 h-16 lg:w-20 lg:h-20 mx-auto lg:mx-0 mb-3">
                    <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black text-[#284D99] tracking-tighter leading-tight uppercase">
                    PREINSCRIPCIONES<br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4DCEE5] to-[#284D99]">UPTJAA</span>
                  </h1>
                  <p className="text-xs md:text-sm text-[#284D99]/50 font-black uppercase tracking-[0.4em]">
                    Forjando el futuro profesional
                  </p>
                </div>

                <p className="text-base md:text-lg text-[#284D99]/80 font-medium max-w-lg leading-relaxed bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-2xl">
                  Inicia tu preinscripción digital de forma rápida y segura en la universidad politécnica líder del estado Anzoátegui.
                </p>

                <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-3 w-full">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full h-14 md:h-16 text-sm font-black rounded-2xl bg-primary hover:scale-[1.05] transition-all flex justify-between items-center gap-6 px-10 shadow-2xl shadow-primary/30 border-b-4 border-primary-foreground/10">
                      EMPEZAR PREINSCRIPCIÓN <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button 
                    onClick={handleStatusCheck}
                    size="lg" 
                    variant="outline" 
                    className="w-full sm:w-auto h-14 md:h-16 text-sm font-black rounded-2xl border-2 border-primary/10 bg-white/80 backdrop-blur-md hover:bg-primary/5 transition-all hover:scale-[1.05] shadow-xl text-[#284D99] hover:text-[#284D99] active:text-[#284D99]"
                  >
                    Ver Mi Estatus
                  </Button>
                </div>
              </div>

              {/* Columna Derecha: Recuadro de Fechas Llamativo */}
              <div className="lg:col-span-2 flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
                {globalSettings?.startDate && globalSettings?.endDate ? (
                  <div className="relative group">
                    <div className="absolute -inset-2 bg-gradient-to-r from-[#4DCEE5] to-[#284D99] rounded-[3rem] blur-xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                    
                    <div className="relative bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-t-[12px] border-accent flex flex-col items-center text-center gap-6 min-w-[300px] aspect-square justify-center overflow-hidden">
                      <div className="p-5 bg-accent/10 rounded-2xl animate-bounce">
                        <CalendarDays className="h-10 w-10 text-accent" />
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Periodo Académico</p>
                        <h2 className="text-xl font-black text-primary uppercase tracking-tighter">Inscripciones Abiertas</h2>
                      </div>

                      <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>

                      <div className="space-y-1">
                        <p className="text-4xl md:text-5xl font-black text-[#284D99] tracking-tighter">
                          {format(new Date(globalSettings.startDate), 'dd')} <span className="text-accent text-xl font-bold uppercase">AL</span> {format(new Date(globalSettings.endDate), 'dd')}
                        </p>
                        <p className="text-lg font-black text-accent uppercase tracking-widest">
                          {format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}
                        </p>
                        <p className="text-xs font-bold text-muted-foreground mt-1">
                          Año Escolar {format(new Date(globalSettings.endDate), 'yyyy')}
                        </p>
                      </div>

                      <div className="absolute bottom-4 right-6 opacity-10 rotate-12">
                        <CalendarRange className="h-24 w-24 text-primary" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/60 backdrop-blur-xl p-10 rounded-[3rem] border-4 border-dashed border-gray-200 flex flex-col items-center gap-4 text-center grayscale opacity-60 aspect-square justify-center min-w-[300px]">
                    <Clock className="h-16 w-16 text-gray-400" />
                    <p className="font-black text-gray-500 uppercase tracking-widest text-xs">Próximamente</p>
                    <p className="text-xs font-medium text-gray-400">Las fechas serán publicadas pronto.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Seccion Nuestra Institucion */}
        <section id="nuestra-institucion" className="py-20 md:py-32 container mx-auto px-4 md:px-6 scroll-mt-24">
          <div className="text-center mb-12 md:mb-20 space-y-4">
            <h2 className="text-3xl md:text-5xl font-black text-[#284D99] uppercase tracking-tighter">Nuestra Institución</h2>
            <div className="h-2 w-24 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx}>
                <DialogTrigger asChild>
                  <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border-2 border-transparent shadow-xl hover:shadow-2xl hover:border-accent/20 transition-all cursor-pointer group space-y-6">
                    <div className={cn("p-5 rounded-[1rem] w-fit text-white shadow-xl group-hover:rotate-6 transition-all duration-500", benefit.color)}>{benefit.icon}</div>
                    <div className="space-y-3">
                      <h3 className="text-xl md:text-2xl font-black text-[#284D99] uppercase tracking-tighter">{benefit.title}</h3>
                      <p className="text-[#284D99]/60 font-medium text-base leading-relaxed">{benefit.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 text-accent font-black text-[11px] uppercase tracking-[0.2em] pt-4 group-hover:gap-5 transition-all">
                      Saber más <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[90vw] max-w-lg rounded-[2.5rem] p-8 md:p-12 border-none shadow-2xl overflow-y-auto max-h-[90vh]">
                  <DialogHeader>
                    <div className="flex items-center gap-6 mb-8">
                      <div className={cn("p-4 rounded-[1rem] text-white shadow-xl", benefit.color)}>{benefit.icon}</div>
                      <DialogTitle className="text-2xl md:text-3xl font-black text-[#284D99] tracking-tighter uppercase">{benefit.title}</DialogTitle>
                    </div>
                  </DialogHeader>
                  <div className="bg-blue-50/50 p-8 rounded-[1.5rem] border-2 border-dashed border-blue-100 text-base md:text-lg">{benefit.modalContent}</div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      {/* Modal de Estatus */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[90vw] max-w-xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
          <div className="p-8 md:p-12 bg-primary text-white shrink-0">
            <div className="flex items-center gap-2 text-accent mb-4">
              <ClipboardCheck className="h-6 w-6" />
              <span className="font-black uppercase tracking-widest text-[11px]">Expediente Digital</span>
            </div>
            <DialogTitle className="text-2xl md:text-4xl font-black tracking-tighter uppercase">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-8 md:p-12 bg-white min-h-[300px] overflow-y-auto flex-1">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="font-bold text-primary italic text-base">Sincronizando con Firestore Cloud...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-6">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-8 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                      <div>
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Programa Nacional</p>
                        <h4 className="text-xl md:text-2xl font-black text-primary">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest w-full sm:w-auto text-center shadow-sm",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/50 p-6 rounded-[1.5rem] border-2 border-blue-200 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-4">
                          <CalendarRange className="h-8 w-8 text-blue-600" />
                          <div>
                            <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest">Cita de Inscripción</p>
                            <p className="text-xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 space-y-8">
                <AlertCircle className="h-20 w-20 text-muted-foreground/20 mx-auto" />
                <p className="text-muted-foreground font-bold italic text-xl">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-2xl h-14 px-10 text-lg">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer / Ubícanos */}
      <footer id="ubicanos-aqui" className="py-20 md:py-32 bg-white border-t mt-12 scroll-mt-24">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-16">
          <div className="text-center mb-12 space-y-4">
            <h2 className="text-3xl md:text-5xl font-black text-[#284D99] uppercase tracking-tighter">Ubícanos Aquí</h2>
            <div className="h-2 w-24 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="max-w-5xl mx-auto space-y-16 flex flex-col items-center">
            <div className="flex flex-col items-center gap-10 w-full">
              <div className="w-full h-[400px] md:h-[550px] rounded-[3rem] overflow-hidden border-[10px] md:border-[15px] border-gray-50 shadow-2xl relative">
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
              <div className="flex flex-col items-center gap-3">
                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-base md:text-xl tracking-widest mb-2 flex items-center justify-center gap-3 group-hover:text-accent transition-all hover:scale-105">
                    <MapPin className="h-6 w-6 text-accent" /> Sede San José de Guanipa
                  </h4>
                </Link>
                <p className="text-muted-foreground font-medium text-sm md:text-base">Principal Avenida, Sector Los Potocos, Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center w-full">
              <div className="flex flex-col items-center gap-10 p-10 md:p-16 bg-gray-50 rounded-[3rem] shadow-inner border-2 border-dashed">
                <div className="p-6 md:p-8 bg-primary text-white rounded-[2rem] shadow-2xl hover:rotate-12 transition-all">
                  <Phone className="h-8 w-8 md:h-12 md:w-12" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[11px] md:text-sm tracking-widest mb-2">Centro de Atención</h4>
                  <p className="text-2xl md:text-4xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-10">
                <div className="flex flex-wrap justify-center gap-6 md:gap-8">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">Instagram</span>
                      <Instagram className="h-6 w-6 md:h-10 md:w-10" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">X (Twitter)</span>
                      <svg className="h-6 w-6 md:h-10 md:w-10" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-lg hover:-translate-y-2">
                      <span className="sr-only">Facebook</span>
                      <Facebook className="h-6 w-6 md:h-10 md:w-10" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[11px] md:text-sm tracking-widest mb-2">Comunidad Digital</h4>
                  <p className="text-muted-foreground font-bold text-sm md:text-base">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-16 md:pt-24 border-t-2 border-dashed mx-auto text-center">
            <p className="text-[10px] md:text-base font-bold text-[#284D99]/40">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
