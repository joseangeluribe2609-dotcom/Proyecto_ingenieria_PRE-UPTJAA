'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, BookOpen, MapPin, ExternalLink, Phone, Instagram, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const fallbackLogo = "https://picsum.photos/seed/logo/200/200";
  const fallbackHero = "https://picsum.photos/seed/hero/1200/800";

  const googleMapsUrl = "https://maps.app.goo.gl/56taN4J6jASe6Y8o9";
  const facebookUrl = "https://www.facebook.com/people/UPT-Jos%C3%A9-Antonio-Anzo%C3%A1tegui-Uptjaa/100064183145081/#";

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden selection:bg-[#4DCEE5]/30">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] left-[-10%] w-[30%] h-[30%] bg-[#4DCEE5]/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <header className="container mx-auto px-4 md:px-6 py-4 md:py-8 flex justify-between items-center relative z-10 animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="flex items-center gap-2 md:gap-8 group">
          <div className="relative w-12 h-12 md:w-28 md:h-28 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110">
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
            <span className="font-headline font-black text-2xl md:text-6xl tracking-tighter text-[#284D99] drop-shadow-sm">
              PRE-<span className="text-[#4DCEE5] animate-pulse">UPTJAA</span>
            </span>
            <div className="h-1 md:h-1.5 w-0 group-hover:w-full bg-[#4DCEE5] transition-all duration-500 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <Link href="/login" className="text-sm md:text-xl font-bold text-[#284D99] hover:text-[#4DCEE5] transition-all duration-300 relative group hidden xs:block">
            Iniciar Sesión
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4DCEE5] transition-all group-hover:w-full" />
          </Link>
          <Link href="/register">
            <Button className="bg-gradient-to-r from-[#284D99] to-[#1e3a8a] hover:from-[#1e3a8a] hover:to-[#284D99] rounded-xl md:rounded-2xl px-4 md:px-10 py-4 md:py-7 text-sm md:text-xl font-black shadow-xl shadow-blue-900/20 transition-all hover:scale-105 active:scale-95 border-none h-auto">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        <section className="container mx-auto px-4 md:px-6 py-8 md:py-28 grid lg:grid-cols-2 gap-10 md:gap-20 items-center">
          <div className="flex flex-col space-y-6 md:space-y-10 text-center lg:text-left animate-in fade-in slide-in-from-left-10 duration-1000 delay-200">
            <div className="inline-flex items-center gap-3 px-4 md:px-6 py-1.5 md:py-2 rounded-full bg-white border border-blue-100 shadow-sm self-center lg:self-start mb-1 md:mb-2">
              <span className="text-[#284D99] font-bold text-[10px] md:text-sm tracking-widest uppercase">
                Admisiones {currentYear || '...'} Abiertas
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-8xl font-headline font-black text-[#284D99] leading-tight md:leading-[1.05] tracking-tight">
              Forjando<br />
              <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#4DCEE5] to-[#284D99] animate-gradient">
                el futuro
              </span>
            </h1>

            <p className="text-lg md:text-3xl text-[#284D99]/60 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Tu camino profesional comienza en la <span className="text-[#284D99] font-bold">UPTJAA</span>. Inicia tu preinscripción digital de forma rápida y segura.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 md:gap-6 pt-4 md:pt-6 w-full max-w-[500px] mx-auto lg:mx-0">
              <Link href="/register" className="flex-1 group">
                <Button size="lg" className="w-full h-16 md:h-24 text-lg md:text-2xl font-black flex justify-between items-center rounded-2xl md:rounded-3xl bg-gradient-to-br from-[#284D99] to-[#1e3a8a] hover:shadow-2xl hover:shadow-[#284D99]/40 px-8 md:px-12 transition-all group-hover:-translate-y-2 group-hover:scale-[1.02]">
                  Comenzar
                  <ArrowRight className="h-6 w-6 md:h-8 md:w-8 transition-transform group-hover:translate-x-3" />
                </Button>
              </Link>
              <Link href="/login" className="flex-1">
                <Button size="lg" variant="outline" className="w-full h-16 md:h-24 text-base md:text-xl font-bold rounded-2xl md:rounded-3xl border-2 md:border-4 border-white bg-white/50 backdrop-blur-md text-[#284D99] hover:bg-white hover:border-[#4DCEE5]/20 shadow-xl transition-all hover:-translate-y-2 hover:text-[#284D99]">
                  Ver Mi Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center items-center animate-in fade-in zoom-in-95 duration-1000 delay-500 mt-10 lg:mt-0">
            <div className="relative w-full max-w-[700px] aspect-[4/3] rounded-[2rem] md:rounded-[4rem] overflow-hidden shadow-[0_20px_50px_-10px_rgba(40,77,153,0.3)] bg-white p-3 md:p-6 border-2 md:border-4 border-white group">
              <div className="relative w-full h-full rounded-[1.5rem] md:rounded-[3rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || fallbackHero}
                  alt="Sede UPTJAA"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#284D99]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
            <div className="absolute -top-5 md:-top-10 -right-5 md:-right-10 w-20 md:w-40 h-20 md:h-40 bg-gradient-to-br from-[#4DCEE5] to-transparent rounded-full blur-3xl opacity-30 animate-pulse" />
            <div className="absolute -bottom-5 md:-bottom-10 -left-5 md:-left-10 w-20 md:w-40 h-20 md:h-40 bg-gradient-to-tr from-[#284D99] to-transparent rounded-full blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1.5s' }} />
          </div>
        </section>

        <section className="py-16 md:py-32 relative">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-16 md:mb-24 space-y-4 md:space-y-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-[#284D99] tracking-tight">Tu éxito es nuestro <span className="text-[#4DCEE5]">objetivo</span></h2>
              <div className="w-16 md:w-32 h-1.5 md:h-2.5 bg-gradient-to-r from-[#4DCEE5] to-[#284D99] mx-auto rounded-full" />
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-12 max-w-7xl mx-auto">
              {[
                {
                  icon: <ClipboardCheck className="h-10 w-10 md:h-14 md:w-14 text-white" />,
                  title: "Digital y Veloz",
                  desc: "Sin colas innecesarias. Carga tus documentos y gestiona todo desde tu cuenta personal.",
                  color: "bg-gradient-to-br from-[#284D99] to-[#3b82f6]"
                },
                {
                  icon: <BookOpen className="h-10 w-10 md:h-14 md:w-14 text-white" />,
                  title: "PNFs Modernos",
                  desc: "Carreras actualizadas que responden a la realidad tecnológica e industrial de Venezuela.",
                  color: "bg-gradient-to-br from-[#4DCEE5] to-[#284D99]"
                },
                {
                  icon: <MapPin className="h-10 w-10 md:h-14 md:w-14 text-white" />,
                  title: "Valores Sólidos",
                  desc: "Formamos ciudadanos con consciencia social, pensamiento crítico y ética profesional.",
                  color: "bg-gradient-to-br from-[#1e3a8a] to-[#4DCEE5]"
                }
              ].map((benefit, idx) => (
                <div 
                  key={idx} 
                  className="group relative p-0.5 md:p-1 pb-1 md:pb-1.5 rounded-[2.5rem] md:rounded-[3.5rem] bg-white border border-gray-100 shadow-xl md:shadow-2xl transition-all duration-700 hover:-translate-y-4 md:hover:-translate-y-6 hover:shadow-blue-900/10 animate-in fade-in slide-in-from-bottom-12 duration-1000" 
                  style={{ animationDelay: `${idx * 200}ms` }}
                >
                  <div className="p-8 md:p-12 h-full rounded-[2.2rem] md:rounded-[3.2rem] bg-white flex flex-col items-center text-center space-y-6 md:space-y-10">
                    <div className={`p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] ${benefit.color} shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                      {benefit.icon}
                    </div>
                    <div className="space-y-4 md:space-y-6">
                      <h3 className="text-2xl md:text-3xl font-black text-[#284D99] group-hover:text-[#4DCEE5] transition-colors">{benefit.title}</h3>
                      <p className="text-base md:text-xl text-[#284D99]/60 leading-relaxed font-medium">{benefit.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-32 bg-gradient-to-b from-[#F1F5F9] to-white relative overflow-hidden">
          <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
            <div className="bg-white rounded-[2.5rem] md:rounded-[4rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-white flex flex-col lg:flex-row animate-in fade-in duration-1000">
              <div className="p-8 md:p-20 lg:w-1/2 flex flex-col justify-center space-y-6 md:space-y-10">
                <div className="inline-flex items-center gap-2 md:gap-3 text-[#4DCEE5] font-black tracking-widest uppercase text-xs md:text-base">
                  <MapPin className="h-5 w-5 md:h-7 md:w-7 animate-bounce" />
                  Ubicación Estratégica
                </div>
                <h2 className="text-3xl md:text-6xl font-black text-[#284D99] leading-tight">Encuéntranos en<br />el corazón de la zona</h2>
                <div className="space-y-6 md:space-y-8">
                  <p className="text-lg md:text-2xl text-[#284D99]/70 leading-relaxed font-bold border-l-4 md:border-l-8 border-[#4DCEE5] pl-4 md:pl-6 py-1 md:py-2">
                    Sede Principal "Menca de Leoni". Carretera Nacional El Tigre - Ciudad Bolívar, Sector San José de Guanipa, El Tigre, Anzoátegui.
                  </p>
                  <div className="flex flex-col gap-4 md:gap-6">
                    <div className="flex items-center gap-3 md:gap-4 p-4 md:p-8 rounded-2xl md:rounded-3xl bg-[#F8FAFC] border border-blue-50 transition-all hover:bg-white hover:shadow-xl hover:scale-[1.01] group">
                      <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-blue-100/50 group-hover:bg-[#4DCEE5]/20 transition-colors">
                        <Phone className="h-6 w-6 md:h-8 md:w-8 text-[#4DCEE5]" />
                      </div>
                      <span className="font-black text-lg md:text-2xl text-[#284D99]">0412-312-9614</span>
                    </div>
                    <Link 
                      href="https://www.instagram.com/uptjaa.oficial/" 
                      target="_blank"
                      className="flex items-center gap-3 md:gap-4 p-4 md:p-8 rounded-2xl md:rounded-3xl bg-[#F8FAFC] border border-pink-50 hover:bg-white hover:shadow-xl hover:scale-[1.01] transition-all group"
                    >
                      <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-pink-100/50 group-hover:bg-pink-100 transition-colors">
                        <Instagram className="h-6 w-6 md:h-8 md:w-8 text-[#E4405F]" />
                      </div>
                      <span className="font-black text-lg md:text-2xl text-[#284D99]">@uptjaa.oficial</span>
                    </Link>
                    <Link 
                      href={facebookUrl} 
                      target="_blank"
                      className="flex items-center gap-3 md:gap-4 p-4 md:p-8 rounded-2xl md:rounded-3xl bg-[#F8FAFC] border border-blue-50 hover:bg-white hover:shadow-xl hover:scale-[1.01] transition-all group"
                    >
                      <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-blue-100/50 group-hover:bg-blue-100 transition-colors">
                        <Facebook className="h-6 w-6 md:h-8 md:w-8 text-[#1877F2]" />
                      </div>
                      <span className="font-black text-lg md:text-2xl text-[#284D99]">UPTJAA Oficial Facebook</span>
                    </Link>
                  </div>
                </div>
                <Link href={googleMapsUrl} target="_blank" className="pt-4 md:pt-6">
                  <Button className="bg-gradient-to-br from-[#284D99] to-[#1e3a8a] hover:shadow-2xl hover:shadow-[#284D99]/30 text-white font-black px-8 md:px-12 py-6 md:py-9 rounded-2xl md:rounded-3xl flex items-center gap-3 md:gap-4 w-full md:w-auto justify-center text-lg md:text-xl transition-all hover:scale-105 h-auto">
                    Ir con Google Maps
                    <ExternalLink className="h-5 w-5 md:h-6 md:w-6" />
                  </Button>
                </Link>
              </div>
              <div className="lg:w-1/2 h-[300px] sm:h-[400px] lg:h-auto bg-muted relative group">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3947.2341936411!2d-64.247644625211!3d8.887142991166744!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8dc596a77519199d%3A0xc62f790c8a52e50c!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1716321234567!5m2!1ses!2sve" 
                  className="absolute inset-0 w-full h-full border-0 grayscale-[0.5] hover:grayscale-0 transition-all duration-1000"
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 md:py-20 bg-white relative z-10">
        <div className="container mx-auto px-4 md:px-6 flex flex-col items-center space-y-6 md:space-y-8">
          <div className="flex items-center gap-3 md:gap-4 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
            <div className="relative w-8 h-8 md:w-12 md:h-12">
              <Image src={logoImage?.imageUrl || fallbackLogo} alt="Logo UPTJAA" fill className="object-contain" />
            </div>
            <span className="text-xl md:text-2xl font-black text-[#284D99]">UPTJAA</span>
          </div>
          <p className="text-sm md:text-xl font-bold text-[#284D99]/40 text-center max-w-2xl leading-relaxed">
            &copy; {currentYear || '2025'} Universidad Politécnica Territorial José Antonio Anzoátegui.<br />
            Comprometidos con la educación tecnológica soberana de Venezuela.
          </p>
        </div>
      </footer>
    </div>
  );
}
