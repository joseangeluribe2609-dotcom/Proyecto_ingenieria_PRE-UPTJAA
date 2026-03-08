
"use client";

import * as React from "react";
import { useState, use } from "react";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  Loader2,
  Camera,
  ImageIcon,
  Home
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
import { Separator } from "@/components/ui/separator";

const OFFICIAL_DOC_IMAGE = "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png";

export default function CareerDetailPage(props: { params: Promise<{ id: string }> }) {
  // Unwrapping params Promise as required by Next.js 15
  const params = use(props.params);
  const id = params.id;
  
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  
  const careerRef = useMemoFirebase(() => (db && id) ? doc(db, "careers", id) : null, [db, id]);
  const { data: career, isLoading: pageLoading } = useDoc(careerRef);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const [docs, setDocs] = useState({
    opsu: false,
    convenio: false,
    equivalencia: false,
    notas: false
  });

  const currentYear = new Date().getFullYear();
  const minAllowedYear = currentYear - 16; 

  const formattedEnrollmentDates = globalSettings?.startDate && globalSettings?.endDate 
    ? `Del ${format(new Date(globalSettings.startDate), 'dd')} al ${format(new Date(globalSettings.endDate), 'dd')} de ${format(new Date(globalSettings.endDate), 'MMMM', {locale: es})}, ${format(new Date(globalSettings.endDate), 'yyyy')}`
    : career?.enrollmentDates || "Fechas por confirmar";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "Debes estar autenticado para preinscribirte." });
        return;
    }

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    if (!date) {
      toast({ variant: "destructive", title: "Dato Requerido", description: "Por favor, selecciona tu fecha de nacimiento." });
      return;
    }

    if (!docs.notas) {
      toast({ 
        variant: "destructive", 
        title: "Notas Faltantes", 
        description: "Debe adjuntar sus Notas Certificadas (requisito obligatorio)." 
      });
      return;
    }

    const hasAtLeastOneAssignmentDoc = docs.opsu || docs.convenio || docs.equivalencia;
    if (!hasAtLeastOneAssignmentDoc) {
      toast({ 
        variant: "destructive", 
        title: "Documento Faltante", 
        description: "Debe adjuntar al menos uno de los documentos de asignación (OPSU, Convenio o Equivalencia)." 
      });
      return;
    }

    setLoading(true);

    try {
      const registrationsRef = collection(db!, "preRegistrations");
      const registrationId = Math.random().toString(36).substr(2, 9);
      
      const nationality = formData.get("nationality") as string;
      const cedulaNumber = formData.get("cedula") as string;
      const fullCedula = `${nationality}-${cedulaNumber}`;

      const phonePrefix = formData.get("phonePrefix") as string;
      const phoneNumber = formData.get("phone") as string;
      const fullPhone = `${phonePrefix}${phoneNumber}`;

      addDocumentNonBlocking(registrationsRef, {
        id: registrationId,
        studentId: user.uid,
        careerId: id,
        careerName: career?.name,
        applicationFirstName: formData.get("firstname") as string,
        applicationLastName: formData.get("lastname") as string,
        applicationCedulaNumber: fullCedula,
        applicationPhoneNumber: fullPhone,
        applicationEmail: user.email,
        applicationGender: formData.get("gender") as string,
        applicationAddress: formData.get("address") as string,
        applicationBirthDate: date.toISOString(),
        opsuCertificateUrl: docs.opsu ? OFFICIAL_DOC_IMAGE : "",
        convenioCertificateUrl: docs.convenio ? OFFICIAL_DOC_IMAGE : "",
        equivalenciaCertificateUrl: docs.equivalencia ? OFFICIAL_DOC_IMAGE : "",
        notasCertificadasUrl: docs.notas ? OFFICIAL_DOC_IMAGE : "",
        submissionDateTime: new Date().toISOString(),
        status: "Pendiente",
        notes: ""
      });

      setIsSubmitted(true);
      toast({
        title: "Registro Exitoso",
        description: "Tu solicitud y documentos han sido guardados.",
      });
    } catch (error) {
      console.error("Error submitting application: ", error);
      toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudo conectar con la base de datos." });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (field: keyof typeof docs) => {
    setDocs(prev => ({ ...prev, [field]: true }));
    toast({
      title: "Documento Seleccionado",
      description: "La imagen ha sido cargada al formulario.",
    });
  };

  if (pageLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  if (!career) return <div className="min-h-screen flex items-center justify-center"><Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription>Carrera no encontrada.</AlertDescription></Alert></div>;

  const careerImg = PlaceHolderImages.find(img => img.id === career.imageKey) || PlaceHolderImages.find(img => img.id === "informatica");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-6xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg border-4 border-white">
              <Image
                src={careerImg?.imageUrl || "https://picsum.photos/seed/career-detail/1200/800"}
                alt={career.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-8">
                <h1 className="text-4xl font-bold text-white uppercase tracking-tighter">{career.name}</h1>
              </div>
            </div>

            <section className="bg-card p-8 rounded-2xl shadow-sm space-y-4 border">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <FileCheck className="h-6 w-6 text-accent" />
                Información del Programa (PNF)
              </h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-lg">
                {career.longDescription || career.description}
              </p>
            </section>

            <section className="bg-blue-50/50 p-8 rounded-2xl border border-blue-100 space-y-6">
              <h2 className="text-2xl font-bold text-[#284D99] flex items-center gap-3">
                <CalendarIcon className="h-7 w-7 text-[#4DCEE5]" />
                Inscripciones Presenciales
              </h2>
              <p className="text-[#284D99]/70 font-medium">
                Las jornadas de formalización de inscripción se llevarán a cabo en la sede principal (Sede de San José de Guanipa):
              </p>
              
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50 flex items-center gap-4">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Info className="h-6 w-6 text-[#4DCEE5]" />
                </div>
                <span className="text-xl font-black text-[#284D99]">
                  {formattedEnrollmentDates}
                </span>
              </div>

              <p className="text-xs text-muted-foreground italic">
                * Es obligatorio haber completado este formulario de preinscripción digital antes de asistir a la sede.
              </p>
            </section>
          </div>

          <div className="lg:col-span-1">
            {!isSubmitted ? (
              <Card className="shadow-2xl border-none overflow-hidden rounded-3xl">
                <CardHeader className="bg-primary text-white p-8">
                  <CardTitle className="text-2xl font-black uppercase tracking-tight">Preinscripción</CardTitle>
                  <CardDescription className="text-white/80 font-medium">
                    Completa tus datos para formalizar tu solicitud.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                       <h3 className="font-bold text-primary text-sm uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                         <UserCircle className="h-4 w-4 text-accent" />
                         Datos Personales
                       </h3>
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
                          <Input name="firstname" id="firstname" required className="h-11" />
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
                          <Input name="lastname" id="lastname" required className="h-11" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cedula">Cédula</Label>
                          <div className="flex gap-2">
                            <Select name="nationality" defaultValue="V">
                              <SelectTrigger className="w-[80px] h-11">
                                <SelectValue placeholder="V/E" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="V">V</SelectItem>
                                <SelectItem value="E">E</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="relative flex-1">
                              <Input 
                                name="cedula" 
                                id="cedula" 
                                placeholder="27123456" 
                                required 
                                className="pl-9 h-11" 
                                maxLength={10} 
                                onKeyPress={(e) => {
                                  if (!/[0-9]/.test(e.key)) {
                                    e.preventDefault();
                                  }
                                }}
                                onChange={(e) => {
                                  e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                                }}
                              />
                              <IdCard className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gender">Sexo</Label>
                          <Select name="gender" required>
                            <SelectTrigger className="h-11">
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
                            <Button variant="outline" className={cn("w-full h-11 justify-start text-left font-normal", !date && "text-muted-foreground")}>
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
                              startMonth={new Date(1950, 0)} 
                              endMonth={new Date(minAllowedYear, 11)}
                            />
                            <div className="p-2 border-t flex justify-end bg-muted/20">
                              <Button type="button" size="sm" className="bg-primary text-white font-bold" onClick={() => setIsCalendarOpen(false)}>OK</Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Teléfono de Contacto</Label>
                        <div className="flex gap-2">
                          <Select name="phonePrefix" defaultValue="0412">
                            <SelectTrigger className="w-[100px] h-11">
                              <SelectValue placeholder="0412" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0414">0414</SelectItem>
                              <SelectItem value="0424">0424</SelectItem>
                              <SelectItem value="0416">0416</SelectItem>
                              <SelectItem value="0426">0426</SelectItem>
                              <SelectItem value="0412">0412</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="relative flex-1">
                            <Input 
                              name="phone" 
                              id="phone" 
                              required 
                              placeholder="1234567" 
                              className="h-11" 
                              maxLength={9} 
                              pattern="[0-9]*"
                              inputMode="tel"
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault();
                                }
                              }}
                              onChange={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address">Dirección de Habitación</Label>
                        <Textarea name="address" id="address" required placeholder="Ej: Av. Principal, Sector..." className="min-h-[80px]" />
                      </div>
                    </div>

                    <div className="space-y-4">
                       <h3 className="font-bold text-primary text-sm uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                         <FileIcon className="h-4 w-4 text-accent" />
                         Notas Certificadas (Requisito Obligatorio)
                       </h3>
                       <div className="bg-muted/20 p-4 rounded-xl border-2 border-dashed border-primary/20">
                          <Label 
                            htmlFor="notas-upload" 
                            className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <div className="flex flex-col items-center justify-center pt-2 pb-2">
                              {docs.notas ? (
                                <>
                                  <CheckCircle2 className="w-6 h-6 mb-2 text-green-500" />
                                  <p className="text-green-600 font-black text-[10px] uppercase">Notas Adjuntadas</p>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-6 h-6 mb-2 text-blue-500 animate-bounce" />
                                  <p className="text-blue-600 font-black text-[10px] uppercase">Haga clic aquí para adjuntar imagen de sus notas</p>
                                </>
                              )}
                            </div>
                            <Input 
                              id="notas-upload" 
                              type="file" 
                              accept="image/*" 
                              onChange={() => handleFileChange('notas')} 
                              className="hidden" 
                            />
                          </Label>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <h3 className="font-bold text-primary text-sm uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                         <ImageIcon className="h-4 w-4 text-accent" />
                         Documentos de Asignación
                       </h3>
                       
                       <Accordion type="single" collapsible className="w-full">
                         <AccordionItem value="opsu" className="border-none bg-muted/20 px-4 rounded-xl mb-2">
                           <AccordionTrigger className="hover:no-underline py-3">
                             <div className="flex items-center gap-2 text-left">
                               <div className="flex items-center gap-1">
                                 <span className="text-xs font-bold uppercase text-muted-foreground">Asignado por la OPSU</span>
                                 <Tooltip>
                                   <TooltipTrigger asChild>
                                     <Info className="h-3 w-3 text-accent cursor-help" />
                                   </TooltipTrigger>
                                   <TooltipContent className="max-w-[300px] p-4">
                                     <p className="text-xs leading-relaxed">
                                       <strong>Asignado por la OPSU:</strong> Ser asignado por la OPSU significa que obtuviste un cupo universitario a través del Sistema Nacional de Ingreso (SNI) en una universidad pública. El documento principal es la Planilla o Certificado de Asignación.
                                     </p>
                                   </TooltipContent>
                                 </Tooltip>
                               </div>
                               {docs.opsu && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                             </div>
                           </AccordionTrigger>
                           <AccordionContent>
                             <div className="pb-4">
                               <Label 
                                 htmlFor="opsu-upload" 
                                 className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group"
                               >
                                 <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                   <Upload className="w-6 h-6 mb-2 text-blue-500 animate-bounce" />
                                   <p className="text-blue-600 font-black text-[10px] animate-pulse uppercase">
                                     Haga clic aquí para adjuntar el documento
                                   </p>
                                 </div>
                                 <Input 
                                   id="opsu-upload" 
                                   type="file" 
                                   accept="image/*" 
                                   onChange={() => handleFileChange('opsu')} 
                                   className="hidden" 
                                 />
                               </Label>
                             </div>
                           </AccordionContent>
                         </AccordionItem>

                         <AccordionItem value="convenio" className="border-none bg-muted/20 px-4 rounded-xl mb-2">
                           <AccordionTrigger className="hover:no-underline py-3">
                             <div className="flex items-center gap-2 text-left">
                               <div className="flex items-center gap-1">
                                 <span className="text-xs font-bold uppercase text-muted-foreground">Asignado por Convenio</span>
                                 <Tooltip>
                                   <TooltipTrigger asChild>
                                     <Info className="h-3 w-3 text-accent cursor-help" />
                                   </TooltipTrigger>
                                   <TooltipContent className="max-w-[300px] p-4">
                                     <p className="text-xs leading-relaxed">
                                       <strong>Asignado por Convenio:</strong> Ingresar mediante programas especiales, convenios gremiales, alto rendimiento o condiciones socioeconómicas específicas, en lugar del proceso general de la OPSU.
                                     </p>
                                   </TooltipContent>
                                 </Tooltip>
                               </div>
                               {docs.convenio && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                             </div>
                           </AccordionTrigger>
                           <AccordionContent>
                             <div className="pb-4">
                               <Label 
                                 htmlFor="convenio-upload" 
                                 className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group"
                               >
                                 <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                   <Upload className="w-6 h-6 mb-2 text-blue-500 animate-bounce" />
                                   <p className="text-blue-600 font-black text-[10px] animate-pulse uppercase">
                                     Haga clic aquí para adjuntar el documento
                                   </p>
                                 </div>
                                 <Input 
                                   id="convenio-upload" 
                                   type="file" 
                                   accept="image/*" 
                                   onChange={() => handleFileChange('convenio')} 
                                   className="hidden" 
                                 />
                               </Label>
                             </div>
                           </AccordionContent>
                         </AccordionItem>

                         <AccordionItem value="equivalencia" className="border-none bg-muted/20 px-4 rounded-xl mb-2">
                           <AccordionTrigger className="hover:no-underline py-3">
                             <div className="flex items-center gap-2 text-left">
                               <div className="flex items-center gap-1">
                                 <span className="text-xs font-bold uppercase text-muted-foreground">Asignado por Equivalencia</span>
                                 <Tooltip>
                                   <TooltipTrigger asChild>
                                     <Info className="h-3 w-3 text-accent cursor-help" />
                                   </TooltipTrigger>
                                   <TooltipContent className="max-w-[300px] p-4">
                                     <p className="text-xs leading-relaxed">
                                       <strong>Asignado por Equivalencia:</strong> Es el reconocimiento legal de materias aprobadas en otra universidad para que no tengas que cursarlas de nuevo. El resultado es una Resolución de Equivalencias que valida tu avance académico. tambien se puede insertar el titulo de tecnico superios universitario
                                     </p>
                                   </TooltipContent>
                                 </Tooltip>
                               </div>
                               {docs.equivalencia && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                             </div>
                           </AccordionTrigger>
                           <AccordionContent>
                             <div className="pb-4">
                               <Label 
                                 htmlFor="equivalencia-upload" 
                                 className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group"
                               >
                                 <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                   <Upload className="w-6 h-6 mb-2 text-blue-500 animate-bounce" />
                                   <p className="text-blue-600 font-black text-[10px] animate-pulse uppercase">
                                     Haga clic aquí para adjuntar el documento
                                   </p>
                                 </div>
                                 <Input 
                                   id="equivalencia-upload" 
                                   type="file" 
                                   accept="image/*" 
                                   onChange={() => handleFileChange('equivalencia')} 
                                   className="hidden" 
                                 />
                               </Label>
                             </div>
                           </AccordionContent>
                         </AccordionItem>
                       </Accordion>
                       <p className="text-[10px] font-black text-accent uppercase tracking-widest text-center animate-pulse">
                         (Mínimo uno de los 3 documentos de asignación anteriores es obligatorio)
                       </p>
                    </div>
                  </form>
                </CardContent>
                <CardFooter className="p-8 bg-muted/30">
                  <Button form="enrollment-form" type="submit" className="w-full h-16 bg-accent hover:bg-accent/90 text-white font-black text-xl rounded-2xl shadow-xl transition-all hover:scale-[1.02]" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Enviar Preinscripción"}
                  </Button>
                </CardFooter>
              </Card>
            ) : (
              <div className="sticky top-24 space-y-6">
                <Alert className="bg-green-50 border-green-200 border-2 rounded-[2rem] p-8">
                  <CheckCircle2 className="h-16 w-16 text-green-600 mb-6" />
                  <AlertTitle className="text-2xl font-black text-green-800 uppercase tracking-tighter">¡Solicitud Enviada!</AlertTitle>
                  <AlertDescription className="text-green-700 text-lg font-medium leading-tight">
                    Tus datos y documentos han sido registrados exitosamente en Firestore.
                  </AlertDescription>
                </Alert>
                <Link href="/dashboard" className="block">
                  <Button className="w-full h-14 bg-primary rounded-2xl text-lg font-bold">Volver al Catálogo</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
