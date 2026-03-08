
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
      
      <main className="container mx-auto px-4 pt-24 pb-12 max-w-5xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <div className="space-y-12">
          {/* Header Section */}
          <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
            <Image
              src={careerImg?.imageUrl || "https://picsum.photos/seed/career-detail/1200/800"}
              alt={career.name}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex items-end p-10">
              <div className="space-y-2">
                <span className="bg-accent text-white text-[10px] font-black uppercase tracking-[0.3em] px-4 py-1.5 rounded-full shadow-lg">Programa Nacional de Formación</span>
                <h1 className="text-5xl md:text-6xl font-black text-white uppercase tracking-tighter leading-none">{career.name}</h1>
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              <section className="bg-card p-10 rounded-[2.5rem] shadow-xl space-y-6 border border-primary/5">
                <h2 className="text-3xl font-black text-primary flex items-center gap-3 uppercase tracking-tighter">
                  <FileCheck className="h-8 w-8 text-accent" />
                  Perfil del Egresado
                </h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-lg font-medium">
                  {career.longDescription || career.description}
                </p>
              </section>

              <section className="bg-blue-600 p-10 rounded-[2.5rem] text-white space-y-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                  <CalendarIcon className="h-40 w-40" />
                </div>
                <div className="relative z-10">
                  <h2 className="text-3xl font-black flex items-center gap-4 uppercase tracking-tighter">
                    <CalendarIcon className="h-10 w-10 text-[#4DCEE5]" />
                    Inscripciones Presenciales
                  </h2>
                  <p className="text-white/80 text-xl font-bold mt-4 leading-tight">
                    Formaliza tu ingreso en nuestra sede principal (San José de Guanipa) durante las siguientes jornadas:
                  </p>
                  
                  <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2rem] border border-white/20 flex items-center gap-6 mt-8">
                    <div className="p-4 bg-white/20 rounded-2xl">
                      <Info className="h-8 w-8 text-[#4DCEE5]" />
                    </div>
                    <span className="text-3xl md:text-4xl font-black tracking-tighter text-white">
                      {formattedEnrollmentDates}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-[#4DCEE5] italic flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> Requisito obligatorio: Completar el formulario digital a continuación.
                  </p>
                </div>
              </section>

              {/* Form Section - Moved here below dates */}
              <div id="preinscripcion-section" className="scroll-mt-24">
                {!isSubmitted ? (
                  <Card className="shadow-2xl border-none overflow-hidden rounded-[3rem] bg-white">
                    <CardHeader className="bg-primary text-white p-10">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-white/10 rounded-2xl border border-white/20">
                          <FileIcon className="h-8 w-8 text-accent" />
                        </div>
                        <div>
                          <CardTitle className="text-3xl font-black uppercase tracking-tight">Expediente Digital</CardTitle>
                          <CardDescription className="text-white/70 text-lg font-bold">Registro de Preinscripción UPTJAA</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-10 space-y-10">
                      <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-10">
                        <div className="space-y-6">
                           <h3 className="font-black text-primary text-xs uppercase tracking-[0.3em] border-b-2 border-primary/5 pb-4 flex items-center gap-3">
                             <UserCircle className="h-5 w-5 text-accent" />
                             1. Información del Estudiante
                           </h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Label htmlFor="firstname" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Nombre(s)</Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="h-3 w-3 text-accent cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent><p className="font-bold">Coloca tus nombres tal como aparecen en la cédula.</p></TooltipContent>
                                </Tooltip>
                              </div>
                              <Input name="firstname" id="firstname" required className="h-14 rounded-2xl border-2 font-bold text-lg focus:ring-accent" placeholder="Ej: Juan Antonio" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Label htmlFor="lastname" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Apellido(s)</Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="h-3 w-3 text-accent cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent><p className="font-bold">Coloca tus apellidos tal como aparecen en la cédula.</p></TooltipContent>
                                </Tooltip>
                              </div>
                              <Input name="lastname" id="lastname" required className="h-14 rounded-2xl border-2 font-bold text-lg focus:ring-accent" placeholder="Ej: Pérez Rodríguez" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label htmlFor="cedula" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Cédula de Identidad</Label>
                              <div className="flex gap-3">
                                <Select name="nationality" defaultValue="V">
                                  <SelectTrigger className="w-[100px] h-14 rounded-2xl border-2 font-black text-lg">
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
                                    className="pl-12 h-14 rounded-2xl border-2 font-black text-xl" 
                                    maxLength={10} 
                                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                                    onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10); }}
                                  />
                                  <IdCard className="absolute left-4 top-4.5 h-5 w-5 text-muted-foreground" />
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="gender" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Género</Label>
                              <Select name="gender" required>
                                <SelectTrigger className="h-14 rounded-2xl border-2 font-bold text-lg">
                                  <SelectValue placeholder="Seleccionar género" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Masculino">Masculino</SelectItem>
                                  <SelectItem value="Femenino">Femenino</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Fecha de Nacimiento</Label>
                              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className={cn("w-full h-14 rounded-2xl border-2 justify-start text-left font-bold text-lg", !date && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-3 h-5 w-5 text-accent" />
                                    {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 flex flex-col rounded-[2rem] border-none shadow-2xl" align="start">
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
                                  <div className="p-4 border-t flex justify-end bg-muted/20">
                                    <Button type="button" size="sm" className="bg-primary text-white font-black uppercase tracking-widest rounded-xl" onClick={() => setIsCalendarOpen(false)}>CONFIRMAR</Button>
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="phone" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Teléfono de Contacto</Label>
                              <div className="flex gap-3">
                                <Select name="phonePrefix" defaultValue="0412">
                                  <SelectTrigger className="w-[120px] h-14 rounded-2xl border-2 font-black text-lg">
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
                                    className="h-14 rounded-2xl border-2 font-black text-xl" 
                                    maxLength={9} 
                                    inputMode="tel"
                                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                                    onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="address" className="font-black uppercase text-[10px] tracking-widest text-muted-foreground">Dirección de Residencia Actual</Label>
                            <Textarea name="address" id="address" required placeholder="Ej: Av. Principal, Sector Los Potocos, Casa #15..." className="min-h-[120px] rounded-2xl border-2 font-medium text-lg p-6" />
                          </div>
                        </div>

                        <div className="space-y-8">
                           <h3 className="font-black text-primary text-xs uppercase tracking-[0.3em] border-b-2 border-primary/5 pb-4 flex items-center gap-3">
                             <FileIcon className="h-5 w-5 text-accent" />
                             2. Digitalización de Documentos
                           </h3>
                           
                           <div className="bg-primary/5 p-8 rounded-[2.5rem] border-2 border-dashed border-primary/20 space-y-6">
                              <div className="space-y-2">
                                <Label className="font-black text-primary uppercase text-[10px] tracking-[0.2em]">Notas Certificadas (Obligatorio)</Label>
                                <Label 
                                  htmlFor="notas-upload" 
                                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-blue-300 rounded-[2rem] bg-white hover:bg-blue-50 transition-all cursor-pointer group shadow-inner"
                                >
                                  <div className="flex flex-col items-center justify-center text-center px-6">
                                    {docs.notas ? (
                                      <div className="flex items-center gap-3 text-green-600 animate-in zoom-in">
                                        <CheckCircle2 className="w-8 h-8" />
                                        <p className="font-black text-sm uppercase tracking-tighter">Documento Cargado</p>
                                      </div>
                                    ) : (
                                      <>
                                        <Upload className="w-8 h-8 mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
                                        <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest">Haz clic para adjuntar imagen de tus notas</p>
                                      </>
                                    )}
                                  </div>
                                  <Input id="notas-upload" type="file" accept="image/*" onChange={() => handleFileChange('notas')} className="hidden" />
                                </Label>
                              </div>

                              <Separator className="bg-primary/10" />

                              <div className="space-y-4">
                                <Label className="font-black text-primary uppercase text-[10px] tracking-[0.2em]">Documento de Asignación (Selecciona uno)</Label>
                                <Accordion type="single" collapsible className="w-full space-y-3">
                                  {[
                                    { key: 'opsu', title: 'Asignado por OPSU', desc: 'Planilla o Certificado de Asignación del SNI.' },
                                    { key: 'convenio', title: 'Asignado por Convenio', desc: 'Ingreso por programas especiales o gremiales.' },
                                    { key: 'equivalencia', title: 'Asignado por Equivalencia', desc: 'Validación de estudios previos o título TSU.' }
                                  ].map((docType) => (
                                    <AccordionItem key={docType.key} value={docType.key} className="border-none bg-white rounded-2xl px-6 shadow-sm">
                                      <AccordionTrigger className="hover:no-underline py-5">
                                        <div className="flex items-center gap-3">
                                          <span className="text-sm font-black uppercase text-primary tracking-tighter">{docType.title}</span>
                                          {docs[docType.key as keyof typeof docs] && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                                        </div>
                                      </AccordionTrigger>
                                      <AccordionContent>
                                        <div className="pb-6 space-y-4">
                                          <p className="text-xs text-muted-foreground font-medium italic leading-relaxed">{docType.desc}</p>
                                          <Label 
                                            htmlFor={`${docType.key}-upload`} 
                                            className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/30 hover:bg-blue-50 transition-colors cursor-pointer"
                                          >
                                            <div className="flex items-center gap-3">
                                              <Upload className="w-5 h-5 text-blue-500" />
                                              <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest">Adjuntar documento</p>
                                            </div>
                                            <Input id={`${docType.key}-upload`} type="file" accept="image/*" onChange={() => handleFileChange(docType.key as keyof typeof docs)} className="hidden" />
                                          </Label>
                                        </div>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ))}
                                </Accordion>
                              </div>
                           </div>
                        </div>
                      </form>
                    </CardContent>
                    <CardFooter className="p-10 bg-gray-50 border-t flex flex-col gap-4">
                      <Button form="enrollment-form" type="submit" className="w-full h-20 bg-accent hover:bg-accent/90 text-white font-black text-2xl rounded-[2rem] shadow-2xl transition-all hover:scale-[1.02] border-b-8 border-accent-foreground/20" disabled={loading}>
                        {loading ? <Loader2 className="mr-3 h-8 w-8 animate-spin" /> : "ENVIAR PREINSCRIPCIÓN DIGITAL"}
                      </Button>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Tus datos serán procesados bajo estrictos estándares de seguridad institucional.</p>
                    </CardFooter>
                  </Card>
                ) : (
                  <div className="space-y-8 animate-in fade-in zoom-in duration-700">
                    <Alert className="bg-green-50 border-green-200 border-4 rounded-[3rem] p-12 text-center flex flex-col items-center shadow-2xl">
                      <div className="p-6 bg-green-100 rounded-full mb-8">
                        <CheckCircle2 className="h-20 w-20 text-green-600" />
                      </div>
                      <AlertTitle className="text-4xl font-black text-green-800 uppercase tracking-tighter mb-4">¡Expediente Recibido!</AlertTitle>
                      <AlertDescription className="text-green-700 text-xl font-bold leading-tight max-w-xl">
                        Tu solicitud de preinscripción para el PNF en {career.name} ha sido registrada con éxito en nuestros servidores. 
                        <br/><br/>
                        <span className="text-sm font-black uppercase text-green-600/60 tracking-widest">Próximo paso: Revisa el estatus en tu panel de control.</span>
                      </AlertDescription>
                    </Alert>
                    <Link href="/dashboard" className="block group">
                      <Button className="w-full h-20 bg-primary text-white font-black text-xl rounded-[2rem] shadow-xl group-hover:scale-[1.01] transition-all">VOLVER AL CATÁLOGO DE CARRERAS</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar with complementary info */}
            <div className="lg:col-span-1 space-y-8">
              <div className="p-8 bg-white rounded-[2.5rem] shadow-xl border border-primary/5 space-y-6">
                <h4 className="text-xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-accent" />
                  Garantía UPTJAA
                </h4>
                <ul className="space-y-4">
                  {[
                    { t: "Validez Nacional", d: "Título reconocido por el MPPEU." },
                    { t: "Excelencia", d: "Docentes altamente calificados." },
                    { t: "Tecnología", d: "Laboratorios de vanguardia." }
                  ].map((item, i) => (
                    <li key={i} className="flex gap-3">
                      <div className="mt-1 h-2 w-2 rounded-full bg-accent shrink-0" />
                      <div>
                        <p className="font-black text-sm text-primary uppercase tracking-tighter leading-none">{item.t}</p>
                        <p className="text-xs text-muted-foreground font-medium">{item.d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-8 bg-slate-900 rounded-[2.5rem] shadow-xl text-white space-y-6 overflow-hidden relative">
                <div className="absolute -right-10 -bottom-10 opacity-10">
                  <MapPin className="h-40 w-40" />
                </div>
                <div className="relative z-10">
                  <h4 className="text-xl font-black uppercase tracking-tighter text-accent">¿Necesitas Ayuda?</h4>
                  <p className="text-white/60 text-sm font-bold leading-tight mt-2">Visítanos en nuestra sede principal para asesoría personalizada en el proceso de admisión.</p>
                  <Button variant="outline" className="w-full mt-6 bg-white/5 border-white/20 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-12 hover:bg-white hover:text-primary transition-all">Ver Ubicación</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
