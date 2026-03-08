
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
  Menu,
  Clock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Award,
  Zap,
  ImageIcon,
  Sparkles,
  Rocket,
  Flag,
  ShieldCheck,
  X,
  Target,
  Code2,
  Cpu,
  Server,
  Database,
  BrainCircuit,
  Lock as LockIcon,
  ChevronDown,
  Briefcase,
  TrendingUp,
  BarChart3,
  PieChart,
  Globe2,
  FileText,
  Calculator,
  Scale,
  Compass,
  Palmtree,
  Utensils,
  Plane
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages, ImagePlaceholder } from "@/lib/placeholder-images";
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
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function Home() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [currentYear, setCurrentYear] = useState(2025);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [selectedPNF, setSelectedPNF] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  const sliderImages = useMemo(() => [
    { id: "img-1", imageUrl: "https://i.postimg.cc/05K3LcyB/fachada_uptjaa_jpg.jpg", description: "Fachada UPTJAA" },
    { id: "img-2", imageUrl: "https://images.unsplash.com/photo-1610563166150-b34df4f3bcd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Informática" },
    { id: "img-3", imageUrl: "https://images.unsplash.com/photo-1718799338718-79010975db20?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Turismo" },
    { id: "img-4", imageUrl: "https://images.unsplash.com/photo-1621378864046-0122e4a415a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Contaduría" },
    { id: "img-5", imageUrl: "https://images.unsplash.com/photo-1568992687947-868a62a9f521?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Administración" },
    { id: "img-6", imageUrl: "https://images.unsplash.com/photo-1564429238817-393bd4286b2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Educación Inicial" },
    { id: "img-7", imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", description: "Gestión Estratégica" },
  ], []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliderImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [sliderImages.length]);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const myRegistrationsQuery = useMemoFirebase(() => {
    if (!user || user.isAnonymous || !db) return null;
    return query(collection(db, "preRegistrations"), where("studentId", "==", user.uid));
  }, [db, user]);
  
  const { data: myRegistrations, isLoading: loadingRegs } = useCollection(myRegistrationsQuery);

  const logoImage = useMemo(() => PlaceHolderImages.find(img => img.id === "university-logo"), []);

  const BENEFITS_DATA = [
    {
      id: "historia",
      icon: <History className="h-8 w-8 text-white" />,
      title: "Nuestra Historia",
      desc: "Desde 1977 transformando el futuro técnico de la nación.",
      color: "from-[#284D99] via-[#4DCEE5] to-[#284D99]",
      image: "https://i.postimg.cc/05K3LcyB/fachada_uptjaa_jpg.jpg",
      imageHint: "university history",
      modalContent: (
        <div className="space-y-16">
          <div className="relative">
            <span className="absolute -top-10 -left-4 text-[120px] font-black text-primary/5 select-none pointer-events-none">1976</span>
            <div className="relative z-10 space-y-6">
              <h4 className="text-4xl md:text-7xl font-black text-primary uppercase tracking-tighter leading-none">
                EL ORIGEN DE <br/> <span className="text-accent italic">UNA LEYENDA</span>
              </h4>
              <div className="max-w-3xl bg-gradient-to-r from-primary/5 to-transparent p-6 md:p-8 rounded-[2rem] border-l-[8px] border-accent">
                <p className="text-lg md:text-2xl font-bold text-primary/80 leading-tight">
                  Todo comenzó el <span className="text-accent">22 de abril de 1976</span>. Por Decreto Presidencial del presidente Carlos Andrés Pérez, nació un sueño para honrar a nuestro prócer <span className="underline decoration-accent decoration-[4px]">José Antonio Anzoátegui</span>.
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 lg:order-1">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-accent flex items-center justify-center text-white shadow-xl rotate-6">
                  <Flag className="h-8 w-8" />
                </div>
                <span className="text-2xl md:text-4xl font-black text-primary uppercase tracking-tighter">Primeros Pasos (1977)</span>
              </div>
              <p className="text-lg md:text-xl font-medium text-muted-foreground leading-relaxed">
                Las clases iniciaron en 1977. Empezamos en instalaciones temporales, pero con una ambición infinita. Mientras los cimientos de nuestras sedes actuales se levantaban, ya estábamos forjando el futuro.
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <div className="relative h-[300px] md:h-[400px] rounded-[3rem] overflow-hidden shadow-2xl border-[6px] border-white cursor-zoom-in group">
                  <Image src="https://i.postimg.cc/t4BgVLKx/Uptjaa-El-Tigre.jpg" alt="Sede El Tigre" fill className="object-cover group-hover:scale-110 transition-transform duration-[1s]" />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Sparkles className="h-12 w-12 text-white animate-pulse" />
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-[90vw] w-fit p-0 border-none bg-transparent shadow-none">
                <DialogTitle className="sr-only">Sede El Tigre - Vista Histórica</DialogTitle>
                <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
                  <Image src="https://i.postimg.cc/t4BgVLKx/Uptjaa-El-Tigre.jpg" alt="Zoom Sede" width={1200} height={800} className="max-h-[85vh] w-auto" />
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-primary p-8 md:p-12 rounded-[3rem] text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-1000">
              <Rocket className="h-40 w-40" />
            </div>
            <div className="relative z-10 space-y-6">
              <h4 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none">La Expansión <br/><span className="text-accent">Dorada</span></h4>
              <p className="text-xl md:text-2xl font-bold text-white/80 max-w-2xl leading-tight">
                En los 80s y 90s, el campus de El Tigre se convirtió en el epicentro. Nos expandimos a Barcelona, Pariaguán, Clarines y Anaco, creando una red imparable de conocimiento.
              </p>
              <div className="flex flex-wrap gap-3">
                {["Masterías", "Doctorados", "Investigación", "Soberanía"].map(tag => (
                  <span key={tag} className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-black uppercase tracking-widest">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-12">
            <div className="relative flex items-center gap-6">
              <div className="h-20 w-20 md:h-32 md:w-32 rounded-full bg-accent flex items-center justify-center text-white text-2xl md:text-4xl font-black shadow-2xl shrink-0">2013</div>
              <div className="space-y-2">
                <h4 className="text-2xl md:text-4xl font-black text-primary uppercase tracking-tighter">Hito Histórico: UPT</h4>
                <p className="text-lg md:text-2xl font-bold text-muted-foreground italic leading-none">
                  "Elevamos nuestro nivel. De instituto a Universidad Politécnica Territorial. Ingeniería, Licenciatura y el poder del 'Aprender Haciendo' para toda la nación."
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <h4 className="font-black text-primary uppercase text-xs tracking-[0.5em] flex items-center gap-2 justify-center">
              <ImageIcon className="h-5 w-5 text-accent" /> Álbum del Legado y otras sedes
            </h4>
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {[
                "https://i.postimg.cc/t4BgVLKx/Uptjaa-El-Tigre.jpg",
                "https://i.postimg.cc/6QS5MC5x/descarga-(1).jpg",
                "https://i.postimg.cc/50C9Tj6k/Adobe-Express-file-(1).jpg",
                "https://i.postimg.cc/PJCJtK3p/Airbrush-IMAGE-ENHANCER-1772923842050-1772923842051.jpg",
                "https://i.postimg.cc/tTS7Q85x/Airbrush-IMAGE-ENHANCER-1772923763587-1772923763587.jpg"
              ].map((img, i) => (
                <Dialog key={i}>
                  <DialogTrigger asChild>
                    <div className="relative rounded-[2rem] overflow-hidden border-2 border-primary/5 shadow-xl group cursor-zoom-in hover:rotate-1 transition-all">
                      <Image 
                        src={img} 
                        alt={`Historia UPTJAA ${i+1}`} 
                        width={600}
                        height={400}
                        className="w-full h-auto group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Sparkles className="text-white h-10 w-10 animate-pulse" />
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-[90vw] w-fit p-0 border-none bg-transparent shadow-none flex items-center justify-center">
                    <DialogTitle className="sr-only">Imagen Histórica {i + 1}</DialogTitle>
                    <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
                      <Image 
                        src={img} 
                        alt="Detalle" 
                        width={1400} 
                        height={900} 
                        className="max-h-[85vh] w-auto border-4 border-white/20"
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: "pnfs",
      icon: <Globe className="h-8 w-8 text-white" />,
      title: "PNFs Disponibles",
      desc: "Carreras innovadoras diseñadas para el mercado global actual.",
      color: "from-[#4DCEE5] to-[#284D99]",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1080",
      imageHint: "technology education",
      modalContent: (
        <div className="space-y-12">
          {selectedPNF === "informatica" ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-12">
              <Button 
                variant="ghost" 
                onClick={() => setSelectedPNF(null)}
                className="group flex items-center gap-2 text-primary font-black uppercase text-xs tracking-widest hover:bg-primary/5"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver al catálogo
              </Button>

              <div className="relative h-[300px] md:h-[500px] rounded-[3.5rem] overflow-hidden shadow-2xl border-[10px] border-white">
                <Image 
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1400" 
                  alt="Informática High-Tech" 
                  fill 
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                <div className="absolute bottom-10 left-10 space-y-4">
                  <div className="p-4 bg-accent rounded-2xl w-fit shadow-2xl"><Code2 className="h-10 w-10 text-white" /></div>
                  <h4 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
                    PNF EN <br/> <span className="text-accent italic">INFORMÁTICA</span>
                  </h4>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <section className="space-y-6">
                    <h5 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                      <Target className="h-8 w-8 text-accent" /> Resumen de Carrera
                    </h5>
                    <p className="text-xl font-bold text-muted-foreground leading-relaxed">
                      El Programa Nacional de Formación en Informática es el pilar de la transformación digital institucional. Formamos profesionales integrales capaces de diseñar, desarrollar y gestionar soluciones tecnológicas soberanas, integrando software de vanguardia con infraestructura de red segura.
                    </p>
                  </section>

                  <section className="grid sm:grid-cols-2 gap-6">
                    {[
                      { icon: <Cpu />, title: "Arquitectura", desc: "Hardware y sistemas operativos de alto rendimiento." },
                      { icon: <Database />, title: "Data Core", desc: "Gestión avanzada de bases de datos y Big Data." },
                      { icon: <BrainCircuit />, title: "IA & ML", desc: "Redes neuronales y algoritmos inteligentes." },
                      { icon: <LockIcon />, title: "Ciberseguridad", desc: "Defensa táctica y protección de datos críticos." }
                    ].map((item, i) => (
                      <div key={i} className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-primary/5 hover:border-accent transition-all group">
                        <div className="p-4 bg-primary/10 rounded-2xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">
                          {item.icon}
                        </div>
                        <h6 className="text-xl font-black text-primary uppercase tracking-tighter mb-2">{item.title}</h6>
                        <p className="text-muted-foreground font-bold text-sm leading-tight">{item.desc}</p>
                      </div>
                    ))}
                  </section>

                  <section className="bg-primary p-10 rounded-[3rem] text-white space-y-6">
                    <h5 className="text-3xl font-black uppercase tracking-tighter">¿Qué vas a aprender?</h5>
                    <div className="grid gap-4">
                      {[
                        "Programación en múltiples paradigmas (Python, JS, C++, Java).",
                        "Desarrollo de Aplicaciones Móviles y Web Progresivas.",
                        "Administración de Redes y Servidores Linux/Unix.",
                        "Gestión de Proyectos bajo metodologías ágiles (Scrum/Kanban).",
                        "Auditoría de Sistemas y Seguridad Perimetral."
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 text-lg font-bold">
                          <CheckCircle2 className="h-6 w-6 text-accent shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-[2.5rem] border-4 border-gray-50 p-8 shadow-xl space-y-6 sticky top-8">
                    <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">Estadísticas Clave</h5>
                    <div className="space-y-6">
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Demanda Laboral</span>
                        <span className="text-3xl font-black text-accent">98%</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Duración (Ing)</span>
                        <span className="text-3xl font-black text-primary">4 Años</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Labs Propios</span>
                        <span className="text-3xl font-black text-accent">6</span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Image 
                        src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600" 
                        alt="Code View" 
                        width={400} 
                        height={300} 
                        className="rounded-2xl shadow-lg border-2 border-primary/5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : selectedPNF === "administracion" ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-12">
              <Button 
                variant="ghost" 
                onClick={() => setSelectedPNF(null)}
                className="group flex items-center gap-2 text-primary font-black uppercase text-xs tracking-widest hover:bg-primary/5"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver al catálogo
              </Button>

              <div className="relative h-[300px] md:h-[500px] rounded-[3.5rem] overflow-hidden shadow-2xl border-[10px] border-white">
                <Image 
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1400" 
                  alt="Administración Moderna" 
                  fill 
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                <div className="absolute bottom-10 left-10 space-y-4">
                  <div className="p-4 bg-accent rounded-2xl w-fit shadow-2xl"><Briefcase className="h-10 w-10 text-white" /></div>
                  <h4 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
                    PNF EN <br/> <span className="text-accent italic">ADMINISTRACIÓN</span>
                  </h4>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <section className="space-y-6">
                    <h5 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                      <TrendingUp className="h-8 w-8 text-accent" /> Liderazgo Estratégico
                    </h5>
                    <p className="text-xl font-bold text-muted-foreground leading-relaxed">
                      El Programa Nacional de Formación en Administración forma líderes capaces de gestionar organizaciones con una visión sistémica y sostenible. Enfocamos el aprendizaje en la optimización de procesos, la toma de decisiones basada en datos y el desarrollo de estrategias competitivas en el entorno empresarial 4.0.
                    </p>
                  </section>

                  <section className="grid sm:grid-cols-2 gap-6">
                    {[
                      { icon: <BarChart3 />, title: "Gerencia 4.0", desc: "Liderazgo disruptivo y toma de decisiones estratégicas." },
                      { icon: <PieChart />, title: "Finanzas", desc: "Gestión de recursos y análisis de viabilidad económica." },
                      { icon: <Globe2 />, title: "Marketing", desc: "Expansión de mercados y branding institucional." },
                      { icon: <Users />, title: "Talento Humano", desc: "Cultura organizacional y desarrollo de equipos de alto nivel." }
                    ].map((item, i) => (
                      <div key={i} className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-primary/5 hover:border-accent transition-all group">
                        <div className="p-4 bg-primary/10 rounded-2xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">
                          {item.icon}
                        </div>
                        <h6 className="text-xl font-black text-primary uppercase tracking-tighter mb-2">{item.title}</h6>
                        <p className="text-muted-foreground font-bold text-sm leading-tight">{item.desc}</p>
                      </div>
                    ))}
                  </section>

                  <section className="bg-primary p-10 rounded-[3rem] text-white space-y-6">
                    <h5 className="text-3xl font-black uppercase tracking-tighter">¿Qué vas a aprender?</h5>
                    <div className="grid gap-4">
                      {[
                        "Planificación estratégica y eficiencia operativa.",
                        "Gestión de Proyectos mediante herramientas digitales.",
                        "Investigación de mercados y comportamiento del consumidor.",
                        "Derecho Mercantil y Ética en los negocios.",
                        "Comercio Exterior y Logística Internacional."
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 text-lg font-bold">
                          <CheckCircle2 className="h-6 w-6 text-accent shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-[2.5rem] border-4 border-gray-50 p-8 shadow-xl space-y-6 sticky top-8">
                    <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">Impacto Profesional</h5>
                    <div className="space-y-6">
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Tasa de Empleo</span>
                        <span className="text-3xl font-black text-accent">95%</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Alianzas Corp.</span>
                        <span className="text-3xl font-black text-primary">15+</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Proyectos I+D</span>
                        <span className="text-3xl font-black text-accent">8</span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Image 
                        src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=600" 
                        alt="Business Strategy" 
                        width={400} 
                        height={300} 
                        className="rounded-2xl shadow-lg border-2 border-primary/5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : selectedPNF === "contaduria" ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-12">
              <Button 
                variant="ghost" 
                onClick={() => setSelectedPNF(null)}
                className="group flex items-center gap-2 text-primary font-black uppercase text-xs tracking-widest hover:bg-primary/5"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver al catálogo
              </Button>

              <div className="relative h-[300px] md:h-[500px] rounded-[3.5rem] overflow-hidden shadow-2xl border-[10px] border-white">
                <Image 
                  src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=1400" 
                  alt="Contaduría Pública" 
                  fill 
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                <div className="absolute bottom-10 left-10 space-y-4">
                  <div className="p-4 bg-accent rounded-2xl w-fit shadow-2xl"><Calculator className="h-10 w-10 text-white" /></div>
                  <h4 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
                    PNF EN <br/> <span className="text-accent italic">CONTADURÍA</span>
                  </h4>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <section className="space-y-6">
                    <h5 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                      <Scale className="h-8 w-8 text-accent" /> Transparencia y Ética
                    </h5>
                    <p className="text-xl font-bold text-muted-foreground leading-relaxed">
                      El PNF en Contaduría Pública de la UPTJAA forma expertos capaces de gestionar, controlar y auditar la información financiera con los más altos estándares éticos. En la era digital, integramos herramientas tecnológicas para garantizar la soberanía económica y la eficiencia administrativa tanto en el sector público como privado.
                    </p>
                  </section>

                  <section className="grid sm:grid-cols-2 gap-6">
                    {[
                      { icon: <BarChart3 />, title: "Auditoría Digital", desc: "Examen crítico de estados financieros mediante software avanzado." },
                      { icon: <Database />, title: "Blockchain Financiero", desc: "Integridad de registros y transacciones seguras." },
                      { icon: <FileText />, title: "Gestión Tributaria", desc: "Planificación fiscal y cumplimiento legal institucional." },
                      { icon: <PieChart />, title: "Costos Estratégicos", desc: "Análisis de viabilidad para la optimización de recursos." }
                    ].map((item, i) => (
                      <div key={i} className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-primary/5 hover:border-accent transition-all group">
                        <div className="p-4 bg-primary/10 rounded-2xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">
                          {item.icon}
                        </div>
                        <h6 className="text-xl font-black text-primary uppercase tracking-tighter mb-2">{item.title}</h6>
                        <p className="text-muted-foreground font-bold text-sm leading-tight">{item.desc}</p>
                      </div>
                    ))}
                  </section>

                  <section className="bg-primary p-10 rounded-[3rem] text-white space-y-6">
                    <h5 className="text-3xl font-black uppercase tracking-tighter">¿Qué vas a aprender?</h5>
                    <div className="grid gap-4">
                      {[
                        "Principios de Contabilidad Generalmente Aceptados (PCGA).",
                        "Auditoría Forense y detección de fraudes financieros.",
                        "Contabilidad Gubernamental y Control Interno.",
                        "Análisis de Estados Financieros bajo normas NIFF.",
                        "Sistemas Informáticos Contables y Big Data Financiero."
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 text-lg font-bold">
                          <CheckCircle2 className="h-6 w-6 text-accent shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-[2.5rem] border-4 border-gray-50 p-8 shadow-xl space-y-6 sticky top-8">
                    <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">Métricas Profesionales</h5>
                    <div className="space-y-6">
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Demanda Laboral</span>
                        <span className="text-3xl font-black text-accent">96%</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Duración (Lic)</span>
                        <span className="text-3xl font-black text-primary">4 Años</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Convenios Colegios</span>
                        <span className="text-3xl font-black text-accent">4+</span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Image 
                        src="https://images.unsplash.com/photo-1454165833767-027ff33027b4?auto=format&fit=crop&q=80&w=600" 
                        alt="Financial Analysis" 
                        width={400} 
                        height={300} 
                        className="rounded-2xl shadow-lg border-2 border-primary/5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : selectedPNF === "turismo" ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-12">
              <Button 
                variant="ghost" 
                onClick={() => setSelectedPNF(null)}
                className="group flex items-center gap-2 text-primary font-black uppercase text-xs tracking-widest hover:bg-primary/5"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver al catálogo
              </Button>

              <div className="relative h-[300px] md:h-[500px] rounded-[3.5rem] overflow-hidden shadow-2xl border-[10px] border-white">
                <Image 
                  src="https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=1400" 
                  alt="Turismo Sustentable" 
                  fill 
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                <div className="absolute bottom-10 left-10 space-y-4">
                  <div className="p-4 bg-accent rounded-2xl w-fit shadow-2xl"><Compass className="h-10 w-10 text-white" /></div>
                  <h4 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
                    PNF EN <br/> <span className="text-accent italic">TURISMO</span>
                  </h4>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <section className="space-y-6">
                    <h5 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                      <Globe className="h-8 w-8 text-accent" /> Hospitalidad y Sostenibilidad
                    </h5>
                    <p className="text-xl font-bold text-muted-foreground leading-relaxed">
                      El Programa Nacional de Formación en Turismo está orientado a la formación de profesionales capaces de planificar, gestionar y promocionar destinos y servicios turísticos bajo un enfoque de desarrollo endógeno y sustentable. Integramos la hospitalidad de alta gama con la preservación del patrimonio natural y cultural del país.
                    </p>
                  </section>

                  <section className="grid sm:grid-cols-2 gap-6">
                    {[
                      { icon: <Palmtree />, title: "Ecoturismo", desc: "Gestión de destinos naturales y turismo de aventura sustentable." },
                      { icon: <Briefcase />, title: "Gestión Hotelera", desc: "Administración eficiente de servicios de alojamiento y cruceros." },
                      { icon: <Utensils />, title: "Gastronomía", desc: "Cultura culinaria nacional e internacional y gestión de alimentos." },
                      { icon: <Plane />, title: "Logística", desc: "Planificación de rutas, transporte y guiatura especializada." }
                    ].map((item, i) => (
                      <div key={i} className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-primary/5 hover:border-accent transition-all group">
                        <div className="p-4 bg-primary/10 rounded-2xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">
                          {item.icon}
                        </div>
                        <h6 className="text-xl font-black text-primary uppercase tracking-tighter mb-2">{item.title}</h6>
                        <p className="text-muted-foreground font-bold text-sm leading-tight">{item.desc}</p>
                      </div>
                    ))}
                  </section>

                  <section className="bg-primary p-10 rounded-[3rem] text-white space-y-6">
                    <h5 className="text-3xl font-black uppercase tracking-tighter">¿Qué vas a aprender?</h5>
                    <div className="grid gap-4">
                      {[
                        "Diseño y planificación de proyectos turísticos sustentables.",
                        "Gestión de servicios de hospitalidad y atención al cliente premium.",
                        "Promoción y marketing de destinos a nivel global.",
                        "Legislación turística y ética profesional del sector.",
                        "Preservación de patrimonios culturales y naturales."
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 text-lg font-bold">
                          <CheckCircle2 className="h-6 w-6 text-accent shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-[2.5rem] border-4 border-gray-50 p-8 shadow-xl space-y-6 sticky top-8">
                    <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">Impacto del Sector</h5>
                    <div className="space-y-6">
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Empleabilidad</span>
                        <span className="text-3xl font-black text-accent">92%</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Alianzas Hoteleras</span>
                        <span className="text-3xl font-black text-primary">10+</span>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed pb-4">
                        <span className="text-muted-foreground font-black uppercase text-[10px]">Laboratorios</span>
                        <span className="text-3xl font-black text-accent">5</span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Image 
                        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=600" 
                        alt="Luxury Resort" 
                        width={400} 
                        height={300} 
                        className="rounded-2xl shadow-lg border-2 border-primary/5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                  <Target className="h-4 w-4 text-accent" />
                  <span className="text-[10px] font-black text-accent uppercase tracking-widest">Oferta Académica</span>
                </div>
                <h4 className="text-4xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-none">
                  IMPULSO <span className="text-accent italic">FUTURISTA</span>
                </h4>
                <p className="text-muted-foreground font-bold text-lg max-w-2xl mx-auto italic">
                  Explora los Programas Nacionales de Formación diseñados bajo el modelo de vanguardia tecnológica de la UPTJAA.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {[
                  { 
                    id: "informatica",
                    name: "Informática", 
                    desc: "Arquitectura de software, redes neuronales y transformación digital.", 
                    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800",
                    hint: "cyber security"
                  },
                  { 
                    id: "administracion",
                    name: "Administración", 
                    desc: "Inteligencia de negocios, marketing exponencial y gerencia 4.0.", 
                    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
                    hint: "data analytics"
                  },
                  { 
                    id: "contaduria",
                    name: "Contaduría", 
                    desc: "Blockchain aplicada, auditoría digital y finanzas algorítmicas.", 
                    img: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
                    hint: "fintech"
                  },
                  { 
                    id: "turismo",
                    name: "Turismo", 
                    desc: "Ecoturismo de alta gama, gestión de cruceros y destinos inteligentes.", 
                    img: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=800",
                    hint: "luxury travel"
                  },
                  { 
                    id: "educacion-inicial",
                    name: "Educación Inicial", 
                    desc: "Neurodidáctica, entornos virtuales y pedagogía del siglo XXI.", 
                    img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800",
                    hint: "future school"
                  }
                ].map((pnf) => (
                  <div 
                    key={pnf.id} 
                    onClick={() => (pnf.id === "informatica" || pnf.id === "administracion" || pnf.id === "contaduria" || pnf.id === "turismo") && setSelectedPNF(pnf.id)}
                    className="group relative rounded-[2.5rem] overflow-hidden bg-white border-2 border-primary/5 shadow-xl hover:scale-[1.02] transition-all duration-500 cursor-pointer"
                  >
                    <div className="relative h-56 w-full">
                      <Image 
                        src={pnf.img} 
                        alt={pnf.name} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-1000" 
                        data-ai-hint={pnf.hint}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
                      <div className="absolute bottom-6 left-8">
                        <span className="px-3 py-1 bg-accent text-white text-[10px] font-black uppercase rounded-full mb-2 inline-block">PNF</span>
                        <h5 className="text-3xl font-black text-white uppercase tracking-tighter">{pnf.name}</h5>
                      </div>
                    </div>
                    <div className="p-8 space-y-6">
                      <p className="text-primary/70 font-bold leading-tight text-lg">{pnf.desc}</p>
                      <div className="flex items-center justify-between border-t border-primary/10 pt-6">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-primary uppercase">+1200 Estudiantes</span>
                        </div>
                        <div className="flex items-center gap-2 text-accent font-black text-xs uppercase tracking-widest group-hover:gap-4 transition-all">
                          {(pnf.id === "informatica" || pnf.id === "administracion" || pnf.id === "contaduria" || pnf.id === "turismo") ? "Ver Detalles" : "Próximamente"} <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )
    },
    {
      id: "valores",
      icon: <Zap className="h-8 w-8 text-white" />,
      title: "Nuestros Valores",
      desc: "Ética, compromiso social y excelencia en cada proyecto.",
      color: "from-[#1e3a8a] to-[#4DCEE5]",
      image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1080",
      imageHint: "students collaboration",
      modalContent: (
        <div className="space-y-12">
          <div className="text-center space-y-4">
            <h4 className="text-4xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-none">ADN <span className="text-accent">UPTJAA</span></h4>
            <p className="text-lg md:text-xl font-bold text-muted-foreground italic">Los pilares que sostienen nuestra visión.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { v: "Aprender Haciendo", icon: <Zap className="h-6 w-6" />, desc: "Teoría vinculada a la praxis real." },
              { v: "Compromiso Social", icon: <Users className="h-6 w-6" />, desc: "Desarrollo estratégico de la nación." },
              { v: "Ética Integral", icon: <ShieldCheck className="h-6 w-6" />, desc: "Formación de ciudadanos íntegros." },
              { v: "Soberanía País", icon: <Flag className="h-6 w-6" />, desc: "Independencia y conocimiento soberano." }
            ].map((item) => (
              <div key={item.v} className="bg-primary/5 p-8 rounded-[2rem] flex flex-col gap-4 items-center text-center hover:bg-primary hover:text-white transition-all duration-500 group">
                <div className="p-4 bg-primary/10 rounded-xl group-hover:bg-white/20 transition-all">{item.icon}</div>
                <div className="space-y-1">
                  <span className="font-black uppercase tracking-tighter text-xl leading-none block">{item.v}</span>
                  <p className="text-muted-foreground group-hover:text-white/70 font-medium text-xs">{item.desc}</p>
                </div>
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
          "text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-lg py-3 border-b w-full text-left"
        )}
      >
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#nuestra-institucion" 
        className={cn(
          "text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-lg py-3 border-b w-full text-left"
        )}
      >
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link 
        href="#ubicanos-aqui" 
        className={cn(
          "text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2",
          mobile && "text-lg py-3 border-b w-full text-left"
        )}
      >
        Ubícanos Aquí
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
    </>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden scroll-smooth">
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[1000px] h-14 md:h-16 bg-white/90 backdrop-blur-xl border border-gray-100 shadow-xl rounded-full transition-all duration-500">
        <div className="h-full px-5 md:px-8 flex justify-between items-center gap-4">
          <Link href="/" className="flex items-center gap-1.5 group">
            <div className="relative w-8 h-8 md:w-10 md:h-10 shrink-0 transition-transform group-hover:scale-110 duration-500">
              <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
            </div>
            <span className="font-headline font-black text-base md:text-lg tracking-tighter text-[#284D99] uppercase">
              UPTJAA
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 md:gap-8">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden sm:flex items-center gap-4 md:gap-6">
              <Link href="/login" className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all hover:scale-105">
                Iniciar Sesión
              </Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-6 h-9 md:h-10 text-[10px] md:text-xs font-black shadow-lg shadow-primary/20 hover:scale-105 transition-all uppercase tracking-widest border-b-2 border-primary-foreground/10">
                  Registrarse
                </Button>
              </Link>
            </div>

            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] hover:bg-[#284D99]/5 h-9 w-9 rounded-full">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2rem] p-8 border-none bg-white">
                  <SheetHeader className="mb-8 text-left">
                    <div className="relative w-12 h-12 mb-2">
                      <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" />
                    </div>
                    <SheetTitle className="text-xl font-black text-[#284D99] uppercase tracking-tighter">Portal Institucional</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start gap-2">
                    <NavLinks mobile />
                    <div className="pt-8 w-full space-y-3">
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full h-12 rounded-xl font-black text-lg text-[#284D99] border-2 border-primary/10 hover:bg-primary/5 transition-all">INICIAR SESIÓN</Button>
                      </Link>
                      <Link href="/register" className="block">
                        <Button className="w-full h-12 rounded-xl font-black text-lg bg-primary shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all">REGISTRARSE</Button>
                      </Link>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <div className="h-20 md:h-24 shrink-0"></div>

      <main className="flex-1">
        <section id="inicio" className="relative min-h-[50vh] flex items-center overflow-hidden bg-black">
          <div className="absolute inset-0 z-0">
            {sliderImages.map((img, index) => (
              <div 
                key={img.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-[1500ms] ease-in-out",
                  activeSlide === index ? "opacity-100" : "opacity-0"
                )}
              >
                <Image 
                  src={img.imageUrl} 
                  alt={img.description} 
                  fill 
                  className={cn(
                    "object-cover transition-transform duration-[8000ms] ease-linear",
                    activeSlide === index ? "scale-110" : "scale-100"
                  )} 
                  priority={index === 0}
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent z-10" />
          </div>

          <div className="container mx-auto px-6 md:px-12 relative z-30">
            <div className="grid lg:grid-cols-5 gap-6 md:gap-10 items-center w-full max-w-[1000px] mx-auto py-6 md:py-10">
              <div className="lg:col-span-3 space-y-4 flex flex-col items-center lg:items-start text-center lg:text-left animate-in fade-in slide-in-from-left-12 duration-1000">
                <div className="space-y-2 bg-white/10 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/20 shadow-2xl inline-block">
                  <div className="relative w-10 h-10 lg:w-12 lg:h-12 mx-auto lg:mx-0 mb-2">
                    <Image src={logoImage?.imageUrl || ""} alt="Logo" fill className="object-contain" priority />
                  </div>
                  <h1 className="text-3xl md:text-[40px] font-black text-white tracking-tighter leading-none uppercase drop-shadow-lg">
                    PORTAL DE<br/>
                    <span className="text-[#4DCEE5]">PREINSCRIPCIÓN</span>
                  </h1>
                  <p className="text-[8px] md:text-[10px] text-white/95 font-black uppercase tracking-[0.4em] mt-2">
                    Universidad Politécnica José Antonio Anzoátegui
                  </p>
                </div>

                <p className="text-xs md:text-base text-white font-bold max-w-md leading-relaxed bg-black/30 backdrop-blur-2xl p-4 md:p-6 rounded-[1.5rem] border border-white/10 shadow-2xl">
                  Bienvenido al sistema oficial de gestión de nuevos ingresos. Inicia tu trayectoria académica hoy mismo.
                </p>

                <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-2 w-full">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full h-12 md:h-14 text-sm md:text-base font-black rounded-xl bg-primary hover:scale-[1.05] transition-all flex justify-between items-center gap-4 px-8 shadow-xl uppercase tracking-widest">
                      EMPEZAR <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button 
                    onClick={handleStatusCheck}
                    size="lg" 
                    className="w-full sm:w-auto h-12 md:h-14 text-sm md:text-base font-black rounded-xl border-2 border-white/40 bg-white/10 backdrop-blur-3xl hover:bg-white/20 transition-all hover:scale-[1.05] shadow-2xl text-white hover:text-white uppercase tracking-widest px-6"
                  >
                    Ver Mi Estatus
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-2 flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-12 duration-1000 delay-300">
                {globalSettings?.startDate && globalSettings?.endDate ? (
                  <div className="relative group scale-75 lg:scale-85 origin-center lg:origin-right">
                    <div className="absolute -inset-4 bg-[#4DCEE5]/30 rounded-[4rem] blur-[60px] opacity-60 group-hover:opacity-80 transition duration-1000"></div>
                    <div className="relative bg-white/95 backdrop-blur-3xl p-6 md:p-8 rounded-[2.5rem] shadow-2xl border-t-[8px] border-[#4DCEE5] flex flex-col items-center text-center gap-3 min-w-[280px] aspect-square justify-center overflow-hidden">
                      <div className="p-3 bg-[#4DCEE5]/10 rounded-xl animate-bounce">
                        <CalendarDays className="h-6 w-6 text-[#4DCEE5]" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Periodo Académico</p>
                        <h2 className="text-base md:text-lg font-black text-[#284D99] uppercase tracking-tighter">Inscripciones Abiertas</h2>
                      </div>
                      <div className="w-full h-px bg-gradient-to-r from-transparent via-[#4DCEE5]/30 to-transparent"></div>
                      <div className="space-y-1">
                        <p className="text-3xl md:text-5xl font-black text-[#284D99] tracking-tighter">
                          {format(new Date(globalSettings.startDate), 'dd')} <span className="text-[#4DCEE5] text-xl font-bold">AL</span> {format(new Date(globalSettings.endDate), 'dd')}
                        </p>
                        <p className="text-lg md:text-xl font-black text-[#4DCEE5] uppercase tracking-[0.1em]">
                          {format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}
                        </p>
                        <p className="text-[10px] font-black text-[#284D99]/60 mt-2 uppercase tracking-widest">
                          Año Escolar {format(new Date(globalSettings.endDate), 'yyyy')}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/10 backdrop-blur-3xl p-8 rounded-[2.5rem] border-4 border-dashed border-white/20 flex flex-col items-center gap-3 text-center aspect-square justify-center min-w-[280px] shadow-2xl scale-75 lg:scale-85">
                    <Clock className="h-12 w-12 text-white/30" />
                    <p className="font-black text-white/50 uppercase tracking-[0.3em] text-[10px]">Próximamente</p>
                    <p className="text-[10px] font-bold text-white/40 leading-tight">El calendario de admisiones será publicado oficialmente.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="nuestra-institucion" className="py-20 md:py-32 bg-white scroll-mt-24 overflow-hidden">
          <div className="container mx-auto px-6 mb-16 text-center space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Excelencia Académica</span>
            <h2 className="text-3xl md:text-5xl font-black text-[#284D99] uppercase tracking-tighter leading-none">Nuestra Institución</h2>
            <div className="h-1.5 w-24 bg-accent mx-auto rounded-full shadow-lg shadow-accent/20"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-white border-y-2 border-white shadow-2xl w-full">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx} onOpenChange={(open) => { if(!open) setSelectedPNF(null); }}>
                <DialogTrigger asChild>
                  <div className="group relative h-[500px] md:h-[750px] overflow-hidden cursor-pointer transition-all duration-700">
                    <div className="absolute inset-0 z-0">
                      <Image 
                        src={benefit.image} 
                        alt={benefit.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-[3000ms]"
                        data-ai-hint={benefit.imageHint}
                      />
                      <div className={cn("absolute inset-0 bg-gradient-to-t mix-blend-multiply z-10 opacity-60", benefit.color)} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-20" />
                    </div>
                    
                    <div className="relative z-30 h-full p-10 flex flex-col justify-end">
                      <div className="p-4 bg-white/10 backdrop-blur-xl rounded-[1.2rem] w-fit border border-white/20 shadow-2xl mb-4 group-hover:rotate-12 transition-all duration-500">
                        {benefit.icon}
                      </div>
                      
                      <div className="space-y-3">
                        <h3 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter leading-tight drop-shadow-2xl">{benefit.title}</h3>
                        <p className="text-white/90 font-bold text-lg leading-relaxed">{benefit.desc}</p>
                        <div className="flex items-center gap-2 text-[#4DCEE5] font-black text-[10px] uppercase tracking-[0.4em] pt-3 group-hover:gap-4 transition-all">
                          Explorar más <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-6xl rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
                  <div className={cn("p-8 md:p-12 bg-gradient-to-br text-white shrink-0 relative", benefit.color)}>
                    <div className="flex items-center gap-6">
                      <div className="p-4 bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 shadow-2xl">
                        {benefit.icon}
                      </div>
                      <div className="space-y-1">
                         <span className="text-[10px] font-black uppercase tracking-[0.5em] opacity-70">Portal UPTJAA</span>
                         <DialogTitle className="text-2xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none">
                           {benefit.title}
                         </DialogTitle>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto bg-white">
                    <div className="p-8 md:p-12">
                      {benefit.modalContent}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>
      </main>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="w-[95vw] max-w-2xl rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
          <div className="p-8 md:p-12 bg-primary text-white shrink-0">
            <div className="flex items-center gap-3 text-[#4DCEE5] mb-4">
              <ClipboardCheck className="h-6 w-6" />
              <span className="font-black uppercase tracking-[0.4em] text-[10px]">Expediente Digital</span>
            </div>
            <DialogTitle className="text-2xl md:text-4xl font-black tracking-tighter uppercase leading-none">Mi Estatus Actual</DialogTitle>
          </div>
          <div className="p-8 md:p-12 bg-white min-h-[350px] overflow-y-auto flex-1">
            {loadingRegs ? (
              <div className="flex flex-col items-center justify-center py-16 gap-5">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-bold text-primary animate-pulse text-base uppercase tracking-widest">Sincronizando con Firestore...</p>
              </div>
            ) : myRegistrations && myRegistrations.length > 0 ? (
              <div className="space-y-6">
                {myRegistrations.map((reg) => (
                  <div key={reg.id} className="p-8 bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200 hover:border-accent transition-all">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                      <div>
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.3em] mb-1">Programa Nacional</p>
                        <h4 className="text-xl md:text-2xl font-black text-primary uppercase leading-tight">{reg.careerName}</h4>
                      </div>
                      <div className={cn(
                        "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] w-full sm:w-auto text-center shadow-md",
                        reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                        reg.status === 'Rechazado' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                      )}>{reg.status}</div>
                    </div>
                    {reg.appointmentDate && (
                      <div className="bg-blue-100/40 backdrop-blur-sm p-6 rounded-[1.5rem] border-2 border-blue-200 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-5">
                          <div className="p-3 bg-blue-600 rounded-xl text-white shadow-xl">
                            <CalendarRange className="h-6 w-6" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-blue-800 uppercase tracking-[0.3em] mb-1">Cita de Inscripción</p>
                            <p className="text-xl md:text-2xl font-black text-primary">{format(new Date(reg.appointmentDate), 'dd/MM/yyyy')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 space-y-8">
                <AlertCircle className="h-20 w-20 text-muted-foreground/10 mx-auto" />
                <p className="text-muted-foreground font-black italic text-xl uppercase tracking-tighter">No se encontró una preinscripción activa.</p>
                <Button onClick={() => router.push("/dashboard")} className="bg-accent font-black rounded-[1.5rem] h-14 px-10 text-lg shadow-2xl shadow-accent/20 uppercase tracking-widest">Ir al Catálogo</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <footer id="ubicanos-aqui" className="py-20 md:py-32 bg-white border-t mt-12 scroll-mt-24">
        <div className="container mx-auto px-4 md:px-6 text-center space-y-16">
          <div className="text-center mb-12 space-y-4">
            <span className="text-[9px] md:text-[10px] font-black text-accent uppercase tracking-[0.5em]">Localización Estratégica</span>
            <h2 className="text-3xl md:text-5xl font-black text-[#284D99] uppercase tracking-tighter leading-none">Ubícanos Aquí</h2>
            <div className="h-1.5 w-24 bg-accent mx-auto rounded-full shadow-lg shadow-accent/20"></div>
          </div>
          <div className="max-w-[1000px] mx-auto space-y-16 flex flex-col items-center">
            <div className="flex flex-col items-center gap-10 w-full">
              <div className="w-full h-[400px] md:h-[550px] rounded-[3.5rem] overflow-hidden border-[12px] md:border-[15px] border-gray-50 shadow-2xl relative">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.064560410453!2d-64.13535942416187!3d8.873516591181825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c460f852e9e6f3d%3A0x6b77c5e9334586d0!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1717000000000!5m2!1ses!2sve" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={false} 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale hover:grayscale-0 transition-all duration-[1500ms]"
                />
              </div>
              <div className="flex flex-col items-center gap-3">
                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer" className="group">
                  <h4 className="font-black text-[#284D99] uppercase text-xl md:text-2xl tracking-tighter mb-1 flex items-center justify-center gap-3 group-hover:text-accent transition-all hover:scale-105">
                    <MapPin className="h-6 w-6 text-accent" /> Sede San José de Guanipa
                  </h4>
                </Link>
                <p className="text-muted-foreground font-bold text-base md:text-lg italic">Principal Avenida, Sector Los Potocos, Anzoátegui</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center w-full">
              <div className="flex flex-col items-center gap-10 p-10 md:p-16 bg-gray-50 rounded-[3.5rem] shadow-inner border-2 border-dashed border-gray-200">
                <div className="p-6 md:p-8 bg-primary text-white rounded-[2rem] shadow-2xl hover:rotate-12 transition-all duration-500">
                  <Phone className="h-8 w-8 md:h-10 md:w-10" />
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:text-xs tracking-widest mb-1">Centro de Atención</h4>
                  <p className="text-xl md:text-3xl font-black text-primary">0412-312-9614</p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-10">
                <div className="flex flex-wrap justify-center gap-6 md:gap-8">
                  <Link href="https://www.instagram.com/uptjaa.oficial/" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">Instagram</span>
                      <Instagram className="h-6 w-6 md:h-8 md:w-8" />
                    </div>
                  </Link>
                  <Link href="https://x.com/uptjaa_oficial" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">X (Twitter)</span>
                      <svg className="h-6 w-6 md:h-8 md:w-8" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
                      </svg>
                    </div>
                  </Link>
                  <Link href="https://www.facebook.com/groups/830081243678297/?ref=share&mibextid=NSMWBT" target="_blank" rel="noopener noreferrer">
                    <div className="p-5 md:p-6 bg-gray-100 rounded-2xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow-xl hover:-translate-y-3 duration-500">
                      <span className="sr-only">Facebook</span>
                      <Facebook className="h-6 w-6 md:h-8 md:w-8" />
                    </div>
                  </Link>
                </div>
                <div className="text-center">
                  <h4 className="font-black text-[#284D99] uppercase text-[10px] md:sm tracking-[0.4em] mb-1">Comunidad Digital</h4>
                  <p className="text-muted-foreground font-black text-base md:text-lg tracking-tighter">@UPTJAAOficial</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-20 md:pt-28 border-t-2 border-dashed mx-auto text-center opacity-40">
            <p className="text-[10px] md:text-base font-black text-[#284D99] uppercase tracking-[0.5em]">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
