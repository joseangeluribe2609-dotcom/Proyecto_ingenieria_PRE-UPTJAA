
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
import { useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking, useUser } from "@/firebase";
import { doc, collection } from "firebase/firestore";

export default function CareerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  
  const careerRef = useMemoFirebase(() => doc(db, "careers", id), [db, id]);
  const { data: career, isLoading: pageLoading } = useDoc(careerRef);
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const minAllowedYear = currentYear - 16; 

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "Debes estar autenticado para preinscribirte." });
        return;
    }

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    if (!date) {
      toast({ variant: "destructive", title: "Dato Requerido", description: "Por favor, selecciona tu fecha de nacimiento en el almanaque." });
      return;
    }

    setLoading(true);

    try {
      const registrationsRef = collection(db, "preRegistrations");
      const registrationId = Math.random().toString(36).substr(2, 9);
      
      const nationality = formData.get("nationality") as string;
      const cedulaNumber = formData.get("cedula") as string;
      const fullCedula = `${nationality}-${cedulaNumber}`;

      addDocumentNonBlocking(registrationsRef, {
        id: registrationId,
        studentId: user.uid,
        careerId: id,
        careerName: career?.name,
        applicationFirstName: formData.get("firstname") as string,
        applicationLastName: formData.get("lastname") as string,
        applicationCedulaNumber: fullCedula,
        applicationPhoneNumber: formData.get("phone") as string,
        applicationGender: formData.get("gender") as string,
        applicationAddress: formData.get("address") as string,
        applicationBirthDate: date.toISOString(),
        opsuCertificateUrl: "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png",
        submissionDateTime: new Date().toISOString(),
        status: "Pendiente",
        notes: ""
      });

      setIsSubmitted(true);
      toast({
        title: "Registro Exitoso",
        description: "Tu solicitud ha sido guardada en la base de datos oficial.",
      });
    } catch (error) {
      console.error("Error submitting application: ", error);
      toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudo conectar con la base de datos." });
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
          </div>

          <div className="lg:col-span-1">
            {!isSubmitted ? (
              <Card className="shadow-xl border-none">
                <CardHeader className="bg-primary text-white rounded-t-xl">
                  <CardTitle className="text-xl">Preinscripción Digital</CardTitle>
                  <CardDescription className="text-white/80">
                    Completa tus datos para reservar cupo en {career.name}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="firstname">Nombre</Label>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-accent cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>poner el nombre real del estudiante, sin apodos ni sobrenombre</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Input name="firstname" id="firstname" required />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="lastname">Apellido</Label>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-accent cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>poner el nombre real del estudiante, sin apodos ni sobrenombre</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Input name="lastname" id="lastname" required />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="cedula">Cédula</Label>
                        <div className="flex gap-2">
                          <Select name="nationality" defaultValue="V">
                            <SelectTrigger className="w-[80px]">
                              <SelectValue placeholder="V/E" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="V">V</SelectItem>
                              <SelectItem value="E">E</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="relative flex-1">
                            <Input name="cedula" id="cedula" placeholder="27123456" required className="pl-9" maxLength={10} pattern="[0-9]*" />
                            <IdCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Sexo</Label>
                        <Select name="gender" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Masculino">Masculino</SelectItem>
                            <SelectItem value="Femenino">Femenino</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Fecha de Nacimiento</Label>
                      <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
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
                            <Button type="button" size="sm" className="bg-primary text-white font-bold" onClick={() => setIsCalendarOpen(false)}>OK</Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Teléfono de Contacto</Label>
                      <Input name="phone" id="phone" required placeholder="04120000000" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Dirección de Habitación</Label>
                      <Textarea name="address" id="address" required placeholder="Ej: Av. Principal, Sector Guanipa, Casa #12" className="min-h-[100px]" />
                    </div>
                  </form>
                </CardContent>
                <CardFooter>
                  <Button form="enrollment-form" type="submit" className="w-full bg-accent hover:bg-accent/90 text-primary font-bold" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Enviar Preinscripción"}
                  </Button>
                </CardFooter>
              </Card>
            ) : (
              <div className="sticky top-24 space-y-6">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                  <AlertTitle className="text-xl font-bold text-green-800">¡Registro Completado!</AlertTitle>
                  <AlertDescription className="text-green-700">
                    Tus datos han sido guardados exitosamente. Un administrador revisará tu expediente pronto.
                  </AlertDescription>
                </Alert>
                <Link href="/dashboard" className="block">
                  <Button className="w-full bg-primary">Volver al Catálogo</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
