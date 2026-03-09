
"use client";

import * as React from "react";
import { useState, useMemo } from "react";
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
  ArrowRight,
  Calendar as CalendarIcon, 
  FileCheck, 
  ShieldCheck, 
  AlertCircle,
  CheckCircle2,
  Upload,
  Info,
  MapPin,
  UserCircle,
  File as FileIcon,
  Loader2,
  Home,
  Sparkles,
  Zap,
  Target
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking, useUser } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { Separator } from "@/components/ui/separator";

const OFFICIAL_DOC_IMAGE = "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png";

type PageProps = {
  params: Promise<{ id: string }>
}

export default function CareerDetailPage({ params }: PageProps) {
  const { id } = React.use(params);
  
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  
  const careerRef = useMemoFirebase(() => (db && id) ? doc(db, "careers", id) : null, [db, id]);
  const { data: career, isLoading: pageLoading } = useDoc(careerRef);

  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile } = useDoc(studentDocRef);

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

  // Desglosar datos del perfil para pre-llenado
  const prefilledData = useMemo(() => {
    if (!studentProfile) return null;
    
    const cedulaParts = studentProfile.cedulaNumber?.split('-') || [];
    const nationality = cedulaParts[0] || "V";
    const cedula = cedulaParts[1] || "";
    
    const phonePrefix = studentProfile.phoneNumber?.substring(0, 4) || "0412";
    const phone = studentProfile.phoneNumber?.substring(4) || "";

    return {
      firstName: studentProfile.firstName || "",
      lastName: studentProfile.lastName || "",
      nationality,
      cedula,
      phonePrefix,
      phone
    };
  }, [studentProfile]);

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

  if (pageLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>;
  if (!career) return <div className="min-h-screen flex items-center justify-center"><Alert variant="destructive" className="max-w-md"><AlertTitle>Error</AlertTitle><AlertDescription>Carrera no encontrada.</AlertDescription></Alert></div>;

  const careerImg = PlaceHolderImages.find(img => img.id === career.imageKey) || PlaceHolderImages.find(img => img.id === "informatica");

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12 max-w-6xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest hover:text-accent mb-8 transition-all group">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Volver al catálogo
        </Link>

        <div className="space-y-12">
          <div className="relative h-[450px] md:h-[550px] rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-white animate-in fade-in zoom-in duration-1000 group">
            <Image
              src={careerImg?.imageUrl || "https://picsum.photos/seed/career-detail/1200/800"}
              alt={career.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-[10s]"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex items-end p-12 md:p-20">
              <div className="space-y-6 max-w-3xl">
                <div className="inline-flex items-center gap-2 bg-accent text-white text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2 rounded-full shadow-2xl border border-white/20 animate-in slide-in-from-left duration-700 delay-300">
                  <Sparkles className="h-3 w-3" />
                  Programa Nacional de Formación
                </div>
                <h1 className="text-5xl md:text-8xl font-black text-white uppercase tracking-tighter leading-[0.9] animate-in slide-in-from-bottom duration-1000 delay-500">
                  {career.name}
                </h1>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-12">
              <section className="bg-white p-12 rounded-[3.5rem] shadow-xl border-2 border-primary/5 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-primary/5 rounded-[1.5rem] text-primary">
                    <FileCheck className="h-10 w-10 text-accent" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-black text-primary uppercase tracking-tighter">Perfil Profesional</h2>
                    <p className="text-muted-foreground font-bold text-sm uppercase tracking-widest">¿Qué serás al graduarte?</p>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed text-xl font-medium border-l-8 border-accent pl-8 py-2 bg-slate-50/50 rounded-r-[2rem]">
                  {career.longDescription || career.description}
                </p>
              </section>

              <section className="bg-[#284D99] p-12 rounded-[3.5rem] text-white space-y-10 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12 pointer-events-none">
                  <CalendarIcon className="h-64 w-64" />
                </div>
                
                <div className="relative z-10 space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <h2 className="text-3xl md:text-5xl font-black flex items-center gap-4 uppercase tracking-tighter">
                        <CalendarIcon className="h-12 w-12 text-[#4DCEE5]" />
                        Jornada Presencial
                      </h2>
                      <p className="text-white/70 text-lg font-bold">Formalización de inscripción en sede principal.</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-xl p-6 rounded-[2rem] border border-white/20 flex items-center gap-4 shadow-inner">
                      <MapPin className="h-6 w-6 text-[#4DCEE5]" />
                      <span className="font-black text-[10px] uppercase tracking-widest">San José de Guanipa</span>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-white/20 to-transparent backdrop-blur-md p-10 rounded-[3rem] border border-white/30 flex flex-col md:flex-row items-center gap-8 shadow-2xl hover:scale-[1.01] transition-transform">
                    <div className="p-6 bg-[#4DCEE5] rounded-[2rem] shadow-xl">
                      <Info className="h-12 w-12 text-[#284D99]" />
                    </div>
                    <div className="text-center md:text-left space-y-1">
                      <span className="text-[#4DCEE5] font-black text-xs uppercase tracking-[0.4em]">Periodo Institucional</span>
                      <p className="text-3xl md:text-5xl font-black tracking-tighter text-white leading-none">
                        {formattedEnrollmentDates}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-black/20 p-4 rounded-2xl w-fit">
                    <ShieldCheck className="h-5 w-5 text-[#4DCEE5]" /> 
                    <p className="text-[10px] md:text-xs font-black text-white/90 uppercase tracking-widest">
                      Requisito obligatorio: Completar el expediente digital a continuación.
                    </p>
                  </div>
                </div>
              </section>

              <div id="preinscripcion-section" className="scroll-mt-24">
                {!isSubmitted ? (
                  <Card className="shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-none overflow-hidden rounded-[4rem] bg-white animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-400">
                    <CardHeader className="bg-primary text-white p-12 relative">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Zap className="h-32 w-32" />
                      </div>
                      <div className="relative z-10 flex items-center gap-6">
                        <div className="p-5 bg-white/10 rounded-[2rem] border border-white/20 shadow-2xl">
                          <FileIcon className="h-12 w-12 text-accent" />
                        </div>
                        <div>
                          <CardTitle className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none">Expediente Digital</CardTitle>
                          <CardDescription className="text-white/60 text-lg font-bold mt-2 uppercase tracking-widest">Registro de Preinscripción UPTJAA</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="p-12 space-y-12">
                      <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-12">
                        <div className="space-y-8">
                           <div className="flex items-center gap-4 border-b-4 border-primary/5 pb-6">
                             <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center font-black text-white text-lg">1</div>
                             <h3 className="font-black text-primary text-xl uppercase tracking-tighter">Identificación del Estudiante</h3>
                           </div>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3 group">
                              <Label htmlFor="firstname" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2 group-focus-within:text-accent transition-colors">Nombre(s) Completos</Label>
                              <div className="relative">
                                <Input name="firstname" id="firstname" required className="h-16 rounded-[1.5rem] border-2 bg-slate-50/50 font-bold text-lg focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all px-6" placeholder="Juan Antonio" defaultValue={prefilledData?.firstName} />
                                <UserCircle className="absolute right-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" />
                              </div>
                            </div>
                            <div className="space-y-3 group">
                              <Label htmlFor="lastname" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2 group-focus-within:text-accent transition-colors">Apellido(s) Completos</Label>
                              <div className="relative">
                                <Input name="lastname" id="lastname" required className="h-16 rounded-[1.5rem] border-2 bg-slate-50/50 font-bold text-lg focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all px-6" placeholder="Pérez Rodríguez" defaultValue={prefilledData?.lastName} />
                                <UserCircle className="absolute right-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                              <Label htmlFor="cedula" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2">Cédula de Identidad</Label>
                              <div className="flex gap-4">
                                <Select name="nationality" defaultValue={prefilledData?.nationality || "V"}>
                                  <SelectTrigger className="w-[110px] h-16 rounded-[1.5rem] border-2 bg-slate-50 font-black text-xl shadow-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-2xl">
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
                                    className="h-16 rounded-[1.5rem] border-2 bg-slate-50 font-black text-2xl px-6 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all" 
                                    maxLength={10} 
                                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                                    onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10); }}
                                    defaultValue={prefilledData?.cedula}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <Label htmlFor="gender" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2">Género</Label>
                              <Select name="gender" required>
                                <SelectTrigger className="h-16 rounded-[1.5rem] border-2 bg-slate-50 font-bold text-lg px-6 shadow-sm">
                                  <SelectValue placeholder="Seleccionar género" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl">
                                  <SelectItem value="Masculino">Masculino</SelectItem>
                                  <SelectItem value="Femenino">Femenino</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                              <Label className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2">Fecha de Nacimiento</Label>
                              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className={cn("w-full h-16 rounded-[1.5rem] border-2 bg-slate-50 justify-start text-left font-bold text-lg px-6 group hover:bg-slate-100 transition-all", !date && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-3 h-6 w-6 text-accent transition-transform group-hover:scale-110" />
                                    {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 flex flex-col rounded-[2.5rem] border-none shadow-[0_30px_60px_rgba(0,0,0,0.2)]" align="start">
                                  <Calendar 
                                    mode="single" 
                                    selected={date} 
                                    onSelect={setDate} 
                                    initialFocus 
                                    locale={es} 
                                    captionLayout="dropdown" 
                                    startMonth={new Date(1950, 0)} 
                                    endMonth={new Date(minAllowedYear, 11)}
                                    className="rounded-[2.5rem]"
                                  />
                                  <div className="p-6 border-t flex justify-end bg-slate-50/50">
                                    <Button type="button" size="lg" className="bg-primary text-white font-black uppercase tracking-widest rounded-xl px-10 shadow-lg hover:scale-105 transition-all" onClick={() => setIsCalendarOpen(false)}>CONFIRMAR</Button>
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>

                            <div className="space-y-3">
                              <Label htmlFor="phone" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2">Teléfono Móvil</Label>
                              <div className="flex gap-4">
                                <Select name="phonePrefix" defaultValue={prefilledData?.phonePrefix || "0412"}>
                                  <SelectTrigger className="w-[120px] h-16 rounded-[1.5rem] border-2 bg-slate-50 font-black text-lg shadow-sm">
                                    <SelectValue placeholder="0412" />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-2xl">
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
                                    className="h-16 rounded-[1.5rem] border-2 bg-slate-50 font-black text-2xl px-6 focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all" 
                                    maxLength={9} 
                                    inputMode="tel"
                                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                                    onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}
                                    defaultValue={prefilledData?.phone}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3 group">
                            <Label htmlFor="address" className="font-black uppercase text-[10px] tracking-[0.2em] text-muted-foreground ml-2 group-focus-within:text-accent transition-colors">Dirección de Domicilio</Label>
                            <div className="relative">
                              <Textarea name="address" id="address" required placeholder="Ej: Av. Principal, Sector Los Potocos, Casa #15..." className="min-h-[140px] rounded-[2rem] border-2 bg-slate-50 font-medium text-xl p-8 focus:ring-4 focus:ring-accent/10 transition-all resize-none shadow-sm" />
                              <Home className="absolute right-8 top-8 h-6 w-6 text-slate-300" />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8 pt-6">
                           <div className="flex items-center gap-4 border-b-4 border-primary/5 pb-6">
                             <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center font-black text-white text-lg">2</div>
                             <h3 className="font-black text-primary text-xl uppercase tracking-tighter">Digitalización de Expediente</h3>
                           </div>
                           
                           <div className="bg-slate-50/80 p-10 rounded-[3rem] border-4 border-dashed border-primary/10 space-y-10 group hover:bg-slate-50 hover:border-accent/20 transition-all">
                              <div className="space-y-4">
                                <Label className="font-black text-primary uppercase text-[10px] tracking-[0.3em] ml-2 block">Documento Base (Requerido)</Label>
                                <Label 
                                  htmlFor="notas-upload" 
                                  className="flex flex-col items-center justify-center w-full h-40 border-4 border-dashed border-blue-200 rounded-[2.5rem] bg-white hover:bg-blue-50 transition-all cursor-pointer group shadow-xl hover:scale-[1.01]"
                                >
                                  <div className="flex flex-col items-center justify-center text-center px-10">
                                    {docs.notas ? (
                                      <div className="flex items-center gap-4 text-green-600 animate-in zoom-in duration-500">
                                        <div className="p-3 bg-green-100 rounded-full"><CheckCircle2 className="w-10 h-10" /></div>
                                        <div className="text-left">
                                          <p className="font-black text-lg uppercase tracking-tighter leading-none">Notas Certificadas</p>
                                          <p className="text-[10px] font-bold text-green-600/60 uppercase mt-1">Archivo Cargado con Éxito</p>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="p-4 bg-blue-50 rounded-2xl mb-4 group-hover:scale-110 transition-transform group-hover:bg-accent/10">
                                          <Upload className="w-10 h-10 text-blue-500" />
                                        </div>
                                        <p className="text-blue-600 font-black text-xs uppercase tracking-[0.2em]">Cargar imagen de Notas Certificadas</p>
                                      </>
                                    )}
                                  </div>
                                  <Input id="notas-upload" type="file" accept="image/*" onChange={() => handleFileChange('notas')} className="hidden" />
                                </Label>
                              </div>

                              <Separator className="bg-primary/5 h-1 rounded-full" />

                              <div className="space-y-6">
                                <div className="space-y-1 ml-2">
                                  <Label className="font-black text-primary uppercase text-[10px] tracking-[0.3em] block">Modalidad de Ingreso</Label>
                                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Selecciona y adjunta tu comprobante de asignación</p>
                                </div>
                                <Accordion type="single" collapsible className="w-full space-y-4">
                                  {[
                                    { key: 'opsu', title: 'Asignado por OPSU', desc: 'Planilla del Sistema Nacional de Ingreso (SNI).', icon: <Target className="h-5 w-5" /> },
                                    { key: 'convenio', title: 'Asignado por Convenio', desc: 'Ingreso por programas especiales o gremiales.', icon: <Zap className="h-5 w-5" /> },
                                    { key: 'equivalencia', title: 'Asignado por Equivalencia', desc: 'Validación de estudios previos o título TSU.', icon: <Sparkles className="h-5 w-5" /> }
                                  ].map((docType) => (
                                    <AccordionItem key={docType.key} value={docType.key} className="border-none bg-white rounded-[2rem] px-8 shadow-md hover:shadow-xl transition-all overflow-hidden">
                                      <AccordionTrigger className="hover:no-underline py-6">
                                        <div className="flex items-center gap-4">
                                          <div className={cn("p-2 rounded-xl text-primary", docs[docType.key as keyof typeof docs] ? "bg-green-100 text-green-600" : "bg-slate-100")}>
                                            {docType.icon}
                                          </div>
                                          <span className="text-lg font-black uppercase text-primary tracking-tighter">{docType.title}</span>
                                          {docs[docType.key as keyof typeof docs] && <CheckCircle2 className="h-6 w-6 text-green-500 animate-in zoom-in" />}
                                        </div>
                                      </AccordionTrigger>
                                      <AccordionContent>
                                        <div className="pb-8 space-y-6">
                                          <p className="text-sm text-slate-500 font-bold italic leading-relaxed bg-slate-50 p-4 rounded-xl border-l-4 border-slate-200">{docType.desc}</p>
                                          <Label 
                                            htmlFor={`${docType.key}-upload`} 
                                            className="flex flex-col items-center justify-center w-full h-28 border-4 border-dashed border-blue-100 rounded-2xl bg-blue-50/20 hover:bg-blue-50 transition-all cursor-pointer group shadow-inner"
                                          >
                                            <div className="flex items-center gap-4">
                                              <Upload className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
                                              <p className="text-blue-500 font-black text-[10px] uppercase tracking-widest">Adjuntar documento (.jpg, .png)</p>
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
                    
                    <CardFooter className="p-12 bg-slate-50/80 border-t flex flex-col gap-6">
                      <Button form="enrollment-form" type="submit" className="w-full h-24 bg-accent hover:bg-accent/90 text-white font-black text-2xl md:text-3xl rounded-[2.5rem] shadow-[0_20px_40px_rgba(0,0,0,0.15)] transition-all hover:scale-[1.02] active:scale-95 border-b-[10px] border-accent-foreground/20 group" disabled={loading}>
                        {loading ? <Loader2 className="mr-4 h-10 w-10 animate-spin" /> : (
                          <div className="flex items-center gap-4">
                            ENVIAR PREINSCRIPCIÓN DIGITAL
                            <ArrowRight className="h-8 w-8 transition-transform group-hover:translate-x-2" />
                          </div>
                        )}
                      </Button>
                      <div className="flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        <ShieldCheck className="h-4 w-4" />
                        Procesado bajo estrictos estándares de seguridad institucional
                      </div>
                    </CardFooter>
                  </Card>
                ) : (
                  <div className="space-y-8 animate-in fade-in zoom-in duration-1000">
                    <Alert className="bg-green-50 border-green-200 border-[6px] rounded-[4rem] p-16 text-center flex flex-col items-center shadow-2xl">
                      <div className="p-8 bg-green-100 rounded-full mb-10 shadow-inner">
                        <CheckCircle2 className="h-24 w-24 text-green-600" />
                      </div>
                      <AlertTitle className="text-5xl md:text-6xl font-black text-green-800 uppercase tracking-tighter mb-6 leading-none">¡Expediente Recibido!</AlertTitle>
                      <AlertDescription className="text-green-700 text-2xl font-bold leading-tight max-w-2xl bg-white/50 p-8 rounded-[2rem] border border-green-100">
                        Tu solicitud para el PNF en <span className="text-green-900 underline decoration-4">{career.name}</span> ha sido registrada con éxito en la plataforma de admisión de la UPTJAA.
                        <br/><br/>
                        <div className="flex items-center justify-center gap-3 text-sm font-black uppercase text-green-600/80 tracking-widest pt-4">
                          <Zap className="h-5 w-5" /> Revisa el estatus en tu panel de control personal.
                        </div>
                      </AlertDescription>
                    </Alert>
                    <Link href="/dashboard" className="block group">
                      <Button className="w-full h-24 bg-primary text-white font-black text-2xl rounded-[2.5rem] shadow-2xl group-hover:scale-101 transition-all border-b-[10px] border-primary-foreground/10">VOLVER AL CATÁLOGO DE CARRERAS</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <div className="sticky top-24 space-y-8">
                <div className="p-10 bg-white rounded-[3.5rem] shadow-xl border-2 border-primary/5 space-y-8 group hover:-translate-y-2 transition-transform duration-500 animate-in fade-in slide-in-from-right-8 duration-1000">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent/10 rounded-2xl text-accent">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                    <h4 className="text-2xl font-black text-primary uppercase tracking-tighter">Garantía UPTJAA</h4>
                  </div>
                  <ul className="space-y-6">
                    {[
                      { t: "Validez Nacional", d: "Título reconocido por el MPPEU para ejercicio legal.", icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> },
                      { t: "Excelencia", d: "Docencia de alto nivel con enfoque tecnológico.", icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> },
                      { t: "Tecnología", d: "Laboratorios equipados para formación práctica.", icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> }
                    ].map((item, i) => (
                      <li key={i} className="flex gap-4 group/item">
                        <div className="mt-1 transition-transform group-hover/item:scale-125">{item.icon}</div>
                        <div>
                          <p className="font-black text-sm text-primary uppercase tracking-tight leading-none mb-1">{item.t}</p>
                          <p className="text-xs text-muted-foreground font-bold leading-relaxed">{item.d}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-10 bg-slate-900 rounded-[3.5rem] shadow-2xl text-white space-y-8 overflow-hidden relative group hover:scale-[1.02] transition-all duration-500 animate-in fade-in slide-in-from-right-8 duration-1000 delay-200">
                  <div className="absolute -right-16 -bottom-16 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                    <MapPin className="h-64 w-64 text-accent" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="p-4 bg-accent rounded-3xl w-fit shadow-2xl">
                      <AlertCircle className="h-10 w-10 text-white" />
                    </div>
                    <div>
                      <h4 className="text-3xl font-black uppercase tracking-tighter text-accent leading-none">¿Necesitas <br/>Asistencia?</h4>
                      <p className="text-white/60 text-base font-bold leading-tight mt-4">Nuestros orientadores están disponibles para ayudarte en el proceso de carga de documentos.</p>
                    </div>
                    <Button variant="outline" className="w-full h-16 bg-white/10 border-white/20 text-white font-black uppercase text-xs tracking-widest rounded-[1.5rem] hover:bg-white hover:text-primary transition-all border-b-4 border-black/20">
                      Asesoría en Línea
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
