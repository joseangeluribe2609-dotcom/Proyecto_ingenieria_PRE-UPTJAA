
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar, TrendingUp, MoreVertical, ArrowRight, ShieldAlert, UserPlus, Download, IdCard, Mail, Phone, MapPin, User, Eye, Clock, CheckCircle2, Trash2, FileSearch, BookOpen, Image as ImageIcon, ZoomIn, X, Loader2, Database, UserCheck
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
            <h1 className="text-3xl font-bold text-primary">Panel de Admisiones</h1>
            <p className="text-muted-foreground">Control de nuevos ingresos - Periodo 2024-II</p>
          </div>
          <Button 
            onClick={handleSeedDatabase} 
            disabled={isSeeding}
            className="bg-accent hover:bg-accent/90 text-primary font-bold gap-2"
          >
            {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Restaurar Carreras en BD
          </Button>
        </header>

        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Últimas Solicitudes</CardTitle>
              <CardDescription>Lista actualizada en tiempo real ({(registrations || []).length} preinscripciones)</CardDescription>
            </div>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estatus</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(registrations || []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                    No hay solicitudes registradas todavía en la colección preRegistrations.
                  </TableCell>
                </TableRow>
              ) : (
                registrations?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-bold">{item.applicationFirstName} {item.applicationLastName}</div>
                        <div className="text-xs text-muted-foreground">CI: {item.applicationCedulaNumber}</div>
                      </div>
                    </TableCell>
                    <TableCell>{item.careerName || 'No especificada'}</TableCell>
                    <TableCell>{item.submissionDateTime ? format(new Date(item.submissionDateTime), 'dd/MM/yyyy') : 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === "Aprobado" ? "default" : item.status === "Pendiente" ? "secondary" : "destructive"}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewExpediente(item)}><Eye className="mr-2 h-4 w-4" />Ver expediente</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Pendiente")}><Clock className="mr-2 h-4 w-4 text-amber-500" />Marcar Pendiente</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Aprobado")}><CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />Marcar Aprobado</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteRegistration(item.id)}><Trash2 className="mr-2 h-4 w-4" />Eliminar registro</DropdownMenuItem>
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
          <DialogContent className="max-w-[700px] max-h-[90vh] p-0 overflow-hidden flex flex-col">
            <DialogHeader className="p-6 pb-0">
               <div className="flex items-center gap-2 text-accent mb-2">
                <FileSearch className="h-6 w-6" />
                <span className="font-bold uppercase tracking-widest text-xs">Expediente Académico</span>
              </div>
              <DialogTitle className="text-3xl font-bold text-primary">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription>Detalles del registro de preinscripción - ID: #{selectedRegistration?.id}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="flex-1 p-6">
              {selectedRegistration && (
              <div className="grid gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Cédula de Identidad</Label>
                    <div className="flex items-center gap-2 font-medium">
                      <IdCard className="h-4 w-4 text-accent" />
                      {selectedRegistration?.applicationCedulaNumber}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Sexo</Label>
                    <div className="flex items-center gap-2 font-medium">
                      <UserCheck className="h-4 w-4 text-accent" />
                      {selectedRegistration?.applicationGender || "No especificado"}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase font-bold">Carrera Solicitada (PNF)</Label>
                  <div className="flex items-center gap-2 font-bold text-primary">
                    <BookOpen className="h-4 w-4 text-accent" />
                    {selectedRegistration?.careerName}
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Teléfono de Contacto</Label>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-accent" />
                      {selectedRegistration?.applicationPhoneNumber}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Fecha de Nacimiento</Label>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-accent" />
                      {selectedRegistration?.applicationBirthDate ? format(new Date(selectedRegistration.applicationBirthDate), 'dd/MM/yyyy') : 'No especificada'}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase font-bold">Dirección de Habitación</Label>
                  <div className="flex items-start gap-2 text-sm bg-muted/30 p-3 rounded-lg border border-dashed">
                    <MapPin className="h-4 w-4 text-accent mt-0.5" />
                    <p className="flex-1 italic">{selectedRegistration?.applicationAddress || "No proporcionada"}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <Label className="text-primary font-bold flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    Documentos Adjuntos
                  </Label>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <span className="text-xs text-muted-foreground font-medium uppercase">Certificado OPSU</span>
                      <div className="relative aspect-video rounded-lg border overflow-hidden bg-muted group cursor-zoom-in">
                        <Image 
                          src={selectedRegistration?.opsuCertificateUrl || OFFICIAL_DOC_IMAGE} 
                          alt="Certificado OPSU" 
                          fill 
                          sizes="600px"
                          className="object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Button 
                            variant="secondary" 
                            size="sm"
                            className="gap-2"
                            onClick={() => handleZoom(selectedRegistration?.opsuCertificateUrl || OFFICIAL_DOC_IMAGE, "Certificado OPSU")}
                          >
                            <ZoomIn className="h-4 w-4" />
                            Ver en Grande
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase font-bold">Fecha de Registro</Label>
                  <div className="flex items-center gap-2 text-xs">
                    <Calendar className="h-4 w-4 text-accent" />
                    Registrado el {selectedRegistration.submissionDateTime ? format(new Date(selectedRegistration.submissionDateTime), 'PPP', { locale: es }) : 'N/A'}
                  </div>
                </div>
              </div>
              )}
            </ScrollArea>
            <DialogFooter className="p-6 border-t bg-muted/20 sm:justify-between gap-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>Aprobar</Button>
                <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive hover:text-white" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>Rechazar</Button>
              </div>
              <Button className="bg-primary" onClick={() => setIsExpedienteOpen(false)}>Cerrar Expediente</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
          <DialogContent className="w-screen h-screen p-0 border-none bg-black/95 shadow-none overflow-hidden flex items-center justify-center">
            <DialogTitle className="sr-only">Visualización de {zoomedDoc?.title}</DialogTitle>
            <div className="relative w-full h-full flex items-center justify-center">
              {zoomedDoc && <div className="relative w-full h-full p-4 md:p-10"><Image src={zoomedDoc.url} alt={zoomedDoc.title} fill sizes="100vw" className="object-contain" priority/></div>}
              <Button variant="ghost" size="icon" className="absolute top-6 right-6 text-white hover:bg-white/20 z-50 h-12 w-12" onClick={() => setIsZoomOpen(false)}><X className="h-10 w-10" /></Button>
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md text-white px-6 py-3 rounded-full font-bold text-lg border border-white/10">{zoomedDoc?.title}</div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
