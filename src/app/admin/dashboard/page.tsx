
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar, TrendingUp, MoreVertical, ArrowRight, ShieldAlert, UserPlus, Download, IdCard, Mail, Phone, MapPin, User, Eye, Clock, CheckCircle2, Trash2, FileSearch, BookOpen, Image as ImageIcon, ZoomIn, X, Loader2, Database, UserCheck, Paperclip
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { isUserAdmin } from "@/lib/auth-constants";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const OFFICIAL_DOC_IMAGE = "https://i.postimg.cc/MHpM84JS/Opera-Instantanea-2025-05-29-155822-es-scribd-com.png";

const CAREERS_TO_SEED = [
  {
    id: 'informatica',
    name: 'Informática',
    description: 'Formación en desarrollo de software, redes y sistemas de información.',
    longDescription: 'El egresado en Informática de la UPTJAA posee una sólida formación técnica y ética para el diseño, implementación y gestión de soluciones tecnológicas avanzadas. Aprenderás programación, bases de datos, redes de computadoras y seguridad informática para enfrentar los retos del mundo digital actual.',
    enrollmentDates: 'Del 15 al 30 de Septiembre, 2024',
    imageKey: 'informatica'
  },
  {
    id: 'contaduria',
    name: 'Contaduría',
    description: 'Gestión financiera, contable y auditoría para organizaciones.',
    longDescription: 'Nuestra carrera de Contaduría Pública prepara profesionales capaces de manejar la información financiera de manera transparente y eficiente. Estudiarás contabilidad de costos, auditoría, impuestos y gestión administrativa bajo los estándares internacionales.',
    enrollmentDates: 'Del 18 al 25 de Septiembre, 2024',
    imageKey: 'contaduria'
  },
  {
    id: 'turismo',
    name: 'Turismo',
    description: 'Desarrollo sustentable de la actividad turística y hotelera.',
    longDescription: 'El Programa Nacional de Formación en Turismo busca potenciar el desarrollo económico y cultural del país. Te formarás en gestión hotelera, planificación de rutas turísticas, gastronomía y atención al cliente con un enfoque en la preservación del patrimonio.',
    enrollmentDates: 'Del 20 al 28 de Septiembre, 2024',
    imageKey: 'turismo'
  },
  {
    id: 'administracion',
    name: 'Administración',
    description: 'Liderazgo y gestión estratégica de recursos organizacionales.',
    longDescription: 'La carrera de Administración forma líderes con visión global. Desarrollarás habilidades en planeación estratégica, marketing, recursos humanos y finanzas corporativas, preparándote para dirigir con éxito cualquier tipo de organización.',
    enrollmentDates: 'Del 16 al 22 de Septiembre, 2024',
    imageKey: 'administracion'
  },
  {
    id: 'educacion-inicial',
    name: 'Educación Inicial',
    description: 'Formación de docentes para la educación y cuidado de la primera infancia.',
    longDescription: 'El PNF en Educación Inicial forma profesionales comprometidos con el desarrollo integral de los niños y niñas de 0 a 6 años. Aprenderás estrategias pedagógicas innovadoras, psicología infantil y gestión de centros educativos iniciales para forjar las bases del futuro.',
    enrollmentDates: 'Del 10 al 20 de Septiembre, 2024',
    imageKey: 'educacion-inicial'
  }
];

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  
  const registrationsQuery = useMemoFirebase(() => query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")), [db]);
  const { data: registrations, isLoading: loading } = useCollection(registrationsQuery);
  
  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomedDoc, setZoomedDoc] = useState<{url: string, title: string} | null>(null);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);

  useEffect(() => {
    const cedula = localStorage.getItem("userCedula");
    if (!isUserAdmin(cedula)) {
      setIsAuthorized(false);
      setTimeout(() => router.push("/dashboard"), 3000);
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      for (const career of CAREERS_TO_SEED) {
        const careerRef = doc(db, "careers", career.id);
        setDocumentNonBlocking(careerRef, { ...career, updatedAt: new Date().toISOString() }, { merge: true });
      }
      toast({
        title: "Base de Datos Sincronizada",
        description: "Las carreras originales han sido restauradas en Firestore.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error al sincronizar",
        description: "No se pudieron cargar los datos iniciales.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleUpdateStatus = (id: string, newStatus: string) => {
    const registrationRef = doc(db, "preRegistrations", id);
    updateDocumentNonBlocking(registrationRef, { status: newStatus });
    toast({ title: "Estado Actualizado", description: `La solicitud ha sido marcada como ${newStatus}.` });
  };

  const handleDeleteRegistration = (id: string) => {
    deleteDocumentNonBlocking(doc(db, "preRegistrations", id));
    toast({ variant: "destructive", title: "Registro Eliminado", description: "La solicitud ha sido removida de la lista." });
    setIsExpedienteOpen(false);
  };

  const handleViewExpediente = (registration: any) => {
    setSelectedRegistration(registration);
    setIsExpedienteOpen(true);
  };

  const handleZoom = (url: string, title: string) => {
    setZoomedDoc({ url, title });
    setIsZoomOpen(true);
  };

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <ShieldAlert className="h-20 w-20 text-destructive mb-6" />
        <h1 className="text-3xl font-bold text-primary mb-2">Acceso Denegado</h1>
        <p className="text-muted-foreground mb-6">No tienes permisos para acceder al panel de admisiones.</p>
        <p className="text-sm text-muted-foreground animate-pulse">Redirigiendo al catálogo...</p>
      </div>
    );
  }

  if (isAuthorized === null || loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary tracking-tight">Panel de Admisiones</h1>
            <p className="text-muted-foreground">Control de nuevos ingresos - Gestión Firestore en Tiempo Real</p>
          </div>
          <Button 
            onClick={handleSeedDatabase} 
            disabled={isSeeding}
            className="bg-accent hover:bg-accent/90 text-primary font-black gap-2 h-12 rounded-xl"
          >
            {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Restaurar Carreras
          </Button>
        </header>

        <Card className="border-none shadow-xl overflow-hidden rounded-[2rem]">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20">
            <div>
              <CardTitle className="text-xl font-black text-primary uppercase">Últimas Solicitudes</CardTitle>
              <CardDescription>Sincronizado con la colección preRegistrations ({(registrations || []).length} registros)</CardDescription>
            </div>
          </CardHeader>
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow>
                <TableHead className="font-bold">Nombre del Estudiante</TableHead>
                <TableHead className="font-bold">Carrera Solicitada</TableHead>
                <TableHead className="font-bold">Fecha Envío</TableHead>
                <TableHead className="font-bold">Estatus</TableHead>
                <TableHead className="text-right font-bold">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(registrations || []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">
                    No se han recibido preinscripciones aún.
                  </TableCell>
                </TableRow>
              ) : (
                registrations?.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/5 transition-colors">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-primary">{item.applicationFirstName} {item.applicationLastName}</span>
                        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                          <IdCard className="h-3 w-3" /> CI: {item.applicationCedulaNumber}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{item.careerName}</TableCell>
                    <TableCell className="text-xs">
                      {item.submissionDateTime ? format(new Date(item.submissionDateTime), 'dd/MM/yyyy HH:mm') : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge className="font-bold" variant={item.status === "Aprobado" ? "default" : item.status === "Pendiente" ? "secondary" : "destructive"}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10 rounded-full"><MoreVertical className="h-5 w-5" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl">
                          <DropdownMenuItem onClick={() => handleViewExpediente(item)} className="h-10"><Eye className="mr-2 h-4 w-4" />Ver expediente</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Pendiente")} className="h-10"><Clock className="mr-2 h-4 w-4 text-amber-500" />Marcar Pendiente</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Aprobado")} className="h-10"><CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />Marcar Aprobado</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Rechazado")} className="h-10"><X className="mr-2 h-4 w-4 text-red-500" />Marcar Rechazado</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive h-10" onClick={() => handleDeleteRegistration(item.id)}><Trash2 className="mr-2 h-4 w-4" />Eliminar registro</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
          <DialogContent className="max-w-[800px] max-h-[90vh] p-0 overflow-hidden flex flex-col rounded-[2rem] border-none shadow-2xl">
            <DialogHeader className="p-8 bg-primary text-white">
               <div className="flex items-center gap-2 text-accent mb-2">
                <FileSearch className="h-8 w-8" />
                <span className="font-black uppercase tracking-widest text-sm">Expediente de Admisión</span>
              </div>
              <DialogTitle className="text-4xl font-black tracking-tight">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription className="text-white/80 font-medium text-lg">Solicitud ID: #{selectedRegistration?.id}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="flex-1 p-8">
              {selectedRegistration && (
              <div className="grid gap-10">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-1 p-4 bg-muted/30 rounded-2xl border">
                    <Label className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">Identificación</Label>
                    <div className="flex items-center gap-2 font-black text-primary">
                      <IdCard className="h-5 w-5 text-accent" />
                      {selectedRegistration?.applicationCedulaNumber}
                    </div>
                  </div>
                  <div className="space-y-1 p-4 bg-muted/30 rounded-2xl border">
                    <Label className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">Género</Label>
                    <div className="flex items-center gap-2 font-black text-primary">
                      <UserCheck className="h-5 w-5 text-accent" />
                      {selectedRegistration?.applicationGender}
                    </div>
                  </div>
                   <div className="space-y-1 p-4 bg-muted/30 rounded-2xl border">
                    <Label className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">Estado Solicitud</Label>
                    <div className="flex items-center gap-2 font-black text-primary">
                      <Badge className="font-black uppercase">{selectedRegistration?.status}</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 p-6 bg-accent/5 rounded-[2rem] border border-accent/20">
                  <Label className="text-accent text-[10px] uppercase font-bold tracking-widest">Carrera PNF Solicitada</Label>
                  <div className="flex items-center gap-3 font-black text-3xl text-primary">
                    <BookOpen className="h-8 w-8 text-accent" />
                    {selectedRegistration?.careerName}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                    <h4 className="font-black text-primary uppercase text-sm border-b pb-2 flex items-center gap-2">
                      <User className="h-4 w-4 text-accent" /> Información de Contacto
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-sm font-medium">
                        <Phone className="h-4 w-4 text-accent" /> {selectedRegistration?.applicationPhoneNumber}
                      </div>
                      <div className="flex items-center gap-3 text-sm font-medium">
                        <Calendar className="h-4 w-4 text-accent" /> {selectedRegistration?.applicationBirthDate ? format(new Date(selectedRegistration.applicationBirthDate), 'dd/MM/yyyy') : 'N/A'}
                      </div>
                      <div className="flex items-start gap-3 text-sm font-medium italic bg-muted/20 p-4 rounded-xl">
                        <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" /> 
                        {selectedRegistration?.applicationAddress}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-black text-primary uppercase text-sm border-b pb-2 flex items-center gap-2">
                      <Paperclip className="h-4 w-4 text-accent" /> Documentos Adjuntos
                    </h4>
                    <div className="grid grid-cols-1 gap-4">
                      {/* Mostrar imágenes de OPSU, Convenio o Equivalencia si existen */}
                      {[
                        { key: 'opsuCertificateUrl', label: 'Certificado OPSU' },
                        { key: 'convenioCertificateUrl', label: 'Certificado Convenio' },
                        { key: 'equivalenciaCertificateUrl', label: 'Certificado Equivalencia' }
                      ].map(doc => selectedRegistration[doc.key] && (
                        <div key={doc.key} className="space-y-2">
                          <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">{doc.label}</span>
                          <div 
                            className="relative aspect-video rounded-xl border-2 overflow-hidden bg-muted group cursor-zoom-in"
                            onClick={() => handleZoom(selectedRegistration[doc.key], doc.label)}
                          >
                            <Image 
                              src={selectedRegistration[doc.key]} 
                              alt={doc.label} 
                              fill 
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <ZoomIn className="text-white h-8 w-8" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t italic text-xs text-muted-foreground flex justify-between">
                  <span>Registro realizado el {selectedRegistration.submissionDateTime ? format(new Date(selectedRegistration.submissionDateTime), 'PPP', { locale: es }) : 'N/A'}</span>
                  <span>Firestore Document ID: {selectedRegistration.id}</span>
                </div>
              </div>
              )}
            </ScrollArea>
            <DialogFooter className="p-8 border-t bg-muted/20 flex flex-col sm:flex-row gap-4 sm:justify-between items-center">
              <div className="flex gap-2">
                <Button className="bg-green-600 hover:bg-green-700 font-bold h-12 px-6 rounded-xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>
                  <CheckCircle2 className="mr-2 h-5 w-5" /> Aprobar Solicitud
                </Button>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 font-bold h-12 px-6 rounded-xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>
                  <X className="mr-2 h-5 w-5" /> Rechazar
                </Button>
              </div>
              <Button variant="secondary" className="font-bold h-12 rounded-xl" onClick={() => setIsExpedienteOpen(false)}>Cerrar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
          <DialogContent className="w-screen h-screen p-0 border-none bg-black/95 shadow-none overflow-hidden flex items-center justify-center">
            <DialogTitle className="sr-only">Visualización ampliada de {zoomedDoc?.title}</DialogTitle>
            <div className="relative w-full h-full flex items-center justify-center">
              {zoomedDoc && <div className="relative w-full h-full p-10"><Image src={zoomedDoc.url} alt={zoomedDoc.title} fill sizes="100vw" className="object-contain" priority/></div>}
              <Button variant="ghost" size="icon" className="absolute top-6 right-6 text-white hover:bg-white/20 z-50 h-16 w-16 rounded-full" onClick={() => setIsZoomOpen(false)}><X className="h-12 w-12" /></Button>
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xl text-white px-10 py-5 rounded-3xl font-black text-2xl border border-white/20 uppercase tracking-widest">{zoomedDoc?.title}</div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
