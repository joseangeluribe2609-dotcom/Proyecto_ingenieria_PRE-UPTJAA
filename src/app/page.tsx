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
  MessageSquare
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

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

  const benefits = [
    {
      icon: <History className="h-5 w-5 text-white" />,
      title: "Nuestra Historia",
      desc: "La UPTJAA nace con la misión de transformar la educación técnica.",
      color: "bg-gradient-to-br from-[#284D99] to-[#3b82f6]",
      modalContent: (
        <div className="space-y-4 text-sm text-[#284D99]/70 leading-relaxed font-medium">
          <p>La Universidad Politécnica Territorial José Antonio Anzoátegui (UPTJAA) es una institution pública fundada originalmente en 1977.</p>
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
        <p className="mt-4 font-bold text-primary animate-pulse uppercase tracking-tighter">Preparando portal seguro...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      <header className="container mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-4 group">
          <div className="relative w-16 h-16">
            <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
          </div>
          <span className="font-headline font-black text-headline text-3xl tracking-tighter text-[#284D99]">
            PRE-<span className="text-[#4DCEE5]">UPTJAA</span>
          </span>
        </div>
        <div className="flex items-center gap-8">
          <Link href="/login" className="text-base font-bold text-[#284D99] hover:text-[#4DCEE5] transition-all">Iniciar Sesión</Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary/90 rounded-xl px-8 h-14 text-lg font-black shadow-xl">Registrarse</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-20 flex flex-col lg:flex-row items-center gap-20">
        <div className="lg:max-w-xl space-y-8 text-center lg:text-left">
          <h1 className="text-5xl md:text-7xl font-black text-[#284D99] tracking-tighter leading-none">Forjando el futuro profesional</h1>
          <p className="text-xl text-[#284D99]/60 font-medium">Inicia tu preinscripción digital de forma rápida y segura en la universidad politécnica líder del estado.</p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link href="/register" className="flex-1">
              <Button size="lg" className="w-full h-16 text-lg font-black rounded-2xl bg-primary flex justify-between items-center px-8">
                Comenzar Registro <ArrowRight className="h-6 w-6" />
              </Button>
            </Link>
            <Button 
              onClick={handleStatusCheck}
              size="lg" 
              variant="outline" 
              className="flex-1 h-16 text-lg font-black rounded-2xl border-2 border-primary/20 bg-white hover:bg-primary/5 transition-colors group"
            >
              <span className="text-[#284D99] font-black">Ver Mi Estatus</span>
            </Button>
          </div>
        </div>

        <div className="w-full lg:flex-1 flex flex-col items-center gap-4">
          <div className="relative w-full aspect-[16/10] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white">
            <Image src={heroImage?.imageUrl || ""} alt="Hero" fill className="object-cover" priority />
          </div>
          <Link 
            href="https://maps.app.goo.gl/WmYDHLed77yA8nT19" 
            target="_blank" 
            className="text-red-600 font-black uppercase tracking-widest text-sm hover:text-red-700 transition-colors animate-pulse inline-block"
          >
            ( visitanos )
          </Link>
        </div>
      </main>

      <section className="py-24 container mx-auto px-6 grid md:grid-cols-3 gap-8">
        {benefits.map((benefit, idx) => (
          <Dialog key={idx}>
            <DialogTrigger asChild>
              <div className="bg-white p-8 rounded-[2.5rem] border shadow-md hover:shadow-xl transition-all cursor-pointer space-y-4">
                <div className={cn("p-4 rounded-2xl w-fit text-white shadow-lg", benefit.color)}>{benefit.icon}</div>
                <h3 className="text-xl font-black text-[#284D99] uppercase tracking-tighter">{benefit.title}</h3>
                <p className="text-[#284D99]/60 font-medium text-sm">{benefit.desc}</p>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-8">
              <DialogHeader>
                <div className="flex items-center gap-4 mb-4">
                  <div className={cn("p-3 rounded-xl text-white shadow-md", benefit.color)}>{benefit.icon}</div>
                  <DialogTitle className="text-2xl font-black text-[#284D99]">{benefit.title}</DialogTitle>
                </div>
              </DialogHeader>
              <div className="bg-blue-50/30 p-6 rounded-3xl border-2 border-dashed border-blue-100">{benefit.modalContent}</div>
            </DialogContent>
          </Dialog>
        ))}
      </section>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="max-w-2xl rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="p-10 bg-primary text-white">
            <div className="flex items-center gap-3 text-accent mb-4">
              <ClipboardCheck className="h-6 w-6" />
              <span className="font-black uppercase tracking-widest text-xs">Expediente Digital</span>
            </div>
            <DialogTitle className="text-4xl font-black tracking-tighter">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-10 bg-white min-h-[300px]">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="font-bold text-primary italic">Sincronizando con Firestore...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-6">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-8 bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200">
                    <div className="flex justify-between items-start gap-4 mb-6">
                      <div>
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">PNF</p>
                        <h4 className="text-2xl font-black text-primary">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/50 p-6 rounded-2xl border border-blue-200 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CalendarRange className="h-6 w-6 text-blue-600" />
                          <div>
                            <p className="text-xs font-black text-blue-800 uppercase">Cita de Inscripción</p>
                            <p className="text-xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 space-y-6">
                <AlertCircle className="h-16 w-16 text-muted-foreground/20 mx-auto" />
                <p className="text-muted-foreground font-bold italic text-lg">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-xl h-14 px-10">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <footer className="py-16 bg-white border-t mt-20">
        <div className="container mx-auto px-6 text-center space-y-12">
          <div className="max-w-4xl mx-auto space-y-10 flex flex-col items-center">
            
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="w-full h-64 md:h-80 rounded-[3rem] overflow-hidden border-4 border-white shadow-2xl relative bg-blue-50">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.064560410453!2d-64.13535942416187!3d8.873516591181825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c460f852e9e6f3d%3A0x6b77c5e9334586d0!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1717000000000!5m2!1ses!2sve" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={false} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale hover:grayscale-0 transition-all duration-700"
                />
              </div>
              
              <div className="flex flex-col items-center gap-2">
                <Link href="https://maps.app.goo.gl/sWuRsU67txqw3Hpb8" target="_blank" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-sm tracking-widest mb-1 flex items-center justify-center gap-2 group-hover:text-accent transition-colors">
                    <MapPin className="h-4 w-4 text-accent" /> Sede Principal
                  </h4>
                </Link>
                <p className="text-muted-foreground font-medium text-sm">San José de Guanipa, Estado Anzoátegui</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center w-full">
              <div className="flex flex-col items-center gap-6">
                <div className="p-6 bg-primary/5 rounded-[2.5rem] border-2 border-dashed border-primary/10">
                  <Phone className="h-10 w-10 text-primary" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-sm tracking-widest mb-1">Atención</h4>
                  <p className="text-2xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex gap-4">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 bg-primary/5 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-lg">
                      <Instagram className="h-7 w-7" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 bg-primary/5 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-lg">
                      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-4 bg-primary/5 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-lg">
                      <Facebook className="h-7 w-7" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-sm tracking-widest mb-1">Redes Sociales</h4>
                  <p className="text-muted-foreground font-medium text-sm">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-12 border-t">
            <p className="text-sm font-bold text-[#284D99]/40">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
