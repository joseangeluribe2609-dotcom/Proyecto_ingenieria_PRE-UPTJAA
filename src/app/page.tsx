
import Link from "next/link";
import Image from "next/image";
import { GraduationCap, ArrowRight, ClipboardCheck, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === "university-hero");
  const sealImage = PlaceHolderImages.find(img => img.id === "university-seal");

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-10 w-10 text-primary" />
          <span className="font-headline font-bold text-2xl tracking-tight text-primary">
            Admisiones <span className="text-accent">UPTJAA</span>
          </span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost">Iniciar Sesión</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary/90">Registrarse</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-12 md:py-24 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col space-y-8">
            {/* Logo encima del título */}
            <div className="relative w-48 h-48 -ml-6">
              <Image
                src={sealImage?.imageUrl || "https://picsum.photos/seed/uptjaa-logo/400/400"}
                alt="Logo UPTJAA"
                width={192}
                height={192}
                className="object-contain"
                data-ai-hint="university logo"
              />
            </div>

            <div className="space-y-1">
              <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-primary leading-none tracking-tight">
                Forjando el futuro
              </h1>
              <h2 className="text-4xl md:text-6xl font-headline font-bold text-accent leading-none">
                de la nación
              </h2>
            </div>

            <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
              Bienvenido al portal de preinscripción de la Universidad Politécnica José Antonio Anzoátegui. 
              Inicia tu camino profesional hoy mismo registrándote en nuestras carreras de vanguardia.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/register">
                <Button size="lg" className="h-14 px-8 text-lg font-bold flex gap-2 rounded-xl bg-primary">
                  Empezar Preinscripción
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-medium rounded-xl border-2 bg-secondary/30">
                  Consultar Estatus
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl aspect-square">
            <Image
              src={heroImage?.imageUrl || "https://picsum.photos/seed/uptjaa/800/800"}
              alt="UPTJAA University"
              fill
              className="object-cover"
              data-ai-hint="university building"
            />
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-card py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">¿Por qué estudiar en la UPTJAA?</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <ClipboardCheck className="h-8 w-8 text-accent" />,
                  title: "Proceso Sencillo",
                  desc: "Preinscríbete desde cualquier lugar y adjunta tus documentos digitalmente."
                },
                {
                  icon: <BookOpen className="h-8 w-8 text-accent" />,
                  title: "Carreras de Futuro",
                  desc: "Programas adaptados a las necesidades industriales y tecnológicas del país."
                },
                {
                  icon: <GraduationCap className="h-8 w-8 text-accent" />,
                  title: "Excelencia Académica",
                  desc: "Formación profesional con enfoque humanista y compromiso social."
                }
              ].map((feature, idx) => (
                <div key={idx} className="p-8 rounded-xl bg-background border hover:border-accent transition-colors shadow-sm">
                  {feature.icon}
                  <h3 className="text-xl font-bold mt-4 mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-12 bg-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">&copy; 2024 Universidad Politécnica José Antonio Anzoátegui. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
