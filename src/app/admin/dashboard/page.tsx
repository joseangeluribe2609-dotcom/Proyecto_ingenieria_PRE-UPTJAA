
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp, 
  MoreVertical,
  ArrowRight,
  ShieldAlert,
  UserPlus,
  Download,
  IdCard,
  Mail,
  Phone,
  MapPin,
  User,
  Eye,
  Clock,
  CheckCircle2,
  Trash2,
  FileSearch,
  BookOpen,
  Image as ImageIcon,
  ZoomIn,
  X
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isUserAdmin } from "@/lib/auth-constants";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

const INITIAL_APPLICANTS = [
  { 
    id: 1, 
    name: "Maria Garcia", 
    cedula: "V-27.123.456", 
    career: "Informática", 
    date: "2024-05-10", 
    status: "Completado",
    email: "m.garcia@example.com",
    phone: "0412-1112233",
    address: "Av. Principal, Sector El Tigre, Casa #45",
    docs: {
      opsu: "https://picsum.photos/seed/opsu1/1200/1600",
      notas: "https://picsum.photos/seed/notas1/1200/1600"
    }
  },
  { 
    id: 2, 
    name: "Jose Rodriguez", 
    cedula: "V-28.987.654", 
    career: "Administración de Empresas", 
    date: "2024-05-11", 
    status: "Pendiente",
    email: "j.rodriguez@example.com",
    phone: "0424-4445566",
    address: "Urbanización San José, Calle 4, Apto 12-B",
    docs: {
      opsu: "https://picsum.photos/seed/opsu2/1200/1600",
      notas: "https://picsum.photos/seed/notas2/1200/1600"
    }
  },
  { 
    id: 3, 
    name: "Ana Martinez", 
    cedula: "V-26.456.789", 
    career: "Contaduría", 
    date: "2024-05-11", 
    status: "Completado",
    email: "ana.mtz@example.com",
    phone: "0416-7778899",
    address: "Calle Los Próceres, Res. Las Piedras, Piso 2",
    docs: {
      opsu: "https://picsum.photos/seed/opsu3/1200/1600",
      notas: "https://picsum.photos/seed/notas3/1200/1600"
    }
  },
  { 
    id: 4, 
    name: "Luis Hernandez", 
    cedula: "V-29.000.111", 
    career: "Turismo", 
    date: "2024-05-12", 
    status: "Revisión",
    email: "luis.h@example.com",
    phone: "0414-0001122",
    address: "Sector La Charneca, Vereda 10, Casa 5",
    docs: {
      opsu: "https://picsum.photos/seed/opsu4/1200/1600",
      notas: "https://picsum.photos/seed/notas4/1200/1600"
    }
  },
  { 
    id: 5, 
    name: "Elena Gomez", 
    cedula: "V-27.333.222", 
    career: "Administración", 
    date: "2024-05-12", 
    status: "Completado",
    email: "elena.g@example.com",
    phone: "0426-3334455",
    address: "Pueblo Nuevo, Calle Miranda, Edif. El Sol",
    docs: {
      opsu: "https://picsum.photos/seed/opsu5/1200/1600",
      notas: "https://picsum.photos/seed/notas5/1200/1600"
    }
  },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomedDoc, setZoomedDoc] = useState<{url: string, title: string} | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [applicants, setApplicants] = useState(INITIAL_APPLICANTS);

  useEffect(() => {
    const cedula = localStorage.getItem("userCedula");
    if (!isUserAdmin(cedula)) {
      setIsAuthorized(false);
      setTimeout(() => router.push("/dashboard"), 3000);
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Administrador Agregado",
      description: "El nuevo usuario ahora tiene permisos de acceso al panel.",
    });
    setIsDialogOpen(false);
  };

  const handleUpdateStatus = (id: number, newStatus: string) => {
    setApplicants(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    toast({
      title: "Estado Actualizado",
      description: `El aspirante ha sido marcado como ${newStatus}.`,
    });
  };

  const handleDeleteApplicant = (id: number) => {
    setApplicants(prev => prev.filter(a => a.id !== id));
    toast({
      variant: "destructive",
      title: "Registro Eliminado",
      description: "El aspirante ha sido removido de la lista.",
    });
  };

  const handleViewExpediente = (applicant: any) => {
    setSelectedApplicant(applicant);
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

  if (isAuthorized === null) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">Panel de Admisiones</h1>
            <p className="text-muted-foreground">Control de nuevos ingresos - Periodo 2024-II</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 border-primary text-primary hover:bg-primary hover:text-white">
                  <UserPlus className="h-4 w-4" />
                  Agregar admin
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-primary">Nuevo Administrador</DialogTitle>
                  <DialogDescription>
                    Complete los datos para otorgar permisos de gestión en la plataforma.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddAdmin} className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-cedula">Cédula</Label>
                      <div className="relative">
                        <Input id="admin-cedula" placeholder="27123456" required className="pl-9" />
                        <IdCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-sexo">Sexo</Label>
                      <Select required>
                        <SelectTrigger id="admin-sexo">
                          <SelectValue placeholder="Seleccione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="masculino">Masculino</SelectItem>
                          <SelectItem value="femenino">Femenino</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="admin-nombre">Nombre y Apellido</Label>
                    <div className="relative">
                      <Input id="admin-nombre" placeholder="Nombre completo" required className="pl-9" />
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Correo</Label>
                      <div className="relative">
                        <Input id="admin-email" type="email" placeholder="correo@ejemplo.com" required className="pl-9" />
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-phone">Teléfono</Label>
                      <div className="relative">
                        <Input id="admin-phone" placeholder="04241234567" required className="pl-9" />
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="admin-direccion">Dirección</Label>
                    <div className="relative">
                      <Textarea 
                        id="admin-direccion" 
                        placeholder="Lugar de residencia actual..." 
                        className="min-h-[80px] pl-9" 
                        required 
                      />
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  <DialogFooter className="pt-4">
                    <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" className="bg-primary">Guardar Administrador</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Descargar Reporte
            </Button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { title: "Total Solicitudes", value: "1,284", icon: <Users className="h-5 w-5" />, trend: "+12% vs ayer" },
            { title: "Preinscritos Hoy", value: "48", icon: <FileText className="h-5 w-5" />, trend: "Estable" },
            { title: "Citas Programadas", value: "256", icon: <Calendar className="h-5 w-5" />, trend: "-2% vs ayer" },
            { title: "Tasa de Conversión", value: "82%", icon: <TrendingUp className="h-5 w-5" />, trend: "+5% este mes" }
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="p-2 bg-secondary rounded-lg text-primary">
                    {stat.icon}
                  </div>
                  <span className={`text-xs font-medium ${stat.trend.includes('+') ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {stat.trend}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-3xl font-bold text-primary mt-1">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Applicant Table */}
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">Últimos Aspirantes</CardTitle>
                <CardDescription>Lista actualizada en tiempo real</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary font-bold">Ver todos</Button>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Carrera</TableHead>
                  <TableHead>Estatus</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applicants.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-bold">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.cedula}</div>
                      </div>
                    </TableCell>
                    <TableCell>{item.career}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === "Completado" ? "default" : "secondary"}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewExpediente(item)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver expediente
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Pendiente")}>
                            <Clock className="mr-2 h-4 w-4 text-amber-500" />
                            Marcar como Pendiente
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Completado")}>
                            <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                            Marcar como Completado
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteApplicant(item.id)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Eliminar registro
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Detailed Expediente Dialog */}
          <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] p-0 overflow-hidden flex flex-col">
              <DialogHeader className="p-6 pb-0">
                <div className="flex items-center gap-2 text-accent mb-2">
                  <FileSearch className="h-6 w-6" />
                  <span className="font-bold uppercase tracking-widest text-xs">Expediente Académico</span>
                </div>
                <DialogTitle className="text-3xl font-bold text-primary">{selectedApplicant?.name}</DialogTitle>
                <DialogDescription>
                  Detalles del registro de preinscripción - ID: #{selectedApplicant?.id}
                </DialogDescription>
              </DialogHeader>
              
              <ScrollArea className="flex-1 p-6">
                <div className="grid gap-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-muted-foreground text-xs uppercase font-bold">Cédula de Identidad</Label>
                      <div className="flex items-center gap-2 font-medium">
                        <IdCard className="h-4 w-4 text-accent" />
                        {selectedApplicant?.cedula}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-muted-foreground text-xs uppercase font-bold">Estado de Solicitud</Label>
                      <div>
                        <Badge variant={selectedApplicant?.status === "Completado" ? "default" : "secondary"}>
                          {selectedApplicant?.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Carrera Solicitada (PNF)</Label>
                    <div className="flex items-center gap-2 font-bold text-primary">
                      <BookOpen className="h-4 w-4 text-accent" />
                      {selectedApplicant?.career}
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-muted-foreground text-xs uppercase font-bold">Correo Electrónico</Label>
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-accent" />
                        {selectedApplicant?.email}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-muted-foreground text-xs uppercase font-bold">Teléfono de Contacto</Label>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-accent" />
                        {selectedApplicant?.phone}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase font-bold">Dirección de Habitación</Label>
                    <div className="flex items-start gap-2 text-sm bg-secondary/30 p-3 rounded-lg border border-dashed border-accent/20">
                      <MapPin className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                      {selectedApplicant?.address}
                    </div>
                  </div>

                  {/* Sección de Documentos */}
                  <div className="space-y-4 pt-4">
                    <Label className="text-primary font-bold flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-accent" />
                      Documentos Adjuntos
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="text-xs text-muted-foreground font-medium uppercase">Certificado OPSU</span>
                        <div className="relative aspect-[3/4] rounded-lg border overflow-hidden bg-muted group cursor-zoom-in">
                          <Image 
                            src={selectedApplicant?.docs?.opsu || "https://picsum.photos/seed/opsu/400/600"} 
                            alt="Certificado OPSU" 
                            fill 
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                            data-ai-hint="document paper certificate"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Button 
                              variant="secondary" 
                              size="sm"
                              className="gap-2"
                              onClick={() => handleZoom(selectedApplicant?.docs?.opsu || "https://picsum.photos/seed/opsu/1200/1600", "Certificado OPSU")}
                            >
                              <ZoomIn className="h-4 w-4" />
                              Ver en Grande
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <span className="text-xs text-muted-foreground font-medium uppercase">Notas Certificadas</span>
                        <div className="relative aspect-[3/4] rounded-lg border overflow-hidden bg-muted group cursor-zoom-in">
                          <Image 
                            src={selectedApplicant?.docs?.notas || "https://picsum.photos/seed/notas/400/600"} 
                            alt="Notas Certificadas" 
                            fill 
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                            data-ai-hint="document grades sheet"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Button 
                              variant="secondary" 
                              size="sm"
                              className="gap-2"
                              onClick={() => handleZoom(selectedApplicant?.docs?.notas || "https://picsum.photos/seed/notas/1200/1600", "Notas Certificadas")}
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
                      Registrado el {selectedApplicant?.date}
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter className="p-6 border-t bg-muted/20 sm:justify-between gap-4">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(selectedApplicant?.id, "Completado")}>
                    Validar
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive hover:text-white" onClick={() => handleDeleteApplicant(selectedApplicant?.id)}>
                    Rechazar
                  </Button>
                </div>
                <Button className="bg-primary" onClick={() => setIsExpedienteOpen(false)}>
                  Cerrar Expediente
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Full-size Document Zoom Dialog - Optimized for True Full Screen */}
          <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
            <DialogContent className="max-w-[100vw] w-screen h-screen p-0 border-none bg-black/95 shadow-none overflow-hidden flex items-center justify-center rounded-none translate-x-[-50%] translate-y-[-50%]">
              <DialogTitle className="sr-only">Visualización de {zoomedDoc?.title}</DialogTitle>
              <div className="relative w-full h-full flex items-center justify-center">
                {zoomedDoc && (
                  <div className="relative w-full h-full p-4 md:p-10">
                    <Image 
                      src={zoomedDoc.url} 
                      alt={zoomedDoc.title} 
                      fill 
                      className="object-contain"
                      priority
                    />
                  </div>
                )}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-6 right-6 text-white hover:bg-white/20 z-50 h-12 w-12"
                  onClick={() => setIsZoomOpen(false)}
                >
                  <X className="h-10 w-10" />
                </Button>
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md text-white px-6 py-3 rounded-full font-bold text-lg border border-white/10">
                  {zoomedDoc?.title}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Card className="lg:col-span-1 border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Distribución por Carrera</CardTitle>
              <CardDescription>Top cupos solicitados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { name: "Informática", count: 450, percentage: 85 },
                { name: "Administración de Empresas", count: 320, percentage: 65 },
                { name: "Administración", count: 280, percentage: 55 },
                { name: "Contaduría", count: 180, percentage: 35 },
                { name: "Educación Inicial", count: 150, percentage: 30 },
                { name: "Turismo", count: 120, percentage: 25 }
              ].map((c, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-primary">{c.name}</span>
                    <span className="text-muted-foreground">{c.count} solicitudes</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent" 
                      style={{ width: `${c.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-4 flex items-center gap-2">
                Ver análisis detallado
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
