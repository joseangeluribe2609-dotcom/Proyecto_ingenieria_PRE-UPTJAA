import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, BookOpen, MapPin, ExternalLink, Phone, Instagram, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const fallbackLogo = "https://picsum.photos/seed/logo/200/200";
  const fallbackHero = "https://picsum.photos/seed/hero/1200/800";

  const googleMapsUrl = "https://maps.app.goo.gl/56taN4J6jASe6Y8o9";
  const facebookUrl = "https://www.facebook.com/people/UPT-Jos%C3%A9-Antonio-Anzo%C3%A1tegui-Uptjaa/100064183145081/#";

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] selection:bg-[#4DCEE5]/30">
      {/* Header con entrada suave */}
      <header className="container mx-auto px-6 py-10 flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 md:w-32 md:h-32 transition-transform hover:scale-105 duration-300">
            <Image 
              src={logoImage?.imageUrl || fallbackLogo} 
              alt="Logo PRE-UPTJAA" 
              fill 
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-contain"
              priority
            />
          </div>
          <span className="font-headline font-black text-3xl md:text-5xl tracking-tighter text-[#284D99]">
            PRE-<span className="text-[#4DCEE5] drop-shadow-sm">UPTJAA</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <Link href="/login" className="text-lg font-bold text-[#284D99] hover:text-[#4DCEE5] transition-all duration-300">
            Iniciar Sesión
          </Link>
          <Link href="/register">
            <Button className="bg-[#284D99] hover:bg-[#284D99]/90 rounded-xl px-8 py-6 text-lg font-black shadow-lg shadow-blue-900/10 transition-all hover:scale-105 active:scale-95">
              Registrarse
            </Button>
          </Link>
        </div>
        {/* Mobile menu button could go here if needed, but keeping it simple for now */}
      </header>

      <main className="flex-1">
        {/* Hero Section con animaciones escalonadas */}
        <section className="container mx-auto px-6 py-12 md:py-20 grid md:grid-cols-2 gap-16 items-center">
          <div className="flex flex-col space-y-8 text-center md:text-left animate-in fade-in slide-in-from-left-8 duration-1000 delay-200">
            <h1 className="text-5xl md:text-8xl font-headline font-extrabold text-[#284D99] leading-[1.1] tracking-tight">
              Forjando<br />el <span className="text-[#4DCEE5]">futuro</span>
            </h1>

            <p className="text-xl md:text-2xl text-[#284D99]/70 max-w-lg mx-auto md:mx-0 leading-relaxed">
              Bienvenido al portal oficial. Inicia tu proceso de preinscripción en la Universidad Politécnica Territorial José Antonio Anzoátegui.
            </p>

            <div className="flex flex-col gap-5 pt-4 w-full max-w-[380px] mx-auto md:mx-0">
              <Link href="/register" className="group">
                <Button size="lg" className="w-full h-20 text-xl font-black flex justify-between items-center rounded-2xl bg-[#284D99] hover:bg-[#284D99]/90 px-10 shadow-xl shadow-blue-900/20 transition-all group-hover:shadow-[#4DCEE5]/20 group-hover:-translate-y-1">
                  Empezar ahora
                  <ArrowRight className="h-7 w-7 transition-transform group-hover:translate-x-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full h-16 text-lg font-bold rounded-2xl border-2 border-gray-100 bg-white text-gray-400 hover:text-[#284D99] hover:border-[#284D99]/20 shadow-md transition-all hover:bg-gray-50">
                  Consultar Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center items-center animate-in fade-in zoom-in-95 duration-1000 delay-500">
            <div className="relative w-full max-w-[650px] aspect-[4/3] rounded-[3.5rem] overflow-hidden shadow-2xl bg-white p-4 border border-gray-100 group">
              <div className="relative w-full h-full rounded-[2.5rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || fallbackHero}
                  alt="Fachada UPTJAA"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  data-ai-hint="university building exterior"
                  priority
                />
              </div>
            </div>
            {/* Elemento decorativo flotante */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#4DCEE5]/20 blur-3xl rounded-full animate-pulse" />
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-[#284D99]/10 blur-3xl rounded-full animate-pulse" />
          </div>
        </section>

        {/* Features Section con hover dinámico */}
        <section className="py-24 bg-white/40 backdrop-blur-sm">
          <div className="container mx-auto px-6">
            <div className="text-center mb-20 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h2 className="text-4xl md:text-5xl font-black text-[#284D99]">¿Por qué elegir la UPTJAA?</h2>
              <div className="w-24 h-1.5 bg-[#4DCEE5] mx-auto rounded-full" />
            </div>
            
            <div className="grid md:grid-cols-3 gap-10 max-w-7xl mx-auto">
              {[
                {
                  icon: <ClipboardCheck className="h-10 w-10 text-[#4DCEE5]" />,
                  title: "Proceso Sencillo",
                  desc: "Preinscríbete desde cualquier lugar y adjunta tus documentos digitalmente en pocos minutos."
                },
                {
                  icon: <BookOpen className="h-10 w-10 text-[#4DCEE5]" />,
                  title: "Carreras de Futuro",
                  desc: "Nuestros Programas Nacionales de Formación están diseñados para las demandas del mañana."
                },
                {
                  icon: <div className="relative w-12 h-12">
                    <Image 
                      src={logoImage?.imageUrl || fallbackLogo} 
                      alt="Logo Icon" 
                      fill 
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-contain" 
                    />
                  </div>,
                  title: "Excelencia Académica",
                  desc: "Formación profesional de alto nivel con un profundo compromiso social y humanista."
                }
              ].map((feature, idx) => (
                <div key={idx} className="group p-12 rounded-[2.5rem] bg-white border border-gray-100 shadow-xl shadow-gray-200/40 flex flex-col items-start space-y-8 transition-all duration-500 hover:-translate-y-4 hover:shadow-[#284D99]/10 animate-in fade-in slide-in-from-bottom-8 duration-700" style={{ animationDelay: `${idx * 150}ms` }}>
                  <div className="p-4 rounded-2xl bg-[#F8FAFC] transition-colors group-hover:bg-[#4DCEE5]/10">
                    {feature.icon}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-[#284D99] transition-colors group-hover:text-[#4DCEE5]">{feature.title}</h3>
                    <p className="text-lg text-[#284D99]/60 leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section className="py-24 bg-[#F1F5F9]">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row animate-in fade-in duration-1000">
              <div className="p-10 md:p-16 md:w-1/2 flex flex-col justify-center space-y-8">
                <div className="inline-flex items-center gap-2 text-[#4DCEE5] font-bold tracking-widest uppercase text-sm">
                  <MapPin className="h-5 w-5 animate-bounce" />
                  Ubicación Central
                </div>
                <h2 className="text-4xl font-black text-[#284D99]">Nuestra Sede Principal</h2>
                <div className="space-y-6">
                  <p className="text-lg text-[#284D99]/70 leading-relaxed font-medium">
                    Sede "Menca de Leoni". Carretera Nacional El Tigre - Ciudad Bolívar, Sector San José de Guanipa, El Tigre, Anzoátegui.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-5 rounded-2xl bg-[#F8FAFC] border border-gray-100 transition-all hover:border-[#4DCEE5]/30">
                      <Phone className="h-6 w-6 text-[#4DCEE5]" />
                      <span className="font-bold text-[#284D99]">0412-312-9614</span>
                    </div>
                    <Link 
                      href="https://www.instagram.com/uptjaa.oficial/" 
                      target="_blank"
                      className="flex items-center gap-3 p-5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:bg-white hover:shadow-md transition-all group"
                    >
                      <Instagram className="h-6 w-6 text-[#E4405F] group-hover:scale-110 transition-transform" />
                      <span className="font-bold text-[#284D99]">@uptjaa.oficial</span>
                    </Link>
                    <Link 
                      href={facebookUrl} 
                      target="_blank"
                      className="flex items-center gap-3 p-5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:bg-white hover:shadow-md transition-all group sm:col-span-2"
                    >
                      <Facebook className="h-6 w-6 text-[#1877F2] group-hover:scale-110 transition-transform" />
                      <span className="font-bold text-[#284D99]">UPTJAA Oficial</span>
                    </Link>
                  </div>
                </div>
                <Link href={googleMapsUrl} target="_blank" className="pt-4">
                  <Button className="bg-[#284D99] hover:bg-[#284D99]/90 text-white font-bold px-10 py-7 rounded-2xl flex items-center gap-3 w-full md:w-auto justify-center shadow-lg transition-all hover:scale-105">
                    Abrir en Google Maps
                    <ExternalLink className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
              <div className="md:w-1/2 h-96 md:h-auto bg-muted relative group">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3947.2341936411!2d-64.247644625211!3d8.887142991166744!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8dc596a77519199d%3A0xc62f790c8a52e50c!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1716321234567!5m2!1ses!2sve" 
                  className="absolute inset-0 w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-700"
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-16 border-t border-gray-100">
        <div className="container mx-auto px-6 text-center">
          <p className="text-lg font-medium text-[#284D99]/40">
            &copy; 2024 UPTJAA. Comprometidos con la educación territorial y tecnológica de Venezuela.
          </p>
        </div>
      </footer>
    </div>
  );
}
