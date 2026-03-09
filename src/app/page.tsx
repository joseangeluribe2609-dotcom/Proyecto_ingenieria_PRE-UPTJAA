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
  Twitter,
  Youtube,
  Menu,
  Clock,
  CalendarDays,
  ChevronLeft,
  Globe,
  ImageIcon,
  Sparkles,
  Flag,
  ShieldCheck,
  Target,
  Code2,
  BrainCircuit,
  Lock as LockIcon,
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
  Plane,
  Server,
  Database,
  Zap,
  Building2,
  Rocket,
  ShieldAlert,
  Handshake,
  Lightbulb,
  Heart,
  Smile,
  Share2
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

  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  useEffect(() => {
    setIsClient(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  const getImgUrl = (id: string) => {
    const img = PlaceHolderImages.find(img => img.id === id);
    return img?.imageUrl || `https://picsum.photos/seed/${id}/1200/800`;
  };

  const sliderImages = useMemo(() => [
    { id: "img-1", imageUrl: getImgUrl("university-hero"), description: "Fachada UPTJAA" },
    { id: "img-2", imageUrl: getImgUrl("informatica"), description: "Informática" },
    { id: "img-3", imageUrl: getImgUrl("turismo"), description: "Turismo" },
    { id: "img-4", imageUrl: getImgUrl("contaduria"), description: "Contaduría" },
    { id: "img-5", imageUrl: getImgUrl("administracion"), description: "Administración" },
    { id: "img-6", imageUrl: getImgUrl("educacion-inicial"), description: "Educación Inicial" },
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

  const pnfImages = {
    administracion: "https://i.postimg.cc/GhYkDw1G/descarga.jpg",
    contaduria: "https://images.unsplash.com/photo-1621378864046-0122e4a415a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080",
    turismo: "https://images.unsplash.com/photo-1718799338718-79010975db20?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080",
    educacionInicial: "https://images.unsplash.com/photo-1564429238817-393bd4286b2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080"
  };

  const BENEFITS_DATA = [
    {
      id: "historia",
      icon: <History className="h-8 w-8 text-white" />,
      title: "Nuestra Historia",
      desc: "Desde 1977 transformando el futuro técnico de la nación.",
      color: "from-slate-950 to-black",
      image: "https://i.postimg.cc/tTS7Q85x/Airbrush_IMAGE_ENHANCER_1772923763587_1772923763587.jpg",
      imageHint: "university history",
      modalContent: (
        <div className="space-y-12">
          <div className="relative">
            <span className="absolute -top-8 -left-2 text-[80px] font-black text-primary/5 select-none pointer-events-none">1976</span>
            <div className="relative z-10 space-y-4">
              <h4 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">
                EL ORIGEN DE <br/> <span className="text-accent italic">UNA LEYENDA</span>
              </h4>
              <div className="max-w-2xl bg-gradient-to-r from-primary/5 to-transparent p-6 rounded-[1.5rem] border-l-[6px] border-accent">
                <p className="text-base md:text-lg font-bold text-primary/80 leading-tight">
                  Todo comenzó el <span className="text-accent">22 de abril de 1976</span>. Por Decreto Presidencial del presidente Carlos Andrés Pérez, nació un sueño para honrar a nuestro prócer <span className="underline decoration-accent decoration-[3px]">José Antonio Anzoátegui</span>.
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 order-2 lg:order-1">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-accent flex items-center justify-center text-white shadow-lg rotate-6">
                  <Flag className="h-6 w-6" />
                </div>
                <span className="text-xl md:text-2xl font-black text-primary uppercase tracking-tighter">Primeros Pasos (1977)</span>
              </div>
              <p className="text-base font-medium text-muted-foreground leading-relaxed">
                Las clases iniciaron en 1977. Empezamos en instalaciones temporales, pero con una ambición infinita. Mientras los cimientos de nuestras sedes actuales se levantaban, ya estábamos forjando el futuro.
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <div className="relative h-[200px] md:h-[280px] rounded-[2rem] overflow-hidden shadow-xl border-[4px] border-white cursor-zoom-in group">
                  <Image src="https://i.postimg.cc/tTS7Q85x/Airbrush_IMAGE_ENHANCER_1772923763587_1772923763587.jpg" alt="Fachada Principal" fill className="object-cover group-hover:scale-110 transition-transform duration-[1s]" />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Sparkles className="h-8 w-8 text-white animate-pulse" />
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-[90vw] w-fit p-0 border-none bg-transparent shadow-none">
                <DialogTitle className="sr-only">Ampliación Fachada Principal</DialogTitle>
                <div className="relative overflow-hidden rounded-[1.5rem] shadow-2xl">
                  <Image src="https://i.postimg.cc/tTS7Q85x/Airbrush_IMAGE_ENHANCER_1772923763587_1772923763587.jpg" alt="Zoom Fachada" width={1000} height={600} className="max-h-[80vh] w-auto border-4 border-white/20" />
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="relative p-6 md:p-8 rounded-[2rem] text-white overflow-hidden group shadow-xl min-h-[300px] flex flex-col justify-center">
            <Image 
              src="https://i.postimg.cc/6QS5MC5x/descarga_(1).jpg" 
              alt="Fondo Expansión" 
              fill 
              className="object-cover transition-transform duration-[2s] group-hover:scale-105"
            />
            
            <div className="relative z-10 space-y-4 bg-black/10 backdrop-blur-md p-6 md:p-8 rounded-[2rem] border border-white/10 w-fit max-w-full">
              <h4 className="text-2xl md:text-4xl font-black uppercase tracking-tighter leading-none drop-shadow-2xl text-white">
                La Expansión <br/><span className="text-accent">Dorada</span>
              </h4>
              <p className="text-base md:text-lg font-bold text-white max-w-xl leading-tight drop-shadow-lg">
                En los 80s y 90s, el campus de El Tigre se convirtió en el epicentro. Nos expandimos a Barcelona, Pariaguán, Clarines y Anaco, creando una red imparable de conocimiento.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Maestrías", "Doctorados", "Investigación", "Soberanía"].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest text-white">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="font-black text-primary uppercase text-[10px] tracking-[0.4em] flex items-center gap-2 justify-center text-center">
              <ImageIcon className="h-4 w-4 text-accent" /> Álbum del Legado Institucional
            </h4>
            <div className="columns-1 md:columns-2 gap-4 space-y-4">
              {[
                "https://i.postimg.cc/tTS7Q85x/Airbrush_IMAGE_ENHANCER_1772923763587_1772923763587.jpg", 
                "https://i.postimg.cc/t4BgVLKx/Uptjaa_El_Tigre.jpg", 
                "https://i.postimg.cc/PJCJtK3p/Airbrush_IMAGE_ENHANCER_1772923842050_1772923842051.jpg", 
                "https://i.postimg.cc/50C9Tj6k/Adobe_Express_file_(1).jpg", 
                "https://i.postimg.cc/XJHXSt8M/Evbq_Nw_IXIAIRYEk.jpg"
              ].map((imgKey, i) => {
                const src = imgKey;
                return (
                <Dialog key={i}>
                  <DialogTrigger asChild>
                    <div className="relative rounded-[1.5rem] overflow-hidden border border-primary/5 shadow-lg group cursor-zoom-in hover:rotate-1 transition-all">
                      <Image 
                        src={src} 
                        alt={`Historia UPTJAA ${i+1}`} 
                        width={500}
                        height={350}
                        className="w-full h-auto group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Sparkles className="text-white h-8 w-8 animate-pulse" />
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-[90vw] w-fit p-0 border-none bg-transparent shadow-none flex items-center justify-center">
                    <DialogTitle className="sr-only">Detalle de Imagen Histórica</DialogTitle>
                    <div className="relative overflow-hidden rounded-[1.5rem] shadow-2xl">
                      <Image 
                        src={src} 
                        alt="Detalle" 
                        width={1200} 
                        height={800} 
                        className="max-h-[80vh] w-auto border-4 border-white/20"
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              )})}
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
      color: "from-slate-950 to-black",
      image: getImgUrl("informatica"),
      imageHint: "technology education",
      modalContent: (
        <div className="space-y-10 pb-16">
          {selectedPNF ? (
            <div className="animate-in fade-in slide-in-from-right-6 duration-500 space-y-10">
              <Button variant="ghost" onClick={() => setSelectedPNF(null)} className="group flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest hover:bg-primary/5 mb-6">
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver al catálogo
              </Button>
              
              {selectedPNF === "informatica" && (
                <div className="space-y-10 pb-16">
                  <div className="relative h-[300px] md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl border-[8px] border-white group">
                    <Image src={getImgUrl("pnf-info-hero")} alt="Hero PNF Informática" fill className="object-cover group-hover:scale-105 transition-transform duration-[10s]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-8 left-8 space-y-4">
                      <div className="flex gap-3">
                        <div className="p-3 bg-accent rounded-xl w-fit shadow-xl"><Code2 className="h-8 w-8 text-white" /></div>
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl w-fit border border-white/30"><BrainCircuit className="h-8 w-8 text-white" /></div>
                      </div>
                      <h4 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-2xl">PNF EN <br/> <span className="text-[#4DCEE5] italic">INFORMÁTICA</span></h4>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-12">
                      <section className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                          <Rocket className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Futuro y Soberanía</span>
                        </div>
                        <h5 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">EL CEREBRO DE LA <br/><span className="text-accent">ERA DIGITAL</span></h5>
                        <p className="text-lg md:text-xl font-bold text-muted-foreground leading-tight italic">
                          "Formamos a los arquitectos que construyen el mundo del mañana a través del código y la inteligencia."
                        </p>
                        <p className="text-base font-medium text-primary/80 leading-relaxed bg-gray-50 p-6 rounded-[2rem] border-l-[8px] border-accent">
                          El Programa Nacional de Formación en Informática es la punta de lanza tecnológica de nuestra institución. Aquí, los estudiantes dominan desde la algoritmia básica hasta los sistemas complejos de IA.
                        </p>
                      </section>

                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg"><Zap className="h-5 w-5" /></div>
                          <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">¿Qué serás capaz de crear?</h5>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {[
                            { icon: <Code2 className="h-5 w-5" />, title: "Software", desc: "Diseñarás y desarrollarás aplicaciones web y móviles globales." },
                            { icon: <BrainCircuit className="h-5 w-5" />, title: "IA & ML", desc: "Crearás algoritmos inteligentes que aprenden y resuelven problemas." },
                            { icon: <LockIcon className="h-5 w-5" />, title: "Ciberseguridad", desc: "Blindarás sistemas y redes contra ataques digitales sofisticados." },
                            { icon: <Server className="h-5 w-5" />, title: "Cloud", desc: "Administrarás grandes infraestructuras Cloud y bases de datos críticas." }
                          ].map((item, i) => (
                            <div key={i} className="group p-6 bg-white rounded-[2rem] border-2 border-primary/5 hover:border-accent shadow-md hover:shadow-xl transition-all duration-500">
                              <div className="p-3 bg-primary/5 rounded-xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">{item.icon}</div>
                              <h6 className="text-lg font-black text-primary uppercase tracking-tighter mb-1">{item.title}</h6>
                              <p className="text-muted-foreground font-bold text-xs leading-tight">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <div className="p-8 bg-primary rounded-[2.5rem] text-white space-y-6 shadow-xl sticky top-24 border-[4px] border-white">
                        <h5 className="text-2xl font-black uppercase tracking-tighter border-b border-white/20 pb-3">Oportunidades</h5>
                        <ul className="space-y-4">
                          {[
                            { title: "Trabajo Remoto", desc: "Colabora globalmente desde casa." },
                            { title: "Salarios Premium", desc: "Accede a las escalas más altas del mercado." },
                            { title: "Innovación", desc: "Accede a tecnologías emergentes." }
                          ].map((item, i) => (
                            <li key={i} className="space-y-1">
                              <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-[#4DCEE5]">
                                <CheckCircle2 className="h-3 w-3" /> {item.title}
                              </div>
                              <p className="text-white/70 font-bold text-[10px] pl-5">{item.desc}</p>
                            </li>
                          ))}
                        </ul>
                        <Button onClick={() => router.push("/register")} className="w-full bg-[#4DCEE5] text-primary font-black rounded-xl h-16 text-lg hover:scale-105 transition-all">
                          PREINSCRIBIRSE
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(selectedPNF === "administracion" || selectedPNF === "administracion-empresas") && (
                <div className="space-y-10 pb-16">
                  <div className="relative h-[300px] md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl border-[8px] border-white group">
                    <Image 
                      src={selectedPNF === "administracion" ? getImgUrl("pnf-admin-hero") : getImgUrl("administracion-empresas")} 
                      alt="Hero PNF Administración" 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-[10s]" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-8 left-8 space-y-4">
                      <div className="flex gap-3">
                        <div className="p-3 bg-accent rounded-xl w-fit shadow-xl"><Briefcase className="h-8 w-8 text-white" /></div>
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl w-fit border border-white/30"><TrendingUp className="h-8 w-8 text-white" /></div>
                      </div>
                      <h4 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-2xl">
                        PNF EN <br/> 
                        <span className="text-accent italic">
                          {selectedPNF === "administracion" ? "ADMINISTRACIÓN" : "ADM. DE EMPRESAS"}
                        </span>
                      </h4>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-12">
                      <section className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                          <Rocket className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Impacto y Propósito</span>
                        </div>
                        <h5 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">
                          EL LIDERAZGO EN <br/>
                          <span className="text-accent">ENTORNOS MODERNOS</span>
                        </h5>
                        <p className="text-base font-medium text-primary/80 leading-relaxed bg-gray-50 p-6 rounded-[2rem] border-l-[8px] border-accent">
                          El PNF en {selectedPNF === "administracion" ? "Administración" : "Administración de Empresas"} forma líderes estratégicos capaces de diagnosticar y ejecutar soluciones organizacionales.
                        </p>
                      </section>

                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg"><BrainCircuit className="h-5 w-5" /></div>
                          <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">¿Qué serás capaz de hacer?</h5>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {[
                            { icon: <Target className="h-5 w-5" />, title: "Liderazgo", desc: "Dirigirás departamentos con una visión de futuro clara." },
                            { icon: <Scale className="h-5 w-5" />, title: "Gestión", desc: "Optimizarás presupuestos y recursos con eficiencia total." },
                            { icon: <Handshake className="h-5 w-5" />, title: "Negociación", desc: "Cerrarás tratos nacionales e internacionales de impacto." },
                            { icon: <ShieldAlert className="h-5 w-5" />, title: "Estrategia", desc: "Resolverás conflictos financieros bajo presión extrema." }
                          ].map((item, i) => (
                            <div key={i} className="group p-6 bg-white rounded-[2rem] border-2 border-primary/5 hover:border-accent shadow-md hover:shadow-xl transition-all duration-500">
                              <div className="p-3 bg-primary/5 rounded-xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">{item.icon}</div>
                              <h6 className="text-lg font-black text-primary uppercase tracking-tighter mb-1">{item.title}</h6>
                              <p className="text-muted-foreground font-bold text-xs leading-tight">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <div className="p-8 bg-primary rounded-[2.5rem] text-white space-y-6 shadow-xl sticky top-24 border-[4px] border-white">
                        <h5 className="text-2xl font-black uppercase tracking-tighter border-b border-white/20 pb-3">Tu Futuro</h5>
                        <ul className="space-y-4">
                          {[
                            { title: "Ascenso Rápido", desc: "Escala posiciones gerenciales pronto." },
                            { title: "Versatilidad", desc: "Aplica en cualquier sector económico." },
                            { title: "Independencia", desc: "Crea tu propia firma o empresa." }
                          ].map((item, i) => (
                            <li key={i} className="space-y-1">
                              <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-accent">
                                <CheckCircle2 className="h-3 w-3" /> {item.title}
                              </div>
                              <p className="text-white/70 font-bold text-[10px] pl-5">{item.desc}</p>
                            </li>
                          ))}
                        </ul>
                        <Button onClick={() => router.push("/register")} className="w-full bg-accent text-white font-black rounded-xl h-16 text-lg hover:scale-105 transition-all">
                          PREINSCRIBIRSE
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedPNF === "contaduria" && (
                <div className="space-y-10 pb-16">
                  <div className="relative h-[300px] md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl border-[8px] border-white group">
                    <Image src={getImgUrl("pnf-cont-hero")} alt="Hero PNF Contaduría" fill className="object-cover group-hover:scale-105 transition-transform duration-[10s]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-8 left-8 space-y-4">
                      <div className="flex gap-3">
                        <div className="p-3 bg-accent rounded-xl w-fit shadow-xl"><Calculator className="h-8 w-8 text-white" /></div>
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl w-fit border border-white/30"><Scale className="h-8 w-8 text-white" /></div>
                      </div>
                      <h4 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-2xl">PNF EN <br/> <span className="text-accent italic">CONTADURÍA</span></h4>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-12">
                      <section className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                          <ShieldCheck className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Ética y Transparencia</span>
                        </div>
                        <h5 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">EXPERTOS EN <br/><span className="text-accent">FINANZAS GLOBAL</span></h5>
                        <p className="text-base font-medium text-primary/80 leading-relaxed bg-gray-50 p-6 rounded-[2rem] border-l-[8px] border-accent">
                          Preparamos a nuestros estudiantes para aplicar estándares internacionales (NIFF) y auditoría moderna.
                        </p>
                      </section>

                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg"><Database className="h-5 w-5" /></div>
                          <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">¿Qué dominarás?</h5>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {[
                            { icon: <Calculator className="h-5 w-5" />, title: "Auditoría", desc: "Detectarás y prevendrás fraudes financieros." },
                            { icon: <FileText className="h-5 w-5" />, title: "Sistemas", desc: "Implementarás software de vanguardia financiera." },
                            { icon: <Scale className="h-5 w-5" />, title: "Fiscalidad", desc: "Optimizarás el cumplimiento tributario nacional." },
                            { icon: <TrendingUp className="h-5 w-5" />, title: "Análisis", desc: "Evaluarás rentabilidad y riesgo de proyectos." }
                          ].map((item, i) => (
                            <div key={i} className="group p-6 bg-white rounded-[2rem] border-2 border-primary/5 hover:border-accent shadow-md hover:shadow-xl transition-all duration-500">
                              <div className="p-3 bg-primary/5 rounded-xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">{item.icon}</div>
                              <h6 className="text-lg font-black text-primary uppercase tracking-tighter mb-1">{item.title}</h6>
                              <p className="text-muted-foreground font-bold text-xs leading-tight">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <div className="p-8 bg-primary rounded-[2.5rem] text-white space-y-6 shadow-xl sticky top-24 border-[4px] border-white">
                        <h5 className="text-2xl font-black uppercase tracking-tighter border-b border-white/20 pb-3">Perfil Experto</h5>
                        <ul className="space-y-4">
                          {[
                            { title: "Normas NIFF", desc: "Dominio de estándares internacionales." },
                            { title: "Cumplimiento", desc: "Asesoría experta en marcos legales." },
                            { title: "Ética", desc: "Compromiso total con la veracidad." }
                          ].map((item, i) => (
                            <li key={i} className="space-y-1">
                              <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-accent">
                                <CheckCircle2 className="h-3 w-3" /> {item.title}
                              </div>
                              <p className="text-white/70 font-bold text-[10px] pl-5">{item.desc}</p>
                            </li>
                          ))}
                        </ul>
                        <Button onClick={() => router.push("/register")} className="w-full bg-accent text-white font-black rounded-xl h-16 text-lg hover:scale-105 transition-all">
                          PREINSCRIBIRSE
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedPNF === "turismo" && (
                <div className="space-y-10 pb-16">
                  <div className="relative h-[300px] md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl border-[8px] border-white group">
                    <Image src={getImgUrl("pnf-tur-hero")} alt="Hero PNF Turismo" fill className="object-cover group-hover:scale-105 transition-transform duration-[10s]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-8 left-8 space-y-4">
                      <div className="flex gap-3">
                        <div className="p-3 bg-accent rounded-xl w-fit shadow-xl"><Compass className="h-8 w-8 text-white" /></div>
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl w-fit border border-white/30"><Globe2 className="h-8 w-8 text-white" /></div>
                      </div>
                      <h4 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-2xl">PNF EN <br/> <span className="text-accent italic">TURISMO</span></h4>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-12">
                      <section className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                          <Palmtree className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Patrimonio y Excelencia</span>
                        </div>
                        <h5 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">GESTIÓN DE <br/><span className="text-accent">EXPERIENCIAS</span></h5>
                        <p className="text-base font-medium text-primary/80 leading-relaxed bg-gray-50 p-6 rounded-[2rem] border-l-[8px] border-accent">
                          Planifica, gestiona y promociona destinos turísticos con estándares internacionales.
                        </p>
                      </section>

                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg"><Utensils className="h-5 w-5" /></div>
                          <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">¿Qué serás capaz de liderar?</h5>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {[
                            { icon: <Compass className="h-5 w-5" />, title: "Destinos", desc: "Diseñarás rutas turísticas innovadoras." },
                            { icon: <Plane className="h-5 w-5" />, title: "Hospitalidad", desc: "Gestionarás complejos hoteleros de lujo." },
                            { icon: <Globe className="h-5 w-5" />, title: "Cultura", desc: "Promoverás el patrimonio con marketing." },
                            { icon: <Zap className="h-5 w-5" />, title: "Eventos", desc: "Organizarás convenciones internacionales." }
                          ].map((item, i) => (
                            <div key={i} className="group p-6 bg-white rounded-[2rem] border-2 border-primary/5 hover:border-accent shadow-md hover:shadow-xl transition-all duration-500">
                              <div className="p-3 bg-primary/5 rounded-xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">{item.icon}</div>
                              <h6 className="text-lg font-black text-primary uppercase tracking-tighter mb-1">{item.title}</h6>
                              <p className="text-muted-foreground font-bold text-xs leading-tight">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <div className="p-8 bg-primary rounded-[2.5rem] text-white space-y-6 shadow-xl sticky top-24 border-[4px] border-white">
                        <h5 className="text-2xl font-black uppercase tracking-tighter border-b border-white/20 pb-3">Excelencia</h5>
                        <ul className="space-y-4">
                          {[
                            { title: "Idiomas", desc: "Conecta con personas de todo el mundo." },
                            { title: "Marketing", desc: "Posiciona destinos digitalmente." },
                            { title: "Sostenibilidad", desc: "Lidera proyectos eco-conscientes." }
                          ].map((item, i) => (
                            <li key={i} className="space-y-1">
                              <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-accent">
                                <CheckCircle2 className="h-3 w-3" /> {item.title}
                              </div>
                              <p className="text-white/70 font-bold text-[10px] pl-5">{item.desc}</p>
                            </li>
                          ))}
                        </ul>
                        <Button onClick={() => router.push("/register")} className="w-full bg-accent text-white font-black rounded-xl h-16 text-lg hover:scale-105 transition-all">
                          PREINSCRIBIRSE
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedPNF === "educacion-inicial" && (
                <div className="space-y-10 pb-16">
                  <div className="relative h-[300px] md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl border-[8px] border-white group">
                    <Image src={getImgUrl("educacion-inicial")} alt="Hero PNF Educación Inicial" fill className="object-cover group-hover:scale-105 transition-transform duration-[10s]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute bottom-8 left-8 space-y-4">
                      <div className="flex gap-3">
                        <div className="p-3 bg-accent rounded-xl w-fit shadow-xl"><Heart className="h-8 w-8 text-white" /></div>
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl w-fit border border-white/30"><Smile className="h-8 w-8 text-white" /></div>
                      </div>
                      <h4 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-2xl">PNF EN <br/> <span className="text-accent italic">EDUCACIÓN INICIAL</span></h4>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-12">
                      <section className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                          <Users className="h-4 w-4 text-accent" />
                          <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Sembrando el Futuro</span>
                        </div>
                        <h5 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">FORJADORES DE <br/><span className="text-accent">NUEVAS GENERACIONES</span></h5>
                        <p className="text-base font-medium text-primary/80 leading-relaxed bg-gray-50 p-6 rounded-[2rem] border-l-[8px] border-accent">
                          Preparamos educadores con una visión humanista y científica para la etapa más crucial.
                        </p>
                      </section>

                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg"><BrainCircuit className="h-5 w-5" /></div>
                          <h5 className="text-2xl font-black text-primary uppercase tracking-tighter">¿Qué dominarás?</h5>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {[
                            { icon: <Heart className="h-5 w-5" />, title: "Neurodidáctica", desc: "Potenciarás el aprendizaje natural." },
                            { icon: <Smile className="h-5 w-5" />, title: "Psicopedagogía", desc: "Atenderás necesidades especiales tempranas." },
                            { icon: <Users className="h-5 w-5" />, title: "Liderazgo", desc: "Integrarás familia y comunidad escolar." },
                            { icon: <Zap className="h-5 w-5" />, title: "Virtualidad", desc: "Diseñarás recursos de estimulación digital." }
                          ].map((item, i) => (
                            <div key={i} className="group p-6 bg-white rounded-[2rem] border-2 border-primary/5 hover:border-accent shadow-md hover:shadow-xl transition-all duration-500">
                              <div className="p-3 bg-primary/5 rounded-xl w-fit text-primary mb-4 group-hover:bg-accent group-hover:text-white transition-all">{item.icon}</div>
                              <h6 className="text-lg font-black text-primary uppercase tracking-tighter mb-1">{item.title}</h6>
                              <p className="text-muted-foreground font-bold text-xs leading-tight">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <div className="p-8 bg-primary rounded-[2.5rem] text-white space-y-6 shadow-xl sticky top-24 border-[4px] border-white">
                        <h5 className="text-2xl font-black uppercase tracking-tighter border-b border-white/20 pb-3">Compromiso</h5>
                        <ul className="space-y-4">
                          {[
                            { title: "Neuro-Aprendizaje", desc: "Claves del desarrollo humano temprano." },
                            { title: "Inclusión Real", desc: "Adaptación del aula para todos." },
                            { title: "Innovación Lúdica", desc: "Juego con propósito pedagógico." }
                          ].map((item, i) => (
                            <li key={i} className="space-y-1">
                              <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-accent">
                                <CheckCircle2 className="h-3 w-3" /> {item.title}
                              </div>
                              <p className="text-white/70 font-bold text-[10px] pl-5">{item.desc}</p>
                            </li>
                          ))}
                        </ul>
                        <Button onClick={() => router.push("/register")} className="w-full bg-accent text-white font-black rounded-xl h-16 text-lg hover:scale-105 transition-all">
                          PREINSCRIBIRSE
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                  <Target className="h-4 w-4 text-accent" />
                  <span className="text-[10px] font-black text-accent uppercase tracking-widest">OFERTA ACADÉMICA</span>
                </div>
                <h4 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">VANGUARDIA <span className="text-accent italic">TECNOLÓGICA</span></h4>
                <p className="text-muted-foreground font-bold text-base max-w-2xl mx-auto italic">Explora los Programas Nacionales de Formación diseñados bajo el modelo de vanguardia tecnológica de la UPTJAA.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { id: "informatica", name: "Informática", desc: "Arquitectura de software, redes neuronales y transformación digital.", img: getImgUrl("informatica") },
                  { id: "administracion", name: "Administración", desc: "Inteligencia de negocios, marketing exponencial y gerencia 4.0.", img: getImgUrl("administracion") },
                  { id: "administracion-empresas", name: "Adm. de Empresas", desc: "Liderazgo corporativo, expansión de negocios y alta gerencia.", img: getImgUrl("administracion-empresas") },
                  { id: "contaduria", name: "Contaduría", desc: "Blockchain aplicada, auditoría digital y finanzas algorítmicas.", img: pnfImages.contaduria },
                  { id: "turismo", name: "Turismo", desc: "Ecoturismo de alta gama, gestión de cruceros y destinos inteligentes.", img: pnfImages.turismo },
                  { id: "educacion-inicial", name: "Educación Inicial", desc: "Neurodidáctica, entornos virtuales y pedagogía del siglo XXI.", img: pnfImages.educacionInicial }
                ].map((pnf) => (
                  <div key={pnf.id} onClick={() => setSelectedPNF(pnf.id)} className="group relative rounded-[2rem] overflow-hidden bg-white border-2 border-primary/5 shadow-lg hover:scale-[1.02] transition-all duration-500 cursor-pointer">
                    <div className="relative h-48 w-full">
                      <Image src={pnf.img} alt={pnf.name} fill className="object-cover group-hover:scale-105 transition-transform duration-1000" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                      <div className="absolute bottom-4 left-6">
                        <span className="px-2 py-0.5 bg-accent text-white text-[8px] font-black uppercase rounded-full mb-1 inline-block">PNF</span>
                        <h5 className="text-2xl font-black text-white uppercase tracking-tighter">{pnf.name}</h5>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <p className="text-primary/70 font-bold leading-tight text-sm">{pnf.desc}</p>
                      <div className="flex items-center justify-between border-t border-primary/10 pt-4">
                        <div className="flex items-center gap-2"><Users className="h-3 w-3 text-accent" /><span className="text-[8px] font-black text-primary uppercase">+1200 Estudiantes</span></div>
                        <div className="flex items-center gap-2 text-accent font-black text-[10px] uppercase tracking-widest group-hover:gap-3 transition-all">Ver Detalles <ArrowRight className="h-3 w-3" /></div>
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
      color: "from-slate-950 to-black",
      image: getImgUrl("contaduria"),
      imageHint: "students collaboration",
      modalContent: (
        <div className="space-y-12 pb-16">
          <div className="relative h-[300px] md:h-[400px] rounded-[3rem] overflow-hidden shadow-xl mb-8">
            <Image 
              src={getImgUrl("university-hero")} 
              alt="Valores UPTJAA" 
              fill 
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent flex items-end p-10">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/20 backdrop-blur-md rounded-full border border-white/20">
                  <ShieldCheck className="h-4 w-4 text-white" />
                  <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">MANIFIESTO INSTITUCIONAL</span>
                </div>
                <h4 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter leading-none">EL ADN DE LA <br/> <span className="text-accent italic">EXCELENCIA</span></h4>
              </div>
            </div>
          </div>

          <div className="relative text-center space-y-4">
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 text-[80px] md:text-[120px] font-black text-primary/5 select-none pointer-events-none tracking-tighter uppercase">HONOR</span>
            <p className="relative z-10 text-lg md:text-2xl font-bold text-muted-foreground max-w-2xl mx-auto leading-tight">
              No solo formamos profesionales; forjamos los cimientos del desarrollo nacional con principios inquebrantables.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              { 
                v: "Aprender Haciendo", 
                icon: <Zap className="h-8 w-8" />, 
                keyword: "PRAXIS",
                desc: "Aquí, el conocimiento se valida en la acción, transformando la teoría en soluciones tangibles.",
                color: "bg-blue-600",
                img: getImgUrl("gallery-3")
              },
              { 
                v: "Compromiso Social", 
                icon: <Users className="h-8 w-8" />, 
                keyword: "UNIÓN",
                desc: "Nuestra ciencia está al servicio del pueblo. Cada egresado mejora la calidad de vida de su comunidad.",
                color: "bg-accent",
                img: getImgUrl("history-expand")
              },
              { 
                v: "Ética Integral", 
                icon: <ShieldCheck className="h-8 w-8" />, 
                keyword: "VALOR",
                desc: "La honestidad no es opción, es motor. Formamos ciudadanos cuya integridad es tan sólida como su saber.",
                color: "bg-primary",
                img: getImgUrl("admin-tech-4")
              },
              { 
                v: "Soberanía País", 
                icon: <Flag className="h-8 w-8" />, 
                keyword: "LIBERTAD",
                desc: "Buscamos la independencia tecnológica. Educamos para que nuestra nación sea dueña de su propio destino.",
                color: "bg-slate-900",
                img: getImgUrl("history-1976")
              }
            ].map((item, i) => (
              <div key={i} className="group flex flex-col rounded-[2.5rem] bg-white border-2 border-primary/5 shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden">
                <div className="relative h-48 w-full overflow-hidden">
                  <Image src={item.img} alt={item.v} fill className="object-cover group-hover:scale-110 transition-transform duration-[2s]" />
                  <div className={cn("absolute inset-0 opacity-40", item.color)} />
                  <div className="absolute top-4 left-6">
                    <div className={cn("p-3 rounded-xl text-white shadow-lg", item.color)}>
                      {item.icon}
                    </div>
                  </div>
                </div>
                <div className="p-8 space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">{item.keyword}</span>
                    <h5 className="text-2xl md:text-3xl font-black text-primary uppercase tracking-tighter leading-none">{item.v}</h5>
                  </div>
                  <p className="text-muted-foreground font-bold text-base leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-6">
            <Button onClick={() => router.push("/register")} className="h-20 px-12 bg-accent text-white font-black text-2xl rounded-[2rem] shadow-xl hover:scale-105 transition-all group border-b-[6px] border-black/20">
              SOLICITAR INGRESO <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-2 transition-transform" />
            </Button>
          </div>
        </div>
      )
    }
  ];

  const handleStatusCheck = () => {
    if (!user || user.isAnonymous) router.push("/login");
    else setIsStatusDialogOpen(true);
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      <Link href="#inicio" className={cn("text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2", mobile && "text-lg py-3 border-b w-full text-left")}>
        Inicio
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link href="#nuestra-institucion" className={cn("text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2", mobile && "text-lg py-3 border-b w-full text-left")}>
        Nuestra Institución
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link href="#ubicanos-aqui" className={cn("text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2", mobile && "text-lg py-3 border-b w-full text-left")}>
        Ubícanos Aquí
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
      <Link href="#redes-sociales" className={cn("text-[10px] md:text-xs font-black text-[#284D99] uppercase tracking-widest hover:text-[#4DCEE5] transition-all relative group flex items-center gap-2", mobile && "text-lg py-3 border-b w-full text-left")}>
        Redes Sociales
        {!mobile && <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#4DCEE5] transition-all group-hover:w-full rounded-full"></span>}
      </Link>
    </>
  );

  if (!isClient) return <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden scroll-smooth">
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-[1100px] h-14 md:h-16 bg-white/95 backdrop-blur-2xl border border-gray-100 shadow-2xl rounded-full transition-all duration-500">
        <div className="h-full px-5 md:px-8 flex justify-between items-center gap-4">
          {/* Logo Section */}
          <div className="flex justify-start">
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <div className="relative w-10 h-10">
                <Image 
                  src="https://i.postimg.cc/Pf3tX6W4/Gemini-Generated-Image-xf25esxf25esxf25.png" 
                  alt="Logo UPTJAA" 
                  fill 
                  className="object-contain"
                />
              </div>
              <span className="font-headline font-black text-lg md:text-xl tracking-tighter text-[#284D99] uppercase hover:text-[#4DCEE5] transition-colors">UPTJAA</span>
            </Link>
          </div>

          {/* Nav Section */}
          <nav className="hidden lg:flex items-center gap-8 xl:gap-12">
            <NavLinks />
          </nav>

          {/* Auth Section */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-8">
              <Link href="/login" className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#284D99] hover:text-[#4DCEE5] transition-all">Iniciar Sesión</Link>
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-8 h-10 text-[10px] md:text-xs font-black shadow-lg shadow-primary/20 transition-all uppercase tracking-widest">
                  Registrarse
                </Button>
              </Link>
            </div>
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#284D99] h-10 w-10 rounded-full hover:bg-gray-100">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="rounded-l-[2rem] p-8 border-none bg-white">
                  <SheetHeader className="mb-8 text-left">
                    <SheetTitle className="text-xl font-black text-[#284D99] uppercase tracking-tighter">Menú de Navegación</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col items-start gap-2">
                    <NavLinks mobile />
                    <div className="pt-8 w-full space-y-3">
                      <Link href="/login" className="block"><Button variant="outline" className="w-full h-12 rounded-xl font-black text-lg text-[#284D99]">INICIAR SESIÓN</Button></Link>
                      <Link href="/register" className="block"><Button className="w-full h-12 rounded-xl font-black text-lg bg-primary">REGISTRARSE</Button></Link>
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
              <div key={img.id} className={cn("absolute inset-0 transition-opacity duration-[1500ms]", activeSlide === index ? "opacity-100" : "opacity-0")}>
                <Image src={img.imageUrl} alt={img.description} fill className={cn("object-cover transition-transform duration-[8000ms]", activeSlide === index ? "scale-110" : "scale-100")} priority={index === 0} />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent z-10" />
          </div>
          <div className="container mx-auto px-6 md:px-12 relative z-30">
            <div className="grid lg:grid-cols-5 gap-6 md:gap-10 items-center w-full max-w-[1000px] mx-auto py-6 md:py-10">
              <div className="lg:col-span-3 space-y-4 flex flex-col items-center lg:items-start text-center lg:text-left">
                <div className="space-y-2 bg-white/10 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] border border-white/20 shadow-2xl inline-block">
                  <h1 className="text-3xl md:text-[40px] font-black text-white tracking-tighter leading-none uppercase">PORTAL DE<br/><span className="text-[#4DCEE5]">PREINSCRIPCIÓN</span></h1>
                  <p className="text-[8px] md:text-[10px] text-white/95 font-black uppercase tracking-[0.4em] mt-2">Universidad Politécnica Territorial José Antonio Anzoátegui</p>
                </div>
                <p className="text-xs md:text-base text-white font-bold max-w-md bg-black/30 backdrop-blur-2xl p-4 md:p-6 rounded-[1.5rem] border border-white/10 shadow-2xl">Bienvenido al sistema oficial de gestión de nuevos ingresos. Inicia tu trayectoria académica hoy mismo.</p>
                <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-2 w-full">
                  <Link href="/register" className="w-full sm:w-auto"><Button size="lg" className="w-full h-12 md:h-14 font-black rounded-xl bg-primary flex justify-between items-center gap-4 px-8 shadow-xl uppercase tracking-widest">EMPEZAR <ArrowRight className="h-5 w-5" /></Button></Link>
                  <Button onClick={handleStatusCheck} size="lg" className="w-full sm:w-auto h-12 md:h-14 font-black rounded-xl border-2 border-white/40 bg-white/10 backdrop-blur-3xl shadow-2xl text-white uppercase tracking-widest px-6">Ver Mi Estatus</Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="nuestra-institucion" className="py-12 md:py-24 bg-white scroll-mt-24 overflow-hidden">
          <div className="container mx-auto px-6 mb-10 text-center space-y-2">
            <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Excelencia Académica</span>
            <h2 className="text-2xl md:text-4xl font-black text-[#284D99] uppercase tracking-tighter">Nuestra Institución</h2>
            <div className="h-1 w-20 bg-accent mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-white border-y-2 border-white shadow-2xl w-full">
            {BENEFITS_DATA.map((benefit, idx) => (
              <Dialog key={idx} onOpenChange={(open) => { if(!open) setSelectedPNF(null); }}>
                <DialogTrigger asChild>
                  <div className="group relative h-[400px] md:h-[600px] overflow-hidden cursor-pointer">
                    <div className="absolute inset-0 z-0">
                      <Image 
                        src={benefit.image || "https://picsum.photos/seed/historia/1200/800"} 
                        alt={benefit.title} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-[3000ms]" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-20" />
                    </div>
                    <div className="relative z-30 h-full p-8 flex flex-col justify-end">
                      <div className="p-3 bg-white/10 backdrop-blur-xl rounded-xl w-fit border border-white/20 shadow-2xl mb-3 group-hover:rotate-12 transition-all">{benefit.icon}</div>
                      <div className="space-y-2">
                        <h3 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter leading-tight drop-shadow-lg">{benefit.title}</h3>
                        <p className="text-white/90 font-bold text-base leading-relaxed drop-shadow-md">{benefit.desc}</p>
                        <div className="flex items-center gap-2 text-[#4DCEE5] font-black text-[10px] uppercase tracking-[0.4em] pt-2">Explorar más <ArrowRight className="h-4 w-4" /></div>
                      </div>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-4xl rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl max-h-[90vh] flex flex-col">
                  <div className={cn("p-6 md:p-8 bg-gradient-to-br text-white shrink-0 relative", benefit.color)}>
                    <div className="flex items-center gap-6"><div className="p-3 bg-white/10 backdrop-blur-2xl rounded-xl border border-white/20 shadow-xl">{benefit.icon}</div><div className="space-y-1"><span className="text-[10px] font-black uppercase tracking-[0.5em] opacity-70">Portal UPTJAA</span><DialogTitle className="text-xl md:text-3xl font-black text-white tracking-tighter uppercase leading-none">{benefit.title}</DialogTitle></div></div>
                  </div>
                  <div className="flex-1 overflow-y-auto bg-white"><div className="p-6 md:p-10">{benefit.modalContent}</div></div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </section>

        <section id="ubicanos-aqui" className="py-24 md:py-40 bg-slate-50 relative overflow-hidden scroll-mt-24">
          <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none select-none">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#284D99_1px,transparent_1px)] [background-size:40px_40px]"></div>
          </div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row gap-16 items-center lg:items-start">
              <div className="w-full lg:w-1/2 space-y-10">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                    <MapPin className="h-4 w-4 text-accent" />
                    <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em]">Hub Geográfico</span>
                  </div>
                  <h2 className="text-4xl md:text-7xl font-black text-primary uppercase tracking-tighter leading-none">
                    NUESTRA <br/><span className="text-accent italic">UBICACIÓN</span>
                  </h2>
                  <p className="text-lg md:text-xl font-medium text-muted-foreground max-w-xl leading-tight">
                    Encuentra el epicentro de la formación tecnológica en el sur de Anzoátegui. Nuestra sede principal está estratégicamente posicionada para el desarrollo regional.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="p-8 bg-white rounded-[2.5rem] border-2 border-primary/5 shadow-xl space-y-4">
                    <div className="p-3 bg-primary/5 rounded-2xl w-fit text-primary"><Building2 className="h-6 w-6" /></div>
                    <div className="space-y-1">
                      <h4 className="font-black text-primary uppercase text-sm tracking-widest">Sede Principal</h4>
                      <p className="text-muted-foreground font-bold text-xs leading-tight">San José de Guanipa, Sector Los Potocos.</p>
                    </div>
                  </div>
                  <div className="p-8 bg-white rounded-[2.5rem] border-2 border-primary/5 shadow-xl space-y-4">
                    <div className="p-3 bg-accent/5 rounded-2xl w-fit text-accent"><Globe2 className="h-6 w-6" /></div>
                    <div className="space-y-1">
                      <h4 className="font-black text-primary uppercase text-sm tracking-widest">Coordenadas</h4>
                      <p className="text-muted-foreground font-bold text-xs leading-tight">Lat: 8.87351°<br/>Long: -64.13535°</p>
                    </div>
                  </div>
                  <div className="p-8 bg-white rounded-[2.5rem] border-2 border-primary/5 shadow-xl space-y-4 sm:col-span-2">
                    <div className="p-3 bg-green-50 rounded-2xl w-fit text-green-600"><Clock className="h-6 w-6" /></div>
                    <div className="space-y-1">
                      <h4 className="font-black text-primary uppercase text-sm tracking-widest">Horario de Atención</h4>
                      <p className="text-muted-foreground font-bold text-xs leading-tight text-balance">Lunes a Viernes: 08:00 AM - 04:00 PM (Jornada de Preinscripción Continua)</p>
                    </div>
                  </div>
                </div>

                <Link href="https://maps.app.goo.gl/F7Aoyrjg8mY5LUYd9" target="_blank" rel="noopener noreferrer">
                  <Button className="h-20 w-full bg-primary text-white font-black rounded-2xl text-lg shadow-2xl hover:scale-[1.02] transition-all group border-b-8 border-primary-foreground/10">
                    OBTENER RUTA GPS <Compass className="ml-3 h-6 w-6 group-hover:rotate-12 transition-transform" />
                  </Button>
                </Link>
              </div>

              <div className="w-full lg:w-1/2 relative group">
                <div className="absolute -inset-4 bg-accent/20 rounded-[4.5rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                <div className="relative h-[500px] md:h-[700px] rounded-[4rem] overflow-hidden border-[16px] border-white shadow-2xl bg-white">
                  <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.064560410453!2d-64.13535942416187!3d8.873516591181825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8c460f852e9e6f3d%3A0x6b77c5e9334586d0!2sUniversidad%20Polit%C3%A9cnica%20Territorial%20Jos%C3%A9%20Antonio%20Anzo%C3%A1tegui!5e0!3m2!1ses!2sve!4v1717000000000!5m2!1ses!2sve" width="100%" height="100%" style={{ border: 0 }} allowFullScreen={false} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="grayscale contrast-125 hover:grayscale-0 transition-all duration-[2000ms] scale-105 group-hover:scale-100" />
                  
                  <div className="absolute top-8 right-8 p-6 bg-white/90 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl space-y-2 max-w-[200px] pointer-events-none">
                    <span className="text-[8px] font-black text-primary/40 uppercase tracking-widest block">Status del Servidor</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="text-[10px] font-black text-primary uppercase">Sede Online</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="redes-sociales" className="py-24 md:py-40 bg-[#0F172A] text-white overflow-hidden relative scroll-mt-24">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent rounded-full blur-[150px]"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#284D99] rounded-full blur-[100px]"></div>
          </div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center space-y-6 mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/20 backdrop-blur-md rounded-full border border-white/10">
                <Share2 className="h-4 w-4 text-accent" />
                <span className="text-[10px] font-black text-accent uppercase tracking-[0.5em]">Ecosistema Digital</span>
              </div>
              <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tighter leading-none">NUESTRA <br/><span className="text-[#4DCEE5] italic">COMUNIDAD</span></h2>
              <p className="text-lg md:text-xl font-medium text-white/60 max-w-2xl mx-auto">Síguenos en nuestras plataformas oficiales para estar al día con los procesos de admisión, eventos y logros institucionales.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {[
                { name: "Instagram", icon: <Instagram className="h-10 w-10" />, handle: "@uptjaa.oficial", url: "https://www.instagram.com/uptjaa.oficial/", color: "hover:bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]" },
                { name: "Facebook", icon: <Facebook className="h-10 w-10" />, handle: "UPTJAA Oficial", url: "https://www.facebook.com/p/UPT-Jos%C3%A9-Antonio-Anzo%C3%A1tegui-Uptjaa-100064183145081/", color: "hover:bg-[#1877F2]" },
                { name: "Twitter / X", icon: <svg className="h-10 w-10" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-9.56-6.638 9.56H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z"/></svg>, handle: "@UPTJAAOficial", url: "https://x.com/UPTJAAOficial", color: "hover:bg-black" },
                { name: "YouTube", icon: <Youtube className="h-10 w-10" />, handle: "UPTJAA TV", url: "https://www.youtube.com/@uptjaaoficial5828", color: "hover:bg-[#FF0000]" },
              ].map((social, i) => (
                <Link key={i} href={social.url} target="_blank" rel="noopener noreferrer" className={cn("group p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-xl transition-all duration-500 flex flex-col items-center justify-center gap-8 text-center", social.color)}>
                  <div className="p-6 rounded-[1.5rem] bg-white/10 group-hover:bg-white group-hover:text-primary transition-all duration-500 scale-110">
                    {social.icon}
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-black uppercase text-xs tracking-[0.3em] text-accent group-hover:text-white transition-colors">{social.name}</h4>
                    <p className="font-bold text-xl group-hover:scale-105 transition-transform tracking-tight">{social.handle}</p>
                  </div>
                  <div className="pt-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white">
                    Ver Perfil <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t pt-20 pb-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10 border-b border-dashed pb-10 mb-10">
            <div className="flex items-center gap-3">
              <div className="space-y-0.5">
                <h4 className="font-black text-primary uppercase tracking-tighter leading-none">UPTJAA</h4>
                <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Excelencia Tecnológica</p>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <Link href="file:///C:/Users/Usuario/Downloads/Manual_Usuario_Preinscripciones_Colorido.pdf" className="text-muted-foreground hover:text-accent transition-colors text-xs font-black uppercase tracking-widest underline underline-offset-4">Portal de Ayuda</Link>
            </div>
          </div>
          <div className="text-center opacity-40">
            <p className="text-[10px] md:sm font-black text-[#284D99] uppercase tracking-[0.5em]">&copy; {currentYear} Universidad Politécnica Territorial José Antonio Anzoátegui. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
