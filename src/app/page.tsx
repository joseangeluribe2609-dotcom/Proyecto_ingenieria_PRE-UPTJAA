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
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Award,
  Zap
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
    icon: <Award className="h-8 w-8 text-white" />,
    title: "Nuestra Historia",
    desc: "Desde 1977 transformando el futuro técnico de la nación.",
    color: "from-[#284D99]/90 to-[#284D99]/40",
    image: "https://i.postimg.cc/05K3LcyB/fachada_uptjaa_jpg.jpg",
    imageHint: "university history",
    modalContent: (
      <div className="space-y-4 text-sm text-[#284D99]/70 leading-relaxed font-medium">
        <p>La Universidad Politécnica Territorial José Antonio Anzoátegui (UPTJAA) es una institución pública fundada originalmente en 1977.</p>
        <p>Bajo la Misión Alma Mater, se consolidó como un eje educativo estratégico enfocado en el desarrollo territorial bajo el principio de "Aprender Haciendo".</p>
      </div>
    )
  },
  {
    icon: <Globe className="h-8 w-8 text-white" />,
    title: "PNFs Disponibles",
    desc: "Carreras innovadoras diseñadas para el mercado global actual.",
    color: "from-[#4DCEE5]/90 to-[#284D99]/40",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHxlfHxkZXZlbG9wbWVudCUyMHRlY2hub2xvZ3l8ZW58MHx8fHwxNzcyNTAyNDE1fDA&ixlib=rb-4.1.0&q=80&w=1080",
    imageHint: "technology education",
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
    icon: <Zap className="h-8 w-8 text-white" />,
    title: "Nuestros Valores",
    desc: "Ética, compromiso social y excelencia en cada proyecto.",
    color: "from-[#1e3a8a]/90 to-[#4DCEE5]/40",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxzdHVkZW50cyUyMGNvbGxhYm9yYXRpb258ZW58MHx8fHwxNzcyNTAyNDE1fDA&ixlib=rb-4.1.0&q=80&w=1080",
    imageHint: "students collaboration",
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

  const sliderImages = useMemo(() => [
    { id: "img-1", imageUrl: "https://i.postimg.cc/05K3LcyB/fachada_uptjaa_jpg.jpg", description: "Fachada UPTJAA" },
    { id: "img-2", imageUrl: "https://images.unsplash.com/photo-1610563166150-b34df4f3bcd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Informática" },
    { id: "img-3", imageUrl: "https://images.unsplash.com/photo-1718799338718-79010975db20?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Turismo" },
    { id: "img-4", imageUrl: "https://images.unsplash.com/photo-1621378864046-0122e4a415a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Contaduría" },
    { id: "img-5", imageUrl: "https://images.unsplash.com/photo-1568992687947-868a62a9f521?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Administración" },
    { id: "img-6", imageUrl: "https://images.unsplash.com/photo-1564429238817-393bd4286b2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Educación Inicial" },
    { id: "img-7", imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Gestión Estratégica" },
  ], []);

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliderImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [sliderImages.length]);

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
          "text-[14px] md:text-[20px] font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1.5 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#nuestra-institucion" 
        className={cn(
          "text-[14px] md:text-[20px] font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1.5 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#ubicanos-aqui" 
        className={cn(
          "text-[14px] md:text-[20px] font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Ubícanos Aquí
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1.5 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
    </>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden scroll-smooth">
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-[1600px] h-34 md:h-40 bg-white/80 backdrop-blur-xl border border-gray-100 shadow-2xl rounded-full transition-all duration-500">
        <div className="h-full px-5 md:px-12 flex justify-between items-center gap-12">
          <Link href="/" className="flex items-center gap-1 group md:ml-1">
            <div className="relative w-24 h-24 md:w-30 md:h-30 shrink-0 transition-transform group-hover:scale-110 duration-500">
              <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
            </div>
            <span className="font-headline font-black text-2xl md:text-4xl tracking-tighter text-[#284D99] uppercase">
              UPTJAA
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-20">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-12 md:mr-1">
            <div className="hidden sm:flex items-center gap-12">
              <Link href="/login" className="text-[14px] md:text-[22px] font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all hover:scale-105">
                Iniciar Sesión
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-14 h-16 md:h-20 text-[14px] md:text-[22px] font-black shadow-xl shadow-primary/20 hover:scale-105 transition-all uppercase tracking-widest border-b-2 border-primary-foreground/10">
                  Registrarse
                </Button>
              </Link>
            </div>

            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] hover:bg-[#284D99]/5 h-16 w-16 rounded-full">
                    <Menu className="h-12 w-12" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2rem] p-10 border-none bg-white">
                  <SheetHeader className="mb-10 text-left">
                    <div className="relative w-22 h-22 mb-4">
                      <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" />
                    </div>
                    <SheetTitle className="text-3xl font-black text-[#284D99] uppercase tracking-tighter">Portal Institucional</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start gap-6">
                    <NavLinks mobile />
                    <div className="pt-10 w-full space-y-6">
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full h-18 rounded-xl font-black text-2xl text-[#284D99] border-2 border-primary/10 hover:bg-primary/5 transition-all">INICIAR SESIÓN</Button>
                      </Link>
                      <Link href="/register" className="block">
                        <Button className="w-full h-18 rounded-xl font-black text-2xl bg-primary shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all">REGISTRARSE</Button>
                      </Link>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <div className="h-40 md:h-52 shrink-0"></div>

      <main className="flex-1">
        <section id="inicio" className="relative min-h-[70vh] flex items-center overflow-hidden bg-black">
          <div className="absolute inset-0 z-0">
            {sliderImages.map((img, index) => (
              <div 
                key={img.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-[1500ms] ease-in-out",
                  activeSlide === index ? "opacity-100" : "opacity-0"
                )}
              >
                <Image 
                  src={img.imageUrl} 
                  alt={img.description} 
                  fill 
                  className={cn(
                    "object-cover transition-transform duration-[8000ms] ease-linear",
                    activeSlide === index ? "scale-110" : "scale-100"
                  )} 
                  priority={index === 0}
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent z-10" />
          </div>

          <div className="container mx-auto px-6 md:px-12 relative z-30">
            <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-center w-full max-w-[1100px] mx-auto py-8 md:py-12">
              <div className="lg:col-span-3 space-y-6 flex flex-col items-center lg:items-start text-center lg:text-left animate-in fade-in slide-in-from-left-12 duration-1000">
                <div className="space-y-3 bg-white/10 backdrop-blur-2xl p-6 md:p-8 rounded-[2.5rem] border border-white/20 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] inline-block">
                  <div className="relative w-12 h-12 lg:w-16 lg:h-16 mx-auto lg:mx-0 mb-3">
                    <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                  </div>
                  <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter leading-[0.9] uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
                    PORTAL DE<br/>
                    <span className="text-[#4DCEE5]">PREINSCRIPCIÓN</span>
                  </h1>
                  <p className="text-[10px] md:text-[12px] text-white/95 font-black uppercase tracking-[0.4em] mt-3">
                    Universidad Politécnica José Antonio Anzoátegui
                  </p>
                </div>

                <p className="text-sm md:text-lg text-white font-bold max-w-lg leading-relaxed bg-black/30 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/10 shadow-2xl">
                  Bienvenido al sistema oficial de gestión de nuevos ingresos. Inicia tu trayectoria académica hoy mismo.
                </p>

                <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-2 w-full">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full h-14 md:h-16 text-lg font-black rounded-2xl bg-primary hover:scale-[1.05] transition-all flex justify-between items-center gap-6 px-10 shadow-[0_20px_40px_-10px_rgba(40,77,153,0.5)] uppercase tracking-widest">
                      EMPEZAR <ArrowRight className="h-6 w-6" />
                    </Button>
                  </Link>
                  <Button 
                    onClick={handleStatusCheck}
                    size="lg" 
                    className="w-full sm:w-auto h-14 md:h-16 text-lg font-black rounded-2xl border-2 border-white/40 bg-white/10 backdrop-blur-3xl hover:bg-white/20 transition-all hover:scale-[1.05] shadow-2xl text-white hover:text-white uppercase tracking-widest px-8"
                  >
                    Ver Mi Estatus
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-2 flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-12 duration-1000 delay-300">
                {globalSettings?.startDate && globalSettings?.endDate ? (
                  <div className="relative group scale-75 lg:scale-90 origin-center lg:origin-right">
                    <div className="absolute -inset-4 bg-[#4DCEE5]/30 rounded-[4rem] blur-[60px] opacity-60 group-hover:opacity-80 transition duration-1000"></div>
                    <div className="relative bg-white/95 backdrop-blur-3xl p-8 md:p-10 rounded-[3rem] shadow-[0_48px_96px_-24px_rgba(0,0,0,0.3)] border-t-[10px] border-[#4DCEE5] flex flex-col items-center text-center gap-4 min-w-[300px] aspect-square justify-center overflow-hidden">
                      <div className="p-4 bg-[#4DCEE5]/10 rounded-xl animate-bounce">
                        <CalendarDays className="h-8 w-8 text-[#4DCEE5]" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Periodo Académico</p>
                        <h2 className="text-lg md:text-xl font-black text-[#284D99] uppercase tracking-tighter">Inscripciones Abiertas</h2>
                      </div>
                      <div className="w-full h-px bg-gradient-to-r from-transparent via-[#4DCEE5]/30 to-transparent"></div>
                      <div className="space-y-1">
                        <p className="text-4xl md:text-6xl font-black text-[#284D99] tracking-tighter">
                          {format(new Date(globalSettings.startDate), 'dd')} <span className="text-[#4DCEE5] text-2xl font-bold">AL</span> {format(new Date(globalSettings.endDate), 'dd')}
                        </p>
                        <p className="text-xl md:text-2xl font-black text-[#4DCEE5] uppercase tracking-[0.1em]">
                          {format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}
                        </p>
                        <p className="text-[12px] font-black text-[#284D99]/60 mt-2 uppercase tracking-widest">
                          Año Escolar {format(new Date(globalSettings.endDate), 'yyyy')}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/10 backdrop-blur-3xl p-10 rounded-[3rem] border-4 border-dashed border-white/20 flex flex-col items-center gap-4 text-center aspect-square justify-center min-w-[300px] shadow-2xl scale-75 lg:scale-90">
                    <Clock className="h-16 w-16 text-white/30" />
                    <p className="font-black text-white/50 uppercase tracking-[0.3em] text-[12px]">Próximamente</p>
                    <p className="text-[12px] font-bold text-white/40 leading-tight">El calendario de admisiones será publicado oficialmente.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="nuestra-institucion" className="py-24 md:py-40 container mx-auto px-4 md:px-6 scroll-mt-24">
          <div className="text-center mb-16 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <span className="text-xs font-black text-accent uppercase tracking-[0.5em]">Excelencia Académica</span>
            <h2 className="text-4xl md:text-6xl font-black text-[#284D99] uppercase tracking-tighter leading-none">Nuestra Institución</h2>
            <div className="h-2 w-32 bg-accent mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx}>
                <DialogTrigger asChild>
                  <div className="group relative h-[450px] md:h-[600px] rounded-[3.5rem] overflow-hidden shadow-2xl cursor-pointer hover:-translate-y-4 transition-all duration-700">
                    <div className="absolute inset-0 z-0">
                      <Image 
                        src={benefit.image} 
                        alt={benefit.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-[3000ms]"
                        data-ai-hint={benefit.imageHint}
                      />
                      <div className={cn("absolute inset-0 bg-gradient-to-t mix-blend-multiply z-10 opacity-60", benefit.color)} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-20" />
                    </div>
                    
                    <div className="relative z-30 h-full p-10 flex flex-col justify-end">
                      <div className="p-6 bg-white/10 backdrop-blur-xl rounded-[1.5rem] w-fit border border-white/20 shadow-2xl mb-6 group-hover:rotate-12 transition-all duration-500">
                        {benefit.icon}
                      </div>
                      
                      <div className="space-y-4">
                        <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter leading-tight drop-shadow-2xl">{benefit.title}</h3>
                        <p className="text-white/90 font-bold text-lg leading-relaxed">{benefit.desc}</p>
                        <div className="flex items-center gap-3 text-[#4DCEE5] font-black text-[10px] uppercase tracking-[0.4em] pt-4 group-hover:gap-6 transition-all">
                          Explorar más <ArrowRight className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-xl rounded-[3.5rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
                  <div className={cn("p-10 md:p-14 bg-gradient-to-br text-white shrink-0", benefit.color)}>
                    <div className="flex items-center gap-6 mb-8">
                      <div className="p-6 bg-white/10 backdrop-blur-xl rounded-[1.5rem] border border-white/20 shadow-2xl">{benefit.icon}</div>
                      <DialogTitle className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none">{benefit.title}</DialogTitle>
                    </div>
                  </div>
                  <div className="p-10 md:p-14 bg-white overflow-y-auto flex-1">
                    <div className="bg-blue-50/80 backdrop-blur-sm p-10 rounded-[2.5rem] border-2 border-dashed border-blue-100 text-lg md:text-xl font-medium leading-relaxed">
                      {benefit.modalContent}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[95vw] max-w-2xl rounded-[3.5rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
          <div className="p-10 md:p-14 bg-primary text-white shrink-0">
            <div className="flex items-center gap-3 text-[#4DCEE5] mb-6">
              <ClipboardCheck className="h-8 w-8" />
              <span className="font-black uppercase tracking-[0.4em] text-[12px]">Expediente Digital</span>
            </div>
            <DialogTitle className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-10 md:p-14 bg-white min-h-[400px] overflow-y-auto flex-1">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-20 gap-6">
                <Loader2 className="h-14 w-14 animate-spin text-primary" />
                <p className="font-bold text-primary animate-pulse text-lg uppercase tracking-widest">Sincronizando con Firestore...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-8">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-10 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200 hover:border-accent transition-all">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
                      <div>
                        <p className="text-[11px] font-black uppercase text-muted-foreground tracking-[0.3em] mb-2">Programa Nacional</p>
                        <h4 className="text-2xl md:text-3xl font-black text-primary uppercase leading-tight">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-8 py-3 rounded-full text-[11px] font-black uppercase tracking-[0.2em] w-full sm:w-auto text-center shadow-md",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/40 backdrop-blur-sm p-8 rounded-[2rem] border-2 border-blue-200 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-6">
                          <div className="p-4 bg-blue-600 rounded-2xl text-white shadow-xl">
                            <CalendarRange className="h-8 w-8" />
                          </div>
                          <div>
                            <p className="text-[11px] font-black text-blue-800 uppercase tracking-[0.3em] mb-1">Cita de Inscripción</p>
                            <p className="text-2xl md:text-3xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 space-y-10">
                <AlertCircle className="h-24 w-24 text-muted-foreground/10 mx-auto" />
                <p className="text-muted-foreground font-black italic text-2xl uppercase tracking-tighter">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-[2rem] h-18 px-14 text-xl shadow-2xl shadow-accent/20 uppercase tracking-widest">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <footer id="ubicanos-aqui" className="py-24 md:py-40 bg-white border-t mt-16 scroll-mt-24">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-20">
          <div className="text-center mb-16 space-y-6">
            <span className="text-[10px] md:text-xs font-black text-accent uppercase tracking-[0.5em]">Localización Estratégica</span>
            <h2 className="text-4xl md:text-6xl font-black text-[#284D99] uppercase tracking-tighter leading-none">Ubícanos Aquí</h2>
            <div className="h-2 w-32 bg-accent mx-auto rounded-full shadow-lg shadow-accent/20"></div>
          </div>
          <div className="max-w-[1200px] mx-auto space-y-20 flex flex-col items-center">
            <div className="flex flex-col items-center gap-12 w-full">
              <div className="w-full h-[500px] md:h-[650px] rounded-[4rem] overflow-hidden border-[15px] md:border-[20px] border-gray-50 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.2)] relative">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.064560410453!2d-64.13535942416187!3d8.873516591181825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c460f852e9e6f3d%3A0x6b77c5e9334586d0!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1717000000000!5m2!1ses!2sve" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={false} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale hover:grayscale-0 transition-all duration-[1500ms]"
                />
              </div>
              <div className="flex flex-col items-center gap-4">
                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-xl md:text-3xl tracking-tighter mb-2 flex items-center justify-center gap-4 group-hover:text-accent transition-all hover:scale-105">
                    <MapPin className="h-8 w-8 text-accent" /> Sede San José de Guanipa
                  </h4>
                </Link>
                <p className="text-muted-foreground font-bold text-lg md:text-xl italic">Principal Avenida, Sector Los Potocos, Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24 items-center w-full">
              <div className="flex flex-col items-center gap-12 p-14 md:p-20 bg-gray-50 rounded-[4rem] shadow-inner border-2 border-dashed border-gray-200">
                <div className="p-8 md:p-10 bg-primary text-white rounded-[2.5rem] shadow-2xl hover:rotate-12 transition-all duration-500">
                  <Phone className="h-10 w-10 md:h-14 md:w-14" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-xs tracking-widest mb-1">Centro de Atención</h4>
                  <p className="text-xl md:text-3xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-12">
                <div className="flex flex-wrap justify-center gap-8 md:gap-10">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">Instagram</span>
                      <Instagram className="h-8 w-8 md:h-12 md:w-12" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">X (Twitter)</span>
                      <svg className="h-8 w-8 md:h-12 md:w-12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">Facebook</span>
                      <Facebook className="h-8 w-8 md:h-12 md:w-12" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[12px] md:sm tracking-[0.4em] mb-2">Comunidad Digital</h4>
                  <p className="text-muted-foreground font-black text-lg md:text-xl tracking-tighter">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-24 md:pt-32 border-t-2 border-dashed mx-auto text-center opacity-40">
            <p className="text-[12px] md:text-lg font-black text-[#284D99] uppercase tracking-[0.5em]">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
