'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, BookOpen, MapPin, ExternalLink, Phone, Instagram, Facebook, History, Users } from "lucide-react";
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

export default function Home() {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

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
      icon: <History className="h-6 w-6 text-white" />,
      title: "Un poco sobre nosotros",
      desc: "La UPTJAA nace con la misión de transformar la educación técnica en Venezuela, impulsando el desarrollo soberano y la innovación constante.",
      color: "bg-gradient-to-br from-[#284D99] to-[#3b82f6]",
      modalContent: (
        <div className="space-y-4 text-sm md:text-base text-[#284D99]/70 leading-relaxed font-medium">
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
      icon: <BookOpen className="h-6 w-6 text-white" />,
      title: "PNFs Disponibles",
      desc: "Consulta la oferta académica actual y un resumen de nuestras carreras técnicas y licenciaturas.",
      color: "bg-gradient-to-br from-[#4DCEE5] to-[#284D99]",
      modalContent: (
        <div className="space-y-6">
          <p className="text-xs font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Programas Nacionales de Formación</p>
          <div className="grid gap-3">
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Informática</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Desarrollo de software, gestión de redes, ciberseguridad y análisis de datos para la soberanía tecnológica.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Administración</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Gestión eficiente de recursos, planificación estratégica y liderazgo en organizaciones públicas y privadas.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Contaduría</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Registro, control y análisis financiero bajo estándares internacionales de transparencia y ética.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Turismo</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Gestión de servicios hoteleros y promoción del patrimonio cultural y natural con enfoque sustentable.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Educación Inicial</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Atención pedagógica integral para el desarrollo cognitivo y social de niños y niñas en sus primeros años.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      icon: <Users className="h-6 w-6 text-white" />,
      title: "Valores Sólidos",
      desc: "Formamos ciudadanos con consciencia social, pensamiento crítico y ética profesional para el país.",
      color: "bg-gradient-to-br from-[#1e3a8a] to-[#4DCEE5]",
      modalContent: (
        <div className="space-y-6">
          <p className="text-xs font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Valores Institucionales</p>
          <div className="grid gap-3">
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Aprender Haciendo</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Es su valor fundamental. La teoría se aplica directamente a la práctica para solucionar problemas reales de la comunidad.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Compromiso Social</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">La universidad no es aislada; su objetivo es transformar y ayudar al desarrollo del estado Anzoátegui.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Ética y Transparencia</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Actuar con honestidad en los procesos académicos y administrativos.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Soberanía e Identidad</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Fomentar el orgullo por lo nacional y la independencia tecnológica.</p>
            </div>
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <h4 className="font-black text-[#284D99] text-sm">Integralidad</h4>
              <p className="text-xs text-[#284D99]/70 leading-relaxed">Ver al estudiante no solo como un técnico, sino como un ciudadano con valores humanos y sentido de justicia.</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden selection:bg-[#4DCEE5]/30">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] left-[-10%] w-[30%] h-[30%] bg-[#4DCEE5]/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <header className="container mx-auto px-4 md:px-6 py-6 flex justify-between items-center relative z-10 animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="flex items-center gap-3 md:gap-4 group">
          <div className="relative w-10 h-10 md:w-12 md:h-12 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110">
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
            <span className="font-headline font-black text-lg md:text-xl tracking-tighter text-[#284D99] drop-shadow-sm">
              PRE-<span className="text-[#4DCEE5] animate-pulse">UPTJAA</span>
            </span>
            <div className="h-0.5 w-0 group-hover:w-full bg-[#4DCEE5] transition-all duration-500 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <Link href="/login" className="text-xs md:text-sm font-bold text-[#284D99] hover:text-[#4DCEE5] transition-all duration-300 relative group hidden xs:block">
            Iniciar Sesión
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4DCEE5] transition-all group-hover:w-full" />
          </Link>
          <Link href="/register">
            <Button className="bg-gradient-to-r from-[#284D99] to-[#1e3a8a] hover:from-[#1e3a8a] hover:to-[#284D99] rounded-xl px-4 md:px-6 py-2 text-xs md:text-sm font-black shadow-xl shadow-blue-900/20 transition-all hover:scale-105 active:scale-95 border-none h-10 md:h-11">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        <section className="container mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-32">
          <div className="flex flex-col space-y-4 text-center lg:text-left animate-in fade-in slide-in-from-left-10 duration-1000 delay-200 lg:max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-blue-100 shadow-sm self-center lg:self-start mb-2">
              <span className="text-[#284D99] font-bold text-[10px] md:text-xs tracking-widest uppercase">
                Admisiones {currentYear || '2026'} Abiertas
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-6xl font-headline font-black text-[#284D99] leading-tight tracking-tight">
              Forjando el futuro
            </h1>

            <p className="text-sm md:text-lg text-[#284D99]/60 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
              Tu camino profesional comienza en la <span className="text-[#284D99] font-bold">UPTJAA</span>. Inicia tu preinscripción digital de forma rápida y segura.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full max-w-md mx-auto lg:mx-0">
              <Link href="/register" className="flex-1 group">
                <Button size="lg" className="w-full h-12 md:h-14 text-sm md:text-base font-black flex justify-between items-center rounded-xl bg-gradient-to-br from-[#284D99] to-[#1e3a8a] hover:shadow-2xl hover:shadow-[#284D99]/40 px-8 transition-all group-hover:-translate-y-1 group-hover:scale-[1.02]">
                  Comenzar
                  <ArrowRight className="h-4 w-4 md:h-5 md:w-5 transition-transform group-hover:translate-x-2" />
                </Button>
              </Link>
              <Link href="/login" className="flex-1">
                <Button size="lg" variant="outline" className="w-full h-12 md:h-14 text-sm md:text-base font-bold rounded-xl border-2 border-white bg-white/50 backdrop-blur-md text-[#284D99] hover:bg-white hover:border-[#4DCEE5]/20 shadow-xl transition-all hover:-translate-y-1 hover:text-[#284D99]">
                  Ver Mi Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex flex-col justify-center items-center animate-in fade-in zoom-in-95 duration-1000 delay-500 mt-4 lg:mt-0 gap-4 lg:max-w-[500px]">
            <div className="relative w-full max-w-[400px] aspect-[4/3] rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-[0_15px_30px_-10px_rgba(40,77,153,0.2)] bg-white p-1 border border-white group">
              <div className="relative w-full h-full rounded-[1.2rem] md:rounded-[1.8rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || fallbackHero}
                  alt="Sede UPTJAA"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#284D99]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
            
            <div className="pt-2">
              <Link href={googleMapsUrl} target="_blank" className="inline-flex items-center gap-3 text-[#284D99] hover:text-[#4DCEE5] font-black text-xs md:text-sm transition-all hover:scale-105 group">
                Visita nuestra sede
                <MapPin className="h-4 w-4 md:h-5 md:w-5 text-[#284D99] group-hover:animate-bounce" />
              </Link>
            </div>
          </div>
        </section>

        <section className="py-8 md:py-16 relative">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-8 md:mb-12 space-y-2 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#284D99] tracking-tight">Tu éxito es nuestro <span className="text-[#4DCEE5]">objetivo</span></h2>
              <div className="w-12 md:w-16 h-1 bg-gradient-to-r from-[#4DCEE5] to-[#284D99] mx-auto rounded-full" />
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
              {benefits.map((benefit, idx) => {
                const CardContent = (
                  <div className="p-6 md:p-8 h-full rounded-[1.2rem] md:rounded-[1.8rem] bg-white flex flex-col items-center text-center space-y-4">
                    <div className={`p-3 md:p-4 rounded-2xl ${benefit.color} shadow-lg group-hover:scale-110 transition-all duration-500`}>
                      {benefit.icon}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm md:text-base font-black text-[#284D99] group-hover:text-[#4DCEE5] transition-colors uppercase tracking-tight">{benefit.title}</h3>
                      <p className="text-xs md:text-sm text-[#284D99]/60 leading-relaxed font-medium">{benefit.desc}</p>
                    </div>
                  </div>
                );

                const CardWrapper = (
                  <div 
                    key={idx} 
                    className={`group relative rounded-[1.3rem] md:rounded-[2rem] bg-white border border-gray-100 shadow-sm transition-all duration-700 hover:-translate-y-2 hover:shadow-xl animate-in fade-in slide-in-from-bottom-12 duration-1000 ${benefit.modalContent ? 'cursor-pointer' : ''}`} 
                    style={{ animationDelay: `${idx * 150}ms` }}
                  >
                    {CardContent}
                  </div>
                );

                if (benefit.modalContent) {
                  return (
                    <Dialog key={idx}>
                      <DialogTrigger asChild>
                        {CardWrapper}
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl rounded-[2.5rem] border-none shadow-2xl p-8 md:p-12 overflow-hidden">
                        <DialogHeader className="mb-6">
                          <DialogTitle className="text-xl md:text-2xl font-black text-[#284D99] flex items-center gap-4 tracking-tighter">
                            <div className={`p-3 rounded-2xl ${benefit.color} text-white shadow-xl`}>
                              {benefit.icon}
                            </div>
                            {benefit.title}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="bg-blue-50/30 p-6 md:p-10 rounded-[2rem] border-2 border-dashed border-blue-100">
                          {benefit.modalContent}
                        </div>
                      </DialogContent>
                    </Dialog>
                  );
                }

                return CardWrapper;
              })}
            </div>
          </div>
        </section>

        <section className="py-8 md:py-16 bg-gradient-to-b from-[#F1F5F9] to-white relative overflow-hidden">
          <div className="container mx-auto px-4 md:px-6 max-w-5xl relative z-10">
            <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-xl border border-white flex flex-col animate-in fade-in duration-1000">
              <div className="p-8 flex flex-col justify-center space-y-2 text-center">
                <div className="inline-flex items-center justify-center gap-3 text-[#4DCEE5] font-black tracking-widest uppercase text-xs md:text-sm">
                  <MapPin className="h-5 w-5 animate-bounce" />
                  Ubicación Estratégica
                </div>
                <h2 className="text-lg md:text-2xl font-black text-[#284D99] leading-tight">Nuestra Sede</h2>
                <p className="text-xs md:text-sm text-[#284D99]/50 font-medium max-w-2xl mx-auto leading-relaxed">
                  Sede Principal "Menca de Leoni". Carretera Nacional El Tigre - Ciudad Bolívar, Sector San José de Guanipa, El Tigre, Anzoátegui.
                </p>
              </div>
              <div className="w-full h-[200px] sm:h-[250px] md:h-[300px] bg-muted relative group">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3947.2341936411!2d-64.247644625211!3d8.887142991166744!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8dc596a77519199d%3A0xc62f790c8a52e50c!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1716321234567!5m2!1ses!2sve" 
                  className="absolute inset-0 w-full h-full border-0 grayscale-[0.3] hover:grayscale-0 transition-all duration-1000"
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center items-center gap-4 md:gap-6">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-blue-50 transition-all hover:shadow-md hover:scale-[1.02] group shadow-sm min-w-[150px]">
                <div className="p-2 rounded-xl bg-blue-100/50 group-hover:bg-[#4DCEE5]/20 transition-colors">
                  <Phone className="h-5 w-5 text-[#4DCEE5]" />
                </div>
                <span className="font-black text-xs md:text-sm text-[#284D99]">0412-312-9614</span>
              </div>
              <Link 
                href="https://www.instagram.com/uptjaa.oficial/" 
                target="_blank"
                className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-pink-50 hover:shadow-md hover:scale-[1.02] transition-all group shadow-sm min-w-[150px]"
              >
                <div className="p-2 rounded-xl bg-pink-100/50 group-hover:bg-pink-100 transition-colors">
                  <Instagram className="h-5 w-5 text-[#E4405F]" />
                </div>
                <span className="font-black text-xs md:text-sm text-[#284D99]">@uptjaa.oficial</span>
              </Link>
              <Link 
                href={facebookUrl} 
                target="_blank"
                className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-blue-50 hover:shadow-md hover:scale-[1.02] transition-all group shadow-sm min-w-[150px]"
              >
                <div className="p-2 rounded-xl bg-blue-100/50 group-hover:bg-blue-100 transition-colors">
                  <Facebook className="h-5 w-5 text-[#1877F2]" />
                </div>
                <span className="font-black text-xs md:text-sm text-[#284D99]">UPTJAA Oficial</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 md:py-8 bg-white relative z-10 border-t">
        <div className="container mx-auto px-4 md:px-6 flex flex-col items-center space-y-2">
          <div className="flex items-center gap-3 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
            <div className="relative w-5 h-5 md:w-6 md:h-6">
              <Image src={logoImage?.imageUrl || fallbackLogo} alt="Logo UPTJAA" fill className="object-contain" />
            </div>
            <span className="text-xs md:text-sm font-black text-[#284D99]">UPTJAA</span>
          </div>
          <p className="text-[10px] md:text-xs font-bold text-[#284D99]/40 text-center max-w-md leading-relaxed">
            &copy; {currentYear || '2026'} Universidad Politécnica Territorial José Antonio Anzoátegui.<br />
            Comprometidos con la educación tecnológica soberana de Venezuela.
          </p>
        </div>
      </footer>
    </div>
  );
}
