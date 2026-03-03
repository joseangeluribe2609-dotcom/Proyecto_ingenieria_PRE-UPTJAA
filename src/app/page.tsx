import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="container mx-auto px-6 py-10 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <div className="relative w-28 h-28 md:w-36 md:h-36">
            <Image 
              src={logoImage?.imageUrl || ""} 
              alt="Logo PRE-UPJAA" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-headline font-black text-6xl md:text-8xl tracking-tighter text-[#284D99]">
            PRE-<span className="text-[#4DCEE5]">UPJAA</span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-semibold text-[#284D99] hover:underline">
            Iniciar Sesión
          </Link>
          <Link href="/register">
            <Button className="bg-[#284D99] hover:bg-[#284D99]/90 rounded-md px-6 font-bold">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-6 py-12 md:py-20 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col space-y-8 text-center md:text-left">
            <h1 className="text-6xl md:text-8xl font-headline font-extrabold text-[#284D99] leading-[1.1] tracking-tight">
              Forjando<br />el futuro
            </h1>

            <p className="text-xl text-[#284D99]/70 max-w-md mx-auto md:mx-0 leading-relaxed">
              Bienvenido al portal de preinscripción de la Universidad Politécnica José Antonio Anzoátegui. Inicia tu camino profesional hoy mismo.
            </p>

            <div className="flex flex-col gap-4 pt-4 w-full max-w-[350px] mx-auto md:mx-0">
              <Link href="/register">
                <Button size="lg" className="w-full h-16 text-lg font-bold flex justify-between items-center rounded-xl bg-[#284D99] hover:bg-[#284D99]/90 px-8 shadow-lg shadow-blue-900/20">
                  Empezar Preinscripción
                  <ArrowRight className="h-6 w-6" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full h-16 text-lg font-medium rounded-xl border-2 border-gray-100 bg-white text-gray-500 hover:bg-gray-50 shadow-sm">
                  Consultar Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            <div className="relative w-full max-w-[650px] aspect-[4/3] rounded-[3rem] overflow-hidden shadow-2xl bg-white p-4 border border-gray-100">
              <div className="relative w-full h-full rounded-[2.5rem] overflow-hidden">
                <Image 
                  src={heroImage?.imageUrl || ""}
                  alt="Fachada UPTJAA"
                  fill
                  className="object-contain"
                  data-ai-hint="university building exterior"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-white/50">
          <div className="container mx-auto px-6">
            <h2 className="text-4xl font-bold text-center mb-20 text-[#284D99]">¿Por qué estudiar en la UPTJAA?</h2>
            <div className="grid md:grid-cols-3 gap-10 max-w-7xl mx-auto">
              {[
                {
                  icon: <ClipboardCheck className="h-8 w-8 text-[#4DCEE5]" />,
                  title: "Proceso Sencillo",
                  desc: "Preinscríbete desde cualquier lugar y adjunta tus documentos digitalmente."
                },
                {
                  icon: <BookOpen className="h-8 w-8 text-[#4DCEE5]" />,
                  title: "Carreras de Futuro",
                  desc: "Programas adaptados a las necesidades industriales y tecnológicas del país."
                },
                {
                  icon: <div className="relative w-12 h-12">
                    <Image src={logoImage?.imageUrl || ""} alt="Logo Icon" fill className="object-contain" />
                  </div>,
                  title: "Excelencia Académica",
                  desc: "Formación profesional con enfoque humanista y compromiso social."
                }
              ].map((feature, idx) => (
                <div key={idx} className="p-12 rounded-[2.5rem] bg-white border border-gray-100 shadow-2xl shadow-gray-200/50 flex flex-col items-start space-y-8 transition-all hover:-translate-y-2 hover:shadow-accent/10">
                  <div className="p-4 rounded-2xl bg-[#F8FAFC]">
                    {feature.icon}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-[#284D99]">{feature.title}</h3>
                    <p className="text-lg text-[#284D99]/60 leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-16">
        <div className="container mx-auto px-6 text-center border-t border-gray-100 pt-10">
          <p className="text-sm text-[#284D99]/30">&copy; 2024 Universidad Politécnica José Antonio Anzoátegui. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
