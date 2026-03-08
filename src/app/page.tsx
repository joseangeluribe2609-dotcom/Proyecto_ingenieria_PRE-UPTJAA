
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
          "text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-colors relative group",
          mobile && "text-lg py-4 border-b w-full text-left"
        )}
      >
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4DCEE5] transition-all group-hover:w-full"></span>}
      </Link>
      <Link 
        href="#nuestra-institucion" 
        className={cn(
          "text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-colors relative group",
          mobile && "text-lg py-4 border-b w-full text-left"
        )}
      >
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4DCEE5] transition-all group-hover:w-full"></span>}
      </Link>
      <Link 
        href="#ubicanos-aqui" 
        className={cn(
          "text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-colors relative group",
          mobile && "text-lg py-4 border-b w-full text-left"
        )}
      >
        Ubícanos Aquí
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4DCEE5] transition-all group-hover:w-full"></span>}
      </Link>
    </>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden scroll-smooth">
      {/* Menu de Navegacion Interactivo y Fijo */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full h-14 md:h-16 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4 md:px-6 h-full flex justify-between items-center gap-4">
          <Link href="/" className="flex items-center gap-2 md:gap-4 group">
            <div className="relative w-8 h-8 md:w-10 md:h-10 shrink-0">
              <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
            </div>
            <span className="font-headline font-black text-base md:text-xl tracking-tighter text-[#284D99] uppercase">
              UPTJAA
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-2 md:gap-6">
            <div className="hidden sm:flex items-center gap-4 md:gap-6">
              <Link href="/login" className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all">
                Iniciar Sesión
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-xl px-4 md:px-8 h-9 md:h-11 text-[10px] md:text-xs font-black shadow-md uppercase tracking-widest">
                  Registrarse
                </Button>
              </Link>
            </div>

            {/* Mobile Navigation Trigger */}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] hover:bg-[#284D99]/5">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2.5rem] p-8 border-none bg-white">
                  <SheetHeader className="mb-8 text-left">
                    <div className="relative w-12 h-12 mb-4">
                      <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" />
                    </div>
                    <SheetTitle className="text-2xl font-black text-[#284D99] uppercase tracking-tighter">Menu Institucional</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start">
                    <NavLinks mobile />
                    <div className="pt-8 w-full space-y-4">
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full h-14 rounded-2xl font-black text-[#284D99] border-primary/10">INICIAR SESIÓN</Button>
                      </Link>
                      <Link href="/register" className="block">
                        <Button className="w-full h-14 rounded-2xl font-black bg-primary">REGISTRARSE</Button>
                      </Link>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Espaciador para el header fijo */}
      <div className="h-14 md:h-16"></div>

      <main className="flex-1">
        {/* Seccion Inicio con Logo y Titulo Central */}
        <section id="inicio" className="min-h-[70vh] flex items-center bg-gradient-to-b from-white to-[#F8FAFC] pt-4 md:pt-0 scroll-mt-24">
          <div className="container mx-auto px-4 md:px-6 py-6 flex flex-col items-center text-center gap-10">
            <div className="w-full max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <div className="space-y-6">
                {/* Logo Estetico y Original */}
                <div className="relative w-24 h-24 md:w-32 md:h-32 mx-auto mb-4 animate-in fade-in zoom-in duration-1000">
                  <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                </div>
                {/* Titulo Principal */}
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-[#284D99] tracking-tighter leading-tight uppercase">
                  PREINSCRIPCIONES<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4DCEE5] to-[#284D99] animate-pulse">UPTJAA</span>
                </h1>
                <p className="text-base md:text-xl text-[#284D99]/40 font-black uppercase tracking-widest">
                  Forjando el futuro profesional
                </p>
              </div>

              <p className="text-base md:text-lg text-[#284D99]/60 font-medium max-w-xl mx-auto">
                Inicia tu preinscripción digital de forma rápida y segura en la universidad politécnica líder del estado Anzoátegui.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-6 pt-6">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full h-14 md:h-16 text-base md:text-lg font-black rounded-2xl bg-primary hover:scale-[1.02] transition-transform flex justify-between items-center px-8 shadow-xl shadow-primary/20">
                    Comenzar Registro <ArrowRight className="h-5 w-5 md:h-6 md:w-6" />
                  </Button>
                </Link>
                <Button 
                  onClick={handleStatusCheck}
                  size="lg" 
                  variant="outline" 
                  className="w-full sm:w-auto h-14 md:h-16 text-base md:text-lg font-black rounded-2xl border-2 border-primary/10 bg-white hover:bg-primary/5 transition-all group hover:scale-[1.02] shadow-lg"
                >
                  <span className="text-[#284D99] font-black">Ver Mi Estatus</span>
                </Button>
              </div>
            </div>

            {/* Imagen Hero */}
            <div className="w-full max-w-4xl relative animate-in fade-in zoom-in-95 duration-1000 delay-300 mt-8">
              <div className="relative w-full aspect-[21/9] rounded-[2rem] overflow-hidden shadow-[0_25px_50px_-12px_rgba(40,77,153,0.3)] border-[6px] md:border-[10px] border-white group">
                <Image src={heroImage?.imageUrl || ""} alt="Hero" fill className="object-cover group-hover:scale-105 transition-transform duration-1000" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[#284D99]/40 to-transparent"></div>
              </div>
              <div className="absolute -top-6 -right-6 w-16 h-16 bg-[#4DCEE5] rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-[#284D99] rounded-full blur-2xl opacity-20"></div>
            </div>
          </div>
        </section>

        {/* Seccion Nuestra Institucion */}
        <section id="nuestra-institucion" className="py-20 md:py-32 container mx-auto px-4 md:px-6 scroll-mt-24">
          <div className="text-center mb-12 md:mb-20 space-y-4">
            <h2 className="text-3xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">Nuestra Institución</h2>
            <div className="h-2 w-16 md:w-24 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx}>
                <DialogTrigger asChild>
                  <div className="bg-white p-8 md:p-10 rounded-[2rem] md:rounded-[3rem] border-2 border-transparent shadow-lg md:shadow-xl hover:shadow-2xl hover:border-accent/20 transition-all cursor-pointer group space-y-4 md:space-y-6">
                    <div className={cn("p-4 md:p-5 rounded-2xl md:rounded-[2rem] w-fit text-white shadow-lg group-hover:scale-110 transition-transform", benefit.color)}>{benefit.icon}</div>
                    <h3 className="text-xl md:text-2xl font-black text-[#284D99] uppercase tracking-tighter">{benefit.title}</h3>
                    <p className="text-[#284D99]/60 font-medium text-sm md:text-base leading-relaxed">{benefit.desc}</p>
                    <div className="flex items-center gap-2 text-accent font-black text-[10px] md:text-xs uppercase tracking-widest pt-2 md:pt-4">
                      Saber más <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[90vw] max-w-md rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 border-none">
                  <DialogHeader>
                    <div className="flex items-center gap-4 mb-4 md:mb-6">
                      <div className={cn("p-3 md:p-4 rounded-xl md:rounded-2xl text-white shadow-md", benefit.color)}>{benefit.icon}</div>
                      <DialogTitle className="text-xl md:text-3xl font-black text-[#284D99] tracking-tighter uppercase">{benefit.title}</DialogTitle>
                    </div>
                  </DialogHeader>
                  <div className="bg-blue-50/50 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border-2 border-dashed border-blue-100">{benefit.modalContent}</div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[95vw] max-w-2xl rounded-[2rem] md:rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="p-6 md:p-10 bg-primary text-white">
            <div className="flex items-center gap-2 md:gap-3 text-accent mb-2 md:mb-4">
              <ClipboardCheck className="h-5 w-5 md:h-6 md:w-6" />
              <span className="font-black uppercase tracking-widest text-[10px] md:text-xs">Expediente Digital</span>
            </div>
            <DialogTitle className="text-2xl md:text-4xl font-black tracking-tighter">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-6 md:p-10 bg-white min-h-[250px] md:min-h-[300px]">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-10 md:py-20 gap-4">
                <Loader2 className="h-8 w-8 md:h-10 md:w-10 animate-spin text-primary" />
                <p className="font-bold text-primary italic text-sm md:text-base">Sincronizando con Firestore...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-4 md:space-y-6">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-6 md:p-8 bg-gray-50 rounded-[1.5rem] md:rounded-[2.5rem] border-2 border-dashed border-gray-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4 md:mb-6">
                      <div>
                        <p className="text-[8px] md:text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">PNF</p>
                        <h4 className="text-lg md:text-2xl font-black text-primary">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-4 md:px-6 py-1.5 md:py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest w-full sm:w-auto text-center",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/50 p-4 md:p-6 rounded-xl md:rounded-2xl border border-blue-200 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CalendarRange className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
                          <div>
                            <p className="text-[8px] md:text-[10px] font-black text-blue-800 uppercase">Cita de Inscripción</p>
                            <p className="text-lg md:text-xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 md:py-20 space-y-6">
                <AlertCircle className="h-12 w-12 md:h-16 md:w-16 text-muted-foreground/20 mx-auto" />
                <p className="text-muted-foreground font-bold italic text-base md:text-lg">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-xl h-12 md:h-14 px-8 md:px-10">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Seccion Ubicanos Aqui */}
      <footer id="ubicanos-aqui" className="py-16 md:py-24 bg-white border-t mt-12 md:mt-20 scroll-mt-24">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-12 md:space-y-16">
          <div className="text-center mb-8 md:mb-12 space-y-4">
            <h2 className="text-3xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">Ubícanos Aquí</h2>
            <div className="h-2 w-16 md:w-24 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="max-w-5xl mx-auto space-y-10 md:space-y-12 flex flex-col items-center">
            <div className="flex flex-col items-center gap-4 md:gap-6 w-full">
              <div className="w-full h-64 sm:h-80 md:h-[400px] rounded-[2rem] md:rounded-[4rem] overflow-hidden border-[6px] md:border-[10px] border-gray-50 shadow-xl md:shadow-2xl relative">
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
                  <h4 className="font-black text-[#284D99] uppercase text-xs md:text-sm tracking-widest mb-1 flex items-center justify-center gap-2 group-hover:text-accent transition-colors">
                    <MapPin className="h-4 w-4 text-accent" /> Sede Principal
                  </h4>
                </Link>
                <p className="text-muted-foreground font-medium text-xs md:text-sm">San José de Guanipa, Estado Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center w-full">
              <div className="flex flex-col items-center gap-4 md:gap-6 p-6 md:p-10 bg-gray-50 rounded-[2rem] md:rounded-[3rem] shadow-inner">
                <div className="p-4 md:p-6 bg-primary text-white rounded-2xl md:rounded-3xl shadow-lg">
                  <Phone className="h-8 w-8 md:h-10 md:w-10" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-sm tracking-widest mb-1">Centro de Atención</h4>
                  <p className="text-2xl md:text-3xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6 md:gap-8">
                <div className="flex gap-4 md:gap-6">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-2xl md:rounded-[1.5rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1">
                      <Instagram className="h-6 w-6 md:h-8 md:w-8" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-2xl md:rounded-[1.5rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1">
                      <svg className="h-6 w-6 md:h-8 md:w-8" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 md:p-5 bg-gray-100 rounded-2xl md:rounded-[1.5rem] hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1">
                      <Facebook className="h-6 w-6 md:h-8 md:w-8" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-sm tracking-widest mb-1">Nuestra Comunidad</h4>
                  <p className="text-muted-foreground font-bold text-xs md:text-sm">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-10 md:pt-16 border-t">
            <p className="text-[10px] md:text-sm font-bold text-[#284D99]/40">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
