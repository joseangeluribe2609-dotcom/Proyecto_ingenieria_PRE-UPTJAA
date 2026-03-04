
"use client";

import { use, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  FileCheck, 
  ShieldCheck, 
  AlertCircle,
  CheckCircle2,
  Upload,
  Mail,
  IdCard,
  Info,
  MapPin,
  UserCircle,
  File as FileIcon,
  Loader2
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { doc, collection } from "firebase/firestore";

export default function CareerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const db = useFirestore();
  
  const careerRef = useMemoFirebase(() => doc(db, "careers", id), [db, id]);
  const { data: career, isLoading: pageLoading } = useDoc(careerRef);
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const [notasFile, setNotasFile] = useState<File | null>(null);
  const [opsuFile, setOpsuFile] = useState<File | null>(null);

  const currentYear = new Date().getFullYear();
  const minAllowedYear = currentYear - 16; // Límite de 16 años de edad

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File | null) => void) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const formValues = Object.fromEntries(formData.entries());

    if (!date) {
      toast({ variant: "destructive", title: "Dato Requerido", description: "Por favor, selecciona tu fecha de nacimiento en el almanaque." });
      return;
    }

    setLoading(true);

    try {
      const applicantsRef = collection(db, "applicants");
      
      addDocumentNonBlocking(applicantsRef, {
        ...formValues,
        birthdate: date.toISOString(),
        careerId: id,
        careerName: career?.name,
        status: "Pendiente",
        createdAt: new Date().toISOString(),
        docs: {
          notas: "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png",
          opsu: "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png",
        },
      });

      setIsSubmitted(true);
      toast({
        title: "Registro en Base de Datos Exitoso",
        description: "Tu solicitud ha sido guardada en Firestore correctamente.",
      });
    } catch (error) {
      console.error("Error submitting application: ", error);
      toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudo conectar con la base de datos. Intenta de nuevo." });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  if (!career) return <div className="min-h-screen flex items-center justify-center"><Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription>Carrera no encontrada en Firestore.</AlertDescription></Alert></div>;

  const careerImg = PlaceHolderImages.find(img => img.id === career.imageKey);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg">
              <Image
                src={careerImg?.imageUrl || "https://picsum.photos/seed/career-detail/1200/800"}
                alt={career.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                <h1 className="text-4xl font-bold text-white">{career.name}</h1>
              </div>
            </div>

            <section className="bg-card p-8 rounded-2xl shadow-sm space-y-4">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <FileCheck className="h-6 w-6 text-accent" />
                Información del PNF
              </h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {career.longDescription || career.description}
              </p>
            </section>

            <section className="bg-secondary p-8 rounded-2xl border border-accent/20 space-y-4">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <CalendarIcon className="h-6 w-6 text-accent" />
                Fechas de Control de Estudios
              </h2>
              <p className="text-primary/80">
                Debes presentarte en la sede principal del Tigre en las siguientes fechas una vez completado este formulario:
              </p>
              <div className="flex items-center gap-3 bg-white p-4 rounded-xl font-bold text-primary shadow-sm inline-block">
                <AlertCircle className="h-5 w-5 text-accent" />
                {career.enrollmentDates}
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            {!isSubmitted ? (
              <Card className="shadow-xl border-none">
                <CardHeader className="bg-primary text-white rounded-t-xl">
                  <CardTitle className="text-xl">Preinscripción Digital</CardTitle>
                  <CardDescription className="text-white/80">
                    Datos sincronizados con la base de datos oficial.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullname">Nombre Completo</Label>
                        <Input name="fullname" id="fullname" placeholder="Juan Pérez" required />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="id-number">Cédula</Label>
                          <div className="relative">
                            <Input 
                              name="id-number" 
                              id="id-number" 
                              placeholder="27123456" 
                              required 
                              className="pl-9" 
                              maxLength={14} 
                              pattern="[0-9]*"
                              onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                            />
                            <IdCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sex">Sexo</Label>
                          <Select name="sex" required>
                            <SelectTrigger id="sex"><SelectValue placeholder="Elegir" /></SelectTrigger>
                            <SelectContent><SelectItem value="masculino">Masculino</SelectItem><SelectItem value="femenino">Femenino</SelectItem></SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Fecha de Nacimiento (Mín. 16 años)</Label>
                        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn("w-full justify-start text-left font-normal h-12", !date && "text-muted-foreground")}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {date ? format(date, "PPP", { locale: es }) : <span>Abrir Almanaque</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 flex flex-col" align="start">
                            <Calendar 
                              mode="single" 
                              selected={date} 
                              onSelect={setDate} 
                              initialFocus 
                              locale={es} 
                              captionLayout="dropdown" 
                              fromYear={1950} 
                              toYear={minAllowedYear}
                            />
                            <div className="p-2 border-t flex justify-end bg-muted/20">
                              <Button type="button" size="sm" className="bg-primary text-white font-bold px-6" onClick={() => setIsCalendarOpen(false)}>OK</Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Correo</Label>
                        <div className="relative">
                          <Input name="email" id="email" type="email" required className="pl-9" />
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Teléfono</Label>
                        <Input name="phone" id="phone" required placeholder="0412..." />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address">Dirección Corta</Label>
                        <Textarea name="address" id="address" required />
                      </div>
                    </div>
                  </form>
                </CardContent>
                <CardFooter>
                  <Button form="enrollment-form" type="submit" className="w-full h-12 bg-accent hover:bg-accent/90 text-primary font-bold text-lg" disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</> : "Completar Preinscripción"}
                  </Button>
                </CardFooter>
              </Card>
            ) : (
              <div className="sticky top-24 space-y-6">
                <Alert className="bg-green-50 border-green-200 py-8">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                  <AlertTitle className="text-2xl font-bold text-green-800">¡Registro en Firestore!</AlertTitle>
                  <AlertDescription className="text-green-700 text-lg">
                    Tus datos han sido transmitidos a la base de datos de la UPTJAA para la carrera de <strong>{career?.name}</strong>.
                  </AlertDescription>
                </Alert>
                <Link href="/dashboard" className="block">
                  <Button className="w-full h-12 bg-primary">Volver al Catálogo</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
