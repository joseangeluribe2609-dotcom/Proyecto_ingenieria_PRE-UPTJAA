'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { 
  ArrowRight, 
  ClipboardCheck, 
  BookOpen, 
  MapPin, 
  ExternalLink, 
  Phone, 
  Instagram, 
  Facebook, 
  History, 
  Users, 
  MousePointer2,
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarRange,
  MessageSquare,
  Loader2,
  IdCard,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const myRegistrationsQuery = useMemoFirebase(() => {
    // Solo buscamos registros si el usuario está autenticado y NO es anónimo
    if (!user || user.isAnonymous) return null;
    return query(collection(db, "preRegistrations"), where("studentId", "==", user.uid));
  }, [db, user]);
  
  const { data: myRegistrations, isLoading: loadingRegs } = useCollection(myRegistrationsQuery);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const fallbackLogo = "https://picsum.photos/seed/logo/200/200";
  const fallbackHero = "https://picsum.photos/seed/hero/1200/800";

  const googleMapsUrl = "https://maps.app.goo.gl/StTeYA2LdqK3qZ3y8";
  const facebookUrl = "https://www.facebook.com/people/UPT-Jos%C3%A9-Antonio-Anzo%C3%A1tegui-Uptjaa/100064183145081/#";

  const benefits = [
    {
      icon: <History className="h-5 w-5 text-white" />,
      title: "Un poco sobre nosotros",
      desc: "La UPTJAA nace con la misión de transformar la educación técnica en Venezuela.",
      color: "bg-gradient-to-br from-[#284D99] to-[#3b82f6]",
      modalContent: (
        <div className="space-y-4 text-base text-[#284D99]/70 leading-relaxed font-medium">
          <p>
            La Universidad Politécnica Territorial José Antonio Anzoátegui (UPTJAA) es una institución pública de educación universitaria fundada originalmente el 6 de mayo de 1977 como el IUTET.
          </p>
          <p>
            Tras su transformación oficial el 2 de mayo de 2014 bajo la Misión Alma Mater, se consolidó como un eje educativo estratégico con sede principal en El Tigre (Carretera Nacional El Tigre-Bolívar) y núcleos operativos en Anaco, Barcelona y Pariaguán, enfocados en el desarrollo territorial y la formación técnica bajo el principio de "Aprender Haciendo".
          </p>
        </div>
      )
    },
    {
      icon: <BookOpen className="h-5 w-5 text-white" />,
      title: "PNFs Disponibles",
      desc: "Consulta la oferta académica actual y un resumen de nuestras carreras.",
      color: "bg-gradient-to-br from-[#4DCEE5] to-[#284D99]",
      modalContent: (
        <div className="space-y-4">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Programas Nacionales de Formación</p>
          <div className="grid gap-3">
            {[
              { name: "Informática", desc: "Desarrollo de software, gestión de redes, ciberseguridad y análisis de datos." },
              { name: "Administración", desc: "Gestión eficiente de recursos, planificación estratégica y liderazgo." },
              { name: "Contaduría", desc: "Registro, control y análisis financiero bajo estándares internacionales." },
              { name: "Turismo", desc: "Gestión de servicios hoteleros y promoción del patrimonio cultural." },
              { name: "Educación Inicial", desc: "Atención pedagógica integral para el desarrollo de niños y niñas." }
            ].map((pnf) => (
              <div key={pnf.name} className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                <h4 className="font-black text-[#284D99] text-base mb-1">{pnf.name}</h4>
                <p className="text-xs text-[#284D99]/70 leading-relaxed">{pnf.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      icon: <Users className="h-5 w-5 text-white" />,
      title: "Valores Sólidos",
      desc: "Formamos ciudadanos con consciencia social y ética profesional.",
      color: "bg-gradient-to-br from-[#1e3a8a] to-[#4DCEE5]",
      modalContent: (
        <div className="space-y-4">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Valores Institucionales</p>
          <div className="grid gap-3">
            {[
              { name: "Aprender Haciendo", desc: "La teoría se aplica directamente a la práctica para solucionar problemas reales." },
              { name: "Compromiso Social", desc: "Su objetivo es transformar y ayudar al desarrollo del estado Anzoátegui." },
              { name: "Ética y Transparencia", desc: "Actuar con honestidad en los procesos académicos y administrativos." },
              { name: "Soberanía e Identidad", desc: "Fomentar el orgullo por lo nacional y la independencia tecnológica." },
              { name: "Integralidad", desc: "Ver al estudiante como un ciudadano con valores humanos y sentido de justicia." }
            ].map((valor) => (
              <div key={valor.name} className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                <h4 className="font-black text-[#284D99] text-base mb-1">{valor.name}</h4>
                <p className="text-xs text-[#284D99]/70 leading-relaxed">{valor.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    }
  ];

  const handleStatusCheck = () => {
    if (!user || user.isAnonymous) {
      router.push("/login");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden selection:bg-[#4DCEE5]/30">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] left-[-10%] w-[30%] h-[30%] bg-[#4DCEE5]/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <header className="container mx-auto px-4 md:px-6 py-4 md:py-6 flex justify-between items-center relative z-10 animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="flex items-center gap-4 group">
          <div className="relative w-12 h-12 md:w-16 md:h-16 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110">
            <Image 
              src={logoImage?.imageUrl || fallbackLogo} 
              alt="Logo PRE-UPTJAA" 
              fill 
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-black text-2xl md:text-3xl tracking-tighter text-[#284D99] drop-shadow-sm">
              PRE-<span className="text-[#4DCEE5] animate-pulse">UPTJAA</span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <Link href="/login" className="text-base font-bold text-[#284D99] hover:text-[#4DCEE5] transition-all duration-300 relative group">
            Iniciar Sesión
            <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full" />
          </Link>
          <Link href="/register">
            <Button className="bg-gradient-to-r from-[#284D99] to-[#1e3a8a] hover:from-[#1e3a8a] hover:to-[#284D99] rounded-xl px-4 md:px-8 py-2 text-sm md:text-lg font-black shadow-xl shadow-blue-900/30 transition-all hover:scale-105 active:scale-95 border-none h-10 md:h-14">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        <section className="container mx-auto px-4 md:px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center justify-center gap-10 md:gap-20">
          <div className="flex flex-col space-y-4 text-center lg:text-left animate-in fade-in slide-in-from-left-10 duration-1000 delay-200 lg:max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-blue-100 shadow-sm self-center lg:self-start mb-1">
              <span className="text-[#284D99] font-black text-[10px] md:text-xs tracking-widest uppercase">
                Admisiones {currentYear || '2026'} Abiertas
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-headline font-black text-[#284D99] leading-tight tracking-tighter">
              Forjando el futuro
            </h1>

            <p className="text-sm md:text-base text-[#284D99]/60 max-w-sm mx-auto lg:mx-0 leading-relaxed font-semibold">
              Tu camino profesional comienza en la <span className="text-[#284D99] font-black">UPTJAA</span>. Inicia tu preinscripción digital de forma rápida y segura.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full max-w-sm mx-auto lg:mx-0">
              <Link href="/register" className="flex-1 group">
                <Button size="lg" className="w-full h-12 md:h-14 text-sm md:text-base font-black flex justify-between items-center rounded-xl bg-gradient-to-br from-[#284D99] to-[#1e3a8a] hover:shadow-[0_10px_30px_-10px_rgba(40,77,153,0.3)] px-6 transition-all">
                  Comenzar
                  <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
              </Link>

              <div className="flex-1">
                {user && !user.isAnonymous ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="lg" variant="outline" className="flex-1 w-full h-12 md:h-14 text-sm md:text-base font-black rounded-xl border-2 border-white bg-white/50 backdrop-blur-xl text-[#284D99] hover:bg-white hover:text-[#284D99] shadow-lg transition-all">
                        Ver Mi Estatus
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
                      <DialogHeader className="p-8 bg-primary text-white">
                        <div className="flex items-center gap-3 text-accent mb-4">
                          <ClipboardCheck className="h-6 w-6" />
                          <span className="font-black uppercase tracking-widest text-xs">Consulta de Estatus</span>
                        </div>
                        <DialogTitle className="text-3xl font-black tracking-tighter">Mi Solicitud Actual</DialogTitle>
                        <DialogDescription className="text-white/70 font-bold">Datos sincronizados con Firestore UPTJAA</DialogDescription>
                      </DialogHeader>
                      <div className="p-8 bg-white space-y-6">
                        {loadingRegs ? (
                          <div className="flex flex-col items-center py-12 gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="font-bold text-primary">Buscando expediente...</p>
                          </div>
                        ) : myRegistrations && myRegistrations.length > 0 ? (
                          <div className="space-y-6">
                            {myRegistrations.map((reg) => (
                              <div key={reg.id} className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                  <div className="space-y-4">
                                    <div>
                                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">PNF Seleccionado</p>
                                      <h4 className="text-xl font-black text-primary">{reg.careerName}</h4>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <div className={cn(
                                        "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                      )}>
                                        {reg.status}
                                      </div>
                                    </div>
                                  </div>
                                  {reg.appointmentDate && (
                                    <div className="bg-blue-100/50 p-4 rounded-2xl border border-blue-200 text-center flex flex-col justify-center min-w-[150px]">
                                      <CalendarRange className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                                      <p className="text-sm font-black text-blue-800">Cita Presencial</p>
                                      <p className="text-lg font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                                    </div>
                                  )}
                                </div>
                                {reg.notes && (
                                  <div className="mt-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                    <div className="flex items-center gap-2 text-orange-700 text-[10px] font-black uppercase mb-1">
                                      <MessageSquare className="h-3 w-3" /> Notas del Admin
                                    </div>
                                    <p className="text-sm font-medium text-orange-900">{reg.notes}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12 space-y-4">
                            <AlertCircle className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                            <p className="text-muted-foreground font-bold italic">Aún no has completado ninguna preinscripción.</p>
                            <Link href="/dashboard" className="inline-block">
                              <Button className="bg-accent text-white font-black rounded-xl">Ir al Catálogo</Button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Button 
                    onClick={handleStatusCheck}
                    size="lg" 
                    variant="outline" 
                    className="flex-1 w-full h-12 md:h-14 text-sm md:text-base font-black rounded-xl border-2 border-white bg-white/50 backdrop-blur-xl text-[#284D99] hover:bg-white hover:text-[#284D99] shadow-lg transition-all"
                  >
                    Ver Mi Estatus
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="relative flex flex-col justify-center items-center animate-in fade-in zoom-in-95 duration-1000 delay-500 mt-6 lg:mt-0 gap-4 w-full max-w-4xl">
            <div className="relative w-full aspect-[16/10] rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl bg-white p-1 border-2 border-white group">
              <div className="relative w-full h-full rounded-[1.8rem] md:rounded-[2.3rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || fallbackHero}
                  alt="Sede UPTJAA"
                  fill
                  sizes="(max-width: 768px) 100vw, 70vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  priority
                />
              </div>
            </div>
            
            <div className="pt-1">
              <Link href={googleMapsUrl} target="_blank" className="inline-flex items-center gap-2 text-[#284D99] hover:text-[#4DCEE5] font-black text-sm md:text-lg transition-all hover:scale-105 group">
                Visita nuestra sede
                <MapPin className="h-4 w-4 md:h-5 md:w-5 text-[#284D99] group-hover:animate-bounce" />
              </Link>
            </div>
          </div>
        </section>

        <section className="py-12 md:py-16 relative">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-10 space-y-1 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <h2 className="text-xl md:text-3xl font-black text-[#284D99] tracking-tighter">Tu éxito es nuestro <span className="text-[#4DCEE5]">objetivo</span></h2>
              <div className="w-10 h-1 bg-gradient-to-r from-[#4DCEE5] to-[#284D99] mx-auto rounded-full" />
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {benefits.map((benefit, idx) => (
                <Dialog key={idx}>
                  <DialogTrigger asChild>
                    <div 
                      className="group relative rounded-[1.8rem] bg-white border border-gray-100 shadow-md transition-all duration-500 hover:shadow-xl cursor-pointer p-6 text-center space-y-3"
                    >
                      <div className={`mx-auto p-3 rounded-xl ${benefit.color} shadow-lg group-hover:scale-110 transition-transform duration-500 w-fit`}>
                        {benefit.icon}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base md:text-lg font-black text-[#284D99] group-hover:text-[#4DCEE5] transition-colors uppercase tracking-tighter">{benefit.title}</h3>
                        <p className="text-xs md:text-sm text-[#284D99]/60 leading-relaxed font-semibold">{benefit.desc}</p>
                        <div className="pt-2 flex items-center justify-center gap-1.5 text-[#4DCEE5] font-black text-[10px] md:text-xs uppercase tracking-widest animate-pulse">
                          <MousePointer2 className="h-3 w-3" />
                          (Presiona aquí para entrar)
                        </div>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-sm md:max-w-md rounded-[2rem] border-none shadow-3xl p-6 overflow-hidden max-h-[85vh] flex flex-col">
                    <DialogHeader className="mb-4 shrink-0">
                      <DialogTitle className="text-lg md:text-xl font-black text-[#284D99] flex items-center gap-3 tracking-tighter">
                        <div className={`p-2.5 rounded-xl ${benefit.color} text-white shadow-lg`}>
                          {benefit.icon}
                        </div>
                        {benefit.title}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="bg-blue-50/30 p-5 rounded-[1.5rem] border-2 border-dashed border-blue-100 overflow-y-auto">
                      {benefit.modalContent}
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </section>

        <section className="py-10 bg-gradient-to-b from-[#F1F5F9] to-white relative overflow-hidden">
          <div className="container mx-auto px-4 md:px-6 max-w-3xl relative z-10">
            <div className="bg-white rounded-[2rem] overflow-hidden shadow-lg border-2 border-white flex flex-col animate-in fade-in duration-1000">
              <div className="p-6 flex flex-col justify-center space-y-2 text-center">
                <div className="inline-flex items-center justify-center gap-1.5 text-[#4DCEE5] font-black tracking-widest uppercase text-[10px] md:text-xs">
                  <MapPin className="h-3.5 w-3.5 animate-bounce" />
                  Ubicación Estratégica
                </div>
                <h2 className="text-xl md:text-2xl font-black text-[#284D99] leading-tight tracking-tighter">nuestra sede principal</h2>
                <p className="text-[10px] md:text-xs text-[#284D99]/50 font-semibold max-w-xl mx-auto leading-relaxed">
                  Sede Principal "Menca de Leoni". Carretera Nacional El Tigre - Ciudad Bolívar, Sector San José de Guanipa, El Tigre, Anzoátegui.
                </p>
              </div>
              <div className="w-full h-[180px] md:h-[220px] bg-muted relative">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3947.2341936411!2d-64.247644625211!3d8.887142991166744!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8dc596a77519199d%3A0xc62f790c8a52e50c!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1716321234567!5m2!1ses!2sve" 
                  className="absolute inset-0 w-full h-full border-0 grayscale-[0.2]"
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center items-center gap-3">
              {[
                { icon: <Phone className="h-3.5 w-3.5 text-[#4DCEE5]" />, text: "0412-312-9614", bg: "bg-blue-50" },
                { icon: <Instagram className="h-3.5 w-3.5 text-[#E4405F]" />, text: "@uptjaa.oficial", bg: "bg-pink-50", link: "https://www.instagram.com/uptjaa.oficial/" },
                { icon: <Phone className="h-3.5 w-3.5 text-[#1877F2]" />, text: "UPTJAA Oficial", bg: "bg-blue-50", link: facebookUrl }
              ].map((item, i) => {
                const content = (
                  <div className={`flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-100 transition-all hover:shadow-md shadow-sm min-w-[140px]`}>
                    <div className={`p-1.5 rounded-lg ${item.bg}/50`}>
                      {item.icon}
                    </div>
                    <span className="font-black text-[10px] md:text-xs text-[#284D99]">{item.text}</span>
                  </div>
                );
                return item.link ? <Link key={i} href={item.link} target="_blank">{content}</Link> : <div key={i}>{content}</div>;
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 bg-white relative z-10 border-t">
        <div className="container mx-auto px-4 md:px-6 flex flex-col items-center space-y-3">
          <div className="flex items-center gap-3 opacity-40">
            <div className="relative w-6 h-6 md:w-8 md:h-8">
              <Image src={logoImage?.imageUrl || fallbackLogo} alt="Logo UPTJAA" fill className="object-contain" />
            </div>
            <span className="text-sm md:text-lg font-black text-[#284D99]">UPTJAA</span>
          </div>
          <p className="text-[9px] md:text-[10px] font-bold text-[#284D99]/40 text-center leading-relaxed">
            &copy; {currentYear || '2026'} Universidad Politécnica Territorial José Antonio Anzoátegui.<br />
            Educación tecnológica soberana de Venezuela.
          </p>
        </div>
      </footer>
    </div>
  );
}