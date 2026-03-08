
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
  MessageSquare,
  Menu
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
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
          "text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#nuestra-institucion" 
        className={cn(
          "text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-xl py-4 border-b w-full text-left"
        )}
      >
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#ubicanos-aqui" 
        className={cn(
          "text-sm font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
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
      {/* Menu de Navegacion Interactivo y Fijo Circular Flotante - Ajustado a más pequeño */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl h-16 md:h-20 bg-white/90 backdrop-blur-xl border border-gray-100 shadow-2xl rounded-full transition-all duration-500">
        <div className="h-full px-4 md:px-10 flex justify-between items-center gap-4">
          <Link href="/" className="flex items-center gap-2 md:gap-4 group md:ml-2">
            <div className="relative w-10 h-10 md:w-12 md:h-12 shrink-0 transition-transform group-hover:scale-110 duration-500">
              <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
            </div>
            <span className="font-headline font-black text-xl md:text-2xl tracking-tighter text-[#284D99] uppercase">
              UPTJAA
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-4 md:gap-6 md:mr-2">
            <div className="hidden sm:flex items-center gap-6">
              <Link href="/login" className="text-xs font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all hover:scale-105">
                Iniciar Sesión
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-6 md:px-8 h-10 md:h-12 text-xs font-black shadow-xl shadow-primary/20 hover:scale-105 transition-all uppercase tracking-widest border-b-2 border-primary-foreground/10">
                  Registrarse
                </Button>
              </Link>
            </div>

            {/* Mobile Navigation Trigger */}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] hover:bg-[#284D99]/5 h-10 w-10 rounded-full">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2rem] p-8 border-none bg-white">
                  <SheetHeader className="mb-8 text-left">
                    <div className="relative w-16 h-16 mb-4">
                      <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" />
                    </div>
                    <SheetTitle className="text-2xl font-black text-[#284D99] uppercase tracking-tighter">Portal Institucional</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start gap-1">
                    <NavLinks mobile />
                    <div className="pt-8 w-full space-y-4">
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full h-14 rounded-[1rem] font-black text-lg text-[#284D99] border-2 border-primary/10 hover:bg-primary/5 transition-all">INICIAR SESIÓN</Button>
                      </Link>
                      <Link href="/register" className="block">
                        <Button className="w-full h-14 rounded-[1rem] font-black text-lg bg-primary shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">REGISTRARSE</Button>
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
      <div className="h-24 md:h-32"></div>

      <main className="flex-1">
        {/* Seccion Inicio con Logo y Titulo Central */}
        <section id="inicio" className="min-h-[75vh] flex items-center bg-gradient-to-b from-white to-[#F8FAFC] pt-6 md:pt-0 scroll-mt-32 text-center">
          <div className="container mx-auto px-4 md:px-6 py-6 flex flex-col items-center gap-10">
            <div className="w-full max-w-5xl space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 flex flex-col items-center">
              <div className="space-y-8 w-full text-center">
                {/* Logo Estetico y Original */}
                <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto mb-6 animate-in fade-in zoom-in duration-1000">
                  <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                </div>
                {/* Titulo Principal - Centrado */}
                <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-[#284D99] tracking-tighter leading-tight uppercase text-center mx-auto">
                  PREINSCRIPCIONES<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4DCEE5] to-[#284D99] animate-pulse">UPTJAA</span>
                </h1>
                <p className="text-xl md:text-3xl text-[#284D99]/40 font-black uppercase tracking-[0.3em] mb-4 text-center">
                  Forjando el futuro profesional
                </p>
              </div>

              <p className="text-xl md:text-3xl text-[#284D99]/60 font-medium max-w-3xl mx-auto leading-relaxed text-center">
                Inicia tu preinscripción digital de forma rápida y segura en la universidad politécnica líder del estado Anzoátegui.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-8 pt-10 w-full max-w-2xl">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full h-16 md:h-20 text-lg md:text-2xl font-black rounded-3xl bg-primary hover:scale-[1.05] transition-all flex justify-between items-center gap-6 px-10 shadow-2xl shadow-primary/30 border-b-8 border-primary-foreground/10">
                    EMPEZAR PREINSCRIPCIÓN <ArrowRight className="h-6 w-6 md:h-8 md:w-8" />
                  </Button>
                </Link>
                <Button 
                  onClick={handleStatusCheck}
                  size="lg" 
                  variant="outline" 
                  className="w-full sm:w-auto h-16 md:h-20 text-lg md:text-2xl font-black rounded-3xl border-4 border-primary/10 bg-white hover:bg-primary/5 transition-all group hover:scale-[1.05] shadow-2xl"
                >
                  <span className="text-[#284D99] font-black">Ver Mi Estatus</span>
                </Button>
              </div>
            </div>

            {/* Imagen Hero */}
            <div className="w-full max-w-5xl relative animate-in fade-in zoom-in-95 duration-1000 delay-300 mt-12 mx-auto">
              <div className="relative w-full aspect-[21/9] rounded-[3rem] overflow-hidden shadow-[0_40px_80px_-15px_rgba(40,77,153,0.35)] border-[8px] md:border-[12px] border-white group">
                <Image src={heroImage?.imageUrl || ""} alt="Hero" fill className="object-cover group-hover:scale-110 transition-transform duration-1000" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[#284D99]/50 via-transparent to-transparent"></div>
              </div>
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#4DCEE5] rounded-full blur-3xl opacity-40 animate-pulse"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#284D99] rounded-full blur-3xl opacity-30"></div>
            </div>
          </div>
        </section>

        {/* Seccion Nuestra Institucion */}
        <section id="nuestra-institucion" className="py-24 md:py-40 container mx-auto px-4 md:px-6 scroll-mt-32">
          <div className="text-center mb-16 md:mb-24 space-y-6">
            <h2 className="text-4xl md:text-6xl font-black text-[#284D99] uppercase tracking-tighter">Nuestra Institución</h2>
            <div className="h-3 w-24 md:w-36 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-14">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx}>
                <DialogTrigger asChild>
                  <div className="bg-white p-10 md:p-14 rounded-[2.5rem] md:rounded-[4rem] border-2 border-transparent shadow-xl md:shadow-2xl hover:shadow-[0_50px_100px_-20px_rgba(40,77,153,0.2)] hover:border-accent/20 transition-all cursor-pointer group space-y-6 md:space-y-10">
                    <div className={cn("p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] w-fit text-white shadow-2xl group-hover:rotate-6 transition-all duration-500", benefit.color)}>{benefit.icon}</div>
                    <div className="space-y-4">
                      <h3 className="text-2xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">{benefit.title}</h3>
                      <p className="text-[#284D99]/60 font-medium text-lg md:text-xl leading-relaxed">{benefit.desc}</p>
                    </div>
                    <div className="flex items-center gap-3 text-accent font-black text-xs md:text-sm uppercase tracking-[0.2em] pt-4 md:pt-8 group-hover:gap-6 transition-all">
                      Saber más <ArrowRight className="h-5 w-5 md:h-6 md:w-6" />
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-xl rounded-[3rem] md:rounded-[4rem] p-8 md:p-14 border-none shadow-3xl">
                  <DialogHeader>
                    <div className="flex items-center gap-6 mb-8 md:mb-10">
                      <div className={cn("p-4 md:p-6 rounded-[1.2rem] md:rounded-[2rem] text-white shadow-xl", benefit.color)}>{benefit.icon}</div>
                      <DialogTitle className="text-2xl md:text-4xl font-black text-[#284D99] tracking-tighter uppercase">{benefit.title}</DialogTitle>
                    </div>
                  </DialogHeader>
                  <div className="bg-blue-50/50 p-8 md:p-12 rounded-[2rem] md:rounded-[3.5rem] border-2 border-dashed border-blue-100 text-lg md:text-xl">{benefit.modalContent}</div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[95vw] max-w-2xl rounded-[3rem] md:rounded-[4rem] p-0 overflow-hidden border-none shadow-3xl">
          <div className="p-8 md:p-14 bg-primary text-white">
            <div className="flex items-center gap-3 md:gap-5 text-accent mb-4 md:mb-6">
              <ClipboardCheck className="h-6 w-6 md:h-8 md:w-8" />
              <span className="font-black uppercase tracking-widest text-xs md:text-sm">Expediente Digital</span>
            </div>
            <DialogTitle className="text-3xl md:text-5xl font-black tracking-tighter uppercase">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-8 md:p-14 bg-white min-h-[300px] md:min-h-[400px]">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-20 md:py-32 gap-6">
                <Loader2 className="h-10 w-10 md:h-14 md:w-14 animate-spin text-primary" />
                <p className="font-bold text-primary italic text-lg md:text-xl">Sincronizando con Firestore Cloud...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-6 md:space-y-10">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-8 md:p-12 bg-gray-50 rounded-[2rem] md:rounded-[3.5rem] border-4 border-dashed border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-6 md:mb-10">
                      <div>
                        <p className="text-[10px] md:text-xs font-black uppercase text-muted-foreground tracking-widest mb-2">Programa Nacional</p>
                        <h4 className="text-2xl md:text-4xl font-black text-primary">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-6 md:px-10 py-3 md:py-4 rounded-full text-xs md:text-sm font-black uppercase tracking-widest w-full sm:w-auto text-center shadow-lg",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/50 p-6 md:p-10 rounded-2xl md:rounded-[2.5rem] border-2 border-blue-200 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-5">
                          <CalendarRange className="h-8 w-8 md:h-10 md:w-10 text-blue-600" />
                          <div>
                            <p className="text-[10px] md:text-xs font-black text-blue-800 uppercase tracking-widest">Cita de Inscripción</p>
                            <p className="text-xl md:text-3xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 md:py-32 space-y-10">
                <AlertCircle className="h-20 w-20 md:h-32 md:w-32 text-muted-foreground/20 mx-auto" />
                <p className="text-muted-foreground font-bold italic text-xl md:text-2xl">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-2xl h-16 md:h-20 px-12 md:px-16 text-xl">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Seccion Ubicanos Aqui */}
      <footer id="ubicanos-aqui" className="py-24 md:py-40 bg-white border-t mt-12 md:mt-24 scroll-mt-32">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-16 md:space-y-24">
          <div className="text-center mb-12 md:mb-20 space-y-6">
            <h2 className="text-4xl md:text-6xl font-black text-[#284D99] uppercase tracking-tighter">Ubícanos Aquí</h2>
            <div className="h-3 w-24 md:w-36 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="max-w-6xl mx-auto space-y-12 md:space-y-20 flex flex-col items-center">
            <div className="flex flex-col items-center gap-8 md:gap-12 w-full">
              <div className="w-full h-80 sm:h-[450px] md:h-[600px] rounded-[3rem] md:rounded-[5rem] overflow-hidden border-[10px] md:border-[15px] border-gray-50 shadow-3xl relative">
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
              <div className="flex flex-col items-center gap-4">
                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-sm md:text-xl tracking-widest mb-2 flex items-center justify-center gap-4 group-hover:text-accent transition-all hover:scale-105">
                    <MapPin className="h-6 w-6 md:h-8 md:w-8 text-accent" /> Sede San José de Guanipa
                  </h4>
                </Link>
                <p className="text-muted-foreground font-medium text-sm md:text-lg">Principal Avenida, Sector Los Potocos, Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center w-full">
              <div className="flex flex-col items-center gap-8 md:gap-12 p-10 md:p-16 bg-gray-50 rounded-[3rem] md:rounded-[5rem] shadow-inner border-2 border-dashed">
                <div className="p-6 md:p-10 bg-primary text-white rounded-3xl md:rounded-[3rem] shadow-2xl hover:rotate-12 transition-all">
                  <Phone className="h-10 w-10 md:h-14 md:w-14" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-xs md:text-lg tracking-widest mb-2">Centro de Atención</h4>
                  <p className="text-3xl md:text-5xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-10 md:gap-16">
                <div className="flex gap-6 md:gap-10">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl md:rounded-[2rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3">
                      <span className="sr-only">Instagram</span>
                      <Instagram className="h-8 w-8 md:h-12 md:w-12" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl md:rounded-[2rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3">
                      <span className="sr-only">X (Twitter)</span>
                      <svg className="h-8 w-8 md:h-12 md:w-12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-6 md:p-8 bg-gray-100 rounded-3xl md:rounded-[2rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3">
                      <span className="sr-only">Facebook</span>
                      <Facebook className="h-8 w-8 md:h-12 md:w-12" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-xs md:text-lg tracking-widest mb-2">Comunidad Digital</h4>
                  <p className="text-muted-foreground font-bold text-sm md:text-lg">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-16 md:pt-24 border-t-2 border-dashed mx-auto text-center">
            <p className="text-xs md:text-lg font-bold text-[#284D99]/40">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
