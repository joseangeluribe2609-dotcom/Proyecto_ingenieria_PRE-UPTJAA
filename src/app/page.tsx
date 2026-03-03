import Link from "next/link";
import Image from "next/image";
import { GraduationCap, ArrowRight, ClipboardCheck, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");

  return (
    <div className="flex flex-col min-h-screen bg-[#F2F4F7]">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center bg-transparent">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-[#284D99]" />
          <span className="font-headline font-bold text-xl tracking-tight text-[#284D99]">
            Admisiones <span className="text-[#4DCEE5]">UPTJAA</span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-medium text-[#284D99] hover:underline">
            Iniciar Sesión
          </Link>
          <Link href="/register">
            <Button className="bg-[#284D99] hover:bg-[#284D99]/90 rounded-md px-6">
              Registrarse
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-6 py-12 md:py-20 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col space-y-6">
            <h1 className="text-5xl md:text-6xl font-headline font-extrabold text-[#284D99] leading-[1.1] tracking-tight">
              Forjando<br />el futuro
            </h1>

            <p className="text-lg text-[#284D99]/70 max-w-md leading-relaxed">
              Bienvenido al portal de preinscripción de la Universidad Politécnica José Antonio Anzoátegui. Inicia tu camino profesional hoy mismo registrándote en nuestras carreras de vanguardia.
            </p>

            <div className="flex flex-col gap-4 pt-4 w-full max-w-[280px]">
              <Link href="/register">
                <Button size="lg" className="w-full h-12 text-md font-bold flex justify-between items-center rounded-lg bg-[#284D99] hover:bg-[#284D99]/90 px-6">
                  Empezar Preinscripción
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full h-12 text-md font-medium rounded-lg border-2 border-gray-200 bg-white text-gray-700 hover:bg-gray-50">
                  Consultar Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            <div className="relative w-full max-w-[450px] aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl bg-white p-2 transform md:translate-x-4">
              <Image 
                src={heroImage?.imageUrl || "https://picsum.photos/seed/uptjaa-facade/800/600"}
                alt="Fachada UPTJAA"
                fill
                className="object-cover rounded-[1.8rem]"
                data-ai-hint="university building facade"
                priority
              />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-16 text-[#284D99]">¿Por qué estudiar en la UPTJAA?</h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                {
                  icon: <ClipboardCheck className="h-6 w-6 text-[#4DCEE5]" />,
                  title: "Proceso Sencillo",
                  desc: "Preinscríbete desde cualquier lugar y adjunta tus documentos digitalmente."
                },
                {
                  icon: <BookOpen className="h-6 w-6 text-[#4DCEE5]" />,
                  title: "Carreras de Futuro",
                  desc: "Programas adaptados a las necesidades industriales y tecnológicas del país."
                },
                {
                  icon: <GraduationCap className="h-6 w-6 text-[#4DCEE5]" />,
                  title: "Excelencia Académica",
                  desc: "Formación profesional con enfoque humanista y compromiso social."
                }
              ].map((feature, idx) => (
                <div key={idx} className="p-8 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col items-start space-y-4">
                  <div className="p-2 rounded-lg bg-[#F2F4F7]">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold text-[#284D99]">{feature.title}</h3>
                  <p className="text-sm text-[#284D99]/60 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 bg-transparent">
        <div className="container mx-auto px-4 text-center border-t border-gray-200 pt-8">
          <p className="text-xs text-[#284D99]/40">&copy; 2024 Universidad Politécnica José Antonio Anzoátegui. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
