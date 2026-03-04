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

  // Enlace de Google Maps actualizado para la sede principal de la UPTJAA
  const googleMapsUrl = "https://maps.app.goo.gl/56taN4J6jASe6Y8o9";
  const facebookUrl = "https://www.facebook.com/people/UPT-Jos%C3%A9-Antonio-Anzo%C3%A1tegui-Uptjaa/100064183145081/#";

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="container mx-auto px-6 py-12 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <div className="relative w-28 h-28 md:w-36 md:h-36">
            <Image 
              src={logoImage?.imageUrl || fallbackLogo} 
              alt="Logo PRE-UPTJAA" 
              fill 
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-contain"
              priority
            />
          </div>
          <span className="font-headline font-black text-4xl md:text-6xl tracking-tighter text-[#284D99]">
            PRE-<span className="text-[#4DCEE5]">UPTJAA</span>
          </span>
        </div>
        <div className="flex items-center gap-10">
          <Link href="/login" className="text-xl font-bold text-[#284D99] hover:text-[#4DCEE5] transition-colors hover:underline">
            Iniciar Sesión
          </Link>
          <Link href="/register">
            <Button className="bg-[#284D99] hover:bg-[#284D99]/90 rounded-xl px-10 py-7 text-xl font-black shadow-lg shadow-blue-900/10">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-16 items-center">
          <div className="flex flex-col space-y-10 text-center md:text-left">
            <h1 className="text-6xl md:text-8xl font-headline font-extrabold text-[#284D99] leading-[1] tracking-tight">
              Forjando<br />el futuro
            </h1>

            <p className="text-2xl text-[#284D99]/70 max-w-lg mx-auto md:mx-0 leading-relaxed">
              Bienvenido al portal de preinscripción de la Universidad Politécnica Territorial José Antonio Anzoátegui. Inicia tu camino profesional hoy mismo.
            </p>

            <div className="flex flex-col gap-6 pt-6 w-full max-w-[400px] mx-auto md:mx-0">
              <Link href="/register">
                <Button size="lg" className="w-full h-20 text-2xl font-black flex justify-between items-center rounded-2xl bg-[#284D99] hover:bg-[#284D99]/90 px-10 shadow-xl shadow-blue-900/20 transition-all hover:scale-105">
                  Empezar Preinscripción
                  <ArrowRight className="h-8 w-8" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full h-20 text-xl font-bold rounded-2xl border-2 border-gray-100 bg-white text-gray-500 hover:bg-gray-50 shadow-md">
                  Consultar Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            <div className="relative w-full max-w-[700px] aspect-[4/3] rounded-[4rem] overflow-hidden shadow-2xl bg-white p-6 border border-gray-100">
              <div className="relative w-full h-full rounded-[3rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || fallbackHero}
                  alt="Fachada UPTJAA"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-contain"
                  data-ai-hint="university building exterior"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-32 bg-white/50">
          <div className="container mx-auto px-6">
            <h2 className="text-5xl font-black text-center mb-24 text-[#284D99]">¿Por qué estudiar en la UPTJAA?</h2>
            <div className="grid md:grid-cols-3 gap-12 max-w-7xl mx-auto">
              {[
                {
                  icon: <ClipboardCheck className="h-10 w-10 text-[#4DCEE5]" />,
                  title: "Proceso Sencillo",
                  desc: "Preinscríbete desde cualquier lugar y adjunta tus documentos digitalmente."
                },
                {
                  icon: <BookOpen className="h-10 w-10 text-[#4DCEE5]" />,
                  title: "Carreras de Futuro",
                  desc: "Programas adaptados a las necesidades industriales y tecnológicas del país."
                },
                {
                  icon: <div className="relative w-14 h-14">
                    <Image 
                      src={logoImage?.imageUrl || fallbackLogo} 
                      alt="Logo Icon" 
                      fill 
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-contain" 
                    />
                  </div>,
                  title: "Excelencia Académica",
                  desc: "Formación profesional con enfoque humanista y compromiso social."
                }
              ].map((feature, idx) => (
                <div key={idx} className="p-14 rounded-[3rem] bg-white border border-gray-100 shadow-2xl shadow-gray-200/50 flex flex-col items-start space-y-10 transition-all hover:-translate-y-3 hover:shadow-accent/10">
                  <div className="p-5 rounded-2xl bg-[#F8FAFC]">
                    {feature.icon}
                  </div>
                  <div className="space-y-6">
                    <h3 className="text-3xl font-bold text-[#284D99]">{feature.title}</h3>
                    <p className="text-xl text-[#284D99]/60 leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section className="py-32 bg-[#F1F5F9]">
          <div className="container mx-auto px-6 max-w-5xl">
            <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row">
              <div className="p-12 md:w-1/2 flex flex-col justify-center space-y-8">
                <div className="inline-flex items-center gap-2 text-[#4DCEE5] font-bold tracking-widest uppercase text-sm">
                  <MapPin className="h-5 w-5" />
                  Ubicación Central
                </div>
                <h2 className="text-4xl font-black text-[#284D99]">Visítanos en nuestra sede</h2>
                <div className="space-y-6">
                  <p className="text-lg text-[#284D99]/70 leading-relaxed">
                    Sede Principal "Menca de Leoni".<br />
                    Carretera Nacional El Tigre - Ciudad Bolívar,<br />
                    Sector San José de Guanipa, El Tigre, Anzoátegui.
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-2xl font-black text-[#284D99] bg-[#F8FAFC] p-6 rounded-2xl border border-gray-100">
                      <Phone className="h-8 w-8 text-[#4DCEE5]" />
                      0412-312-9614
                    </div>
                    <Link 
                      href="https://www.instagram.com/uptjaa.oficial/" 
                      target="_blank"
                      className="flex items-center gap-3 text-2xl font-black text-[#284D99] bg-[#F8FAFC] p-6 rounded-2xl border border-gray-100 hover:bg-gray-50 transition-all hover:shadow-sm"
                    >
                      <Instagram className="h-8 w-8 text-[#E4405F]" />
                      @uptjaa.oficial
                    </Link>
                    <Link 
                      href={facebookUrl} 
                      target="_blank"
                      className="flex items-center gap-3 text-2xl font-black text-[#284D99] bg-[#F8FAFC] p-6 rounded-2xl border border-gray-100 hover:bg-gray-50 transition-all hover:shadow-sm"
                    >
                      <Facebook className="h-8 w-8 text-[#1877F2]" />
                      UPTJAA Oficial
                    </Link>
                  </div>
                </div>
                <Link href={googleMapsUrl} target="_blank">
                  <Button className="bg-[#284D99] hover:bg-[#284D99]/90 text-white font-bold px-8 py-6 rounded-2xl flex items-center gap-3 w-full md:w-auto justify-center">
                    Abrir en Google Maps
                    <ExternalLink className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
              <div className="md:w-1/2 h-80 md:h-auto bg-muted relative">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3947.2341936411!2d-64.247644625211!3d8.887142991166744!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8dc596a77519199d%3A0xc62f790c8a52e50c!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1716321234567!5m2!1ses!2sve" 
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen={true} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-20">
        <div className="container mx-auto px-6 text-center border-t border-gray-100 pt-12">
          <p className="text-lg font-medium text-[#284D99]/30">&copy; 2024 Universidad Politécnica Territorial José Antonio Anzoátegui. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
