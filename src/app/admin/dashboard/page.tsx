
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar, TrendingUp, MoreVertical, ArrowRight, ShieldAlert, UserPlus, IdCard, Eye, Clock, CheckCircle2, Trash2, FileSearch, BookOpen, ZoomIn, X, Loader2, Database, UserCheck, Paperclip, Settings2, CalendarDays, Key, PieChart as PieChartIcon, MessageSquare
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { isUserAdmin } from "@/lib/auth-constants";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { format, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Pie, 
  PieChart, 
  Cell, 
  LabelList 
} from "recharts";
import { 
  ChartConfig, 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent, 
  ChartLegend, 
  ChartLegendContent 
} from "@/components/ui/chart";

const chartConfig = {
  count: {
    label: "Aspirantes",
  },
  opsu: {
    label: "OPSU",
    color: "hsl(var(--primary))",
  },
  convenio: {
    label: "Convenio",
    color: "hsl(var(--accent))",
  },
  equivalencia: {
    label: "Equivalencia",
    color: "hsl(var(--muted-foreground))",
  },
} satisfies ChartConfig;

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  
  const registrationsQuery = useMemoFirebase(() => query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")), [db]);
  const { data: registrations, isLoading: loading } = useCollection(registrationsQuery);
  
  const adminsQuery = useMemoFirebase(() => query(collection(db, "roles_admin")), [db]);
  const { data: admins } = useCollection(adminsQuery);

  const settingsRef = useMemoFirebase(() => doc(db, "appSettings", "enrollment"), [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomedDoc, setZoomedDoc] = useState<{url: string, title: string} | null>(null);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);

  const [isAdminPlusOpen, setIsAdminPlusOpen] = useState(false);
  const [adminPlusTab, setAdminPlusTab] = useState<"new" | "list" | "dates">("new");
  const [newAdmin, setNewAdmin] = useState({ name: "", cedula: "", email: "", password: "", nationality: "V" });
  const [enrollmentRange, setEnrollmentRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    const cedula = localStorage.getItem("userCedula");
    if (!isUserAdmin(cedula)) {
      setIsAuthorized(false);
      setTimeout(() => router.push("/dashboard"), 3000);
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  useEffect(() => {
    if (globalSettings?.startDate && globalSettings?.endDate) {
      setEnrollmentRange({
        from: new Date(globalSettings.startDate),
        to: new Date(globalSettings.endDate)
      });
    }
  }, [globalSettings]);

  useEffect(() => {
    if (selectedRegistration) {
      setAdminNotes(selectedRegistration.notes || "");
      setAppointmentDate(selectedRegistration.appointmentDate ? new Date(selectedRegistration.appointmentDate) : undefined);
    }
  }, [selectedRegistration]);

  const stats = useMemo(() => {
    if (!registrations || registrations.length === 0) return { total: 0, hoy: 0, citas: 0, tasa: 0 };
    const total = registrations.length;
    const hoy = registrations.filter(r => r.submissionDateTime && isToday(new Date(r.submissionDateTime))).length;
    const aprobados = registrations.filter(r => r.status === 'Aprobado').length;
    const tasa = total > 0 ? Math.round((aprobados / total) * 100) : 0;
    return { total, hoy, citas: 0, tasa };
  }, [registrations]);

  const careerDistribution = useMemo(() => {
    if (!registrations || registrations.length === 0) return [];
    const counts: Record<string, { total: number, opsu: number, convenio: number, equivalencia: number }> = {};
    
    registrations.forEach(r => {
      const name = r.careerName || "Desconocida";
      if (!counts[name]) {
        counts[name] = { total: 0, opsu: 0, convenio: 0, equivalencia: 0 };
      }
      counts[name].total += 1;
      if (r.opsuCertificateUrl) counts[name].opsu += 1;
      if (r.convenioCertificateUrl) counts[name].convenio += 1;
      if (r.equivalenciaCertificateUrl) counts[name].equivalencia += 1;
    });

    return Object.entries(counts)
      .map(([name, data]) => ({
        name,
        count: `${data.total} solicitudes`,
        val: stats.total > 0 ? (data.total / stats.total) * 100 : 0,
        breakdown: data,
        chartData: [
          { modality: "opsu", count: data.opsu, fill: "hsl(var(--primary))" },
          { modality: "convenio", count: data.convenio, fill: "hsl(var(--accent))" },
          { modality: "equivalencia", count: data.equivalencia, fill: "hsl(var(--muted-foreground))" },
        ].filter(d => d.count > 0)
      }))
      .sort((a, b) => b.breakdown.total - a.breakdown.total);
  }, [registrations, stats.total]);

  const handleUpdateStatus = (id: string, newStatus: string) => {
    const registrationRef = doc(db, "preRegistrations", id);
    updateDocumentNonBlocking(registrationRef, { 
      status: newStatus,
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null
    });
    toast({ title: "Estado Actualizado", description: `La solicitud ha sido marcada como ${newStatus}.` });
    setIsExpedienteOpen(false);
  };

  const handleSaveExpedienteInfo = () => {
    if (!selectedRegistration) return;
    const registrationRef = doc(db, "preRegistrations", selectedRegistration.id);
    updateDocumentNonBlocking(registrationRef, { 
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null
    });
    toast({ title: "Información Guardada", description: "Las correcciones y la cita han sido registradas." });
  };

  const handleDeleteRegistration = (id: string) => {
    deleteDocumentNonBlocking(doc(db, "preRegistrations", id));
    toast({ variant: "destructive", title: "Registro Eliminar", description: "La solicitud ha sido removida de la lista." });
    setIsExpedienteOpen(false);
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.cedula || !newAdmin.name) return;
    const adminRef = doc(db, "roles_admin", newAdmin.cedula);
    setDocumentNonBlocking(adminRef, {
      ...newAdmin,
      role: "admin",
      createdAt: new Date().toISOString()
    }, { merge: true });
    toast({ title: "Admin Registrado", description: `${newAdmin.name} ahora tiene acceso al panel.` });
    setNewAdmin({ name: "", cedula: "", email: "", password: "", nationality: "V" });
  };

  const handleUpdateDates = () => {
    if (!enrollmentRange.from || !enrollmentRange.to) {
      toast({ variant: "destructive", title: "Error", description: "Debes seleccionar un rango de fechas completo." });
      return;
    }
    setDocumentNonBlocking(settingsRef, {
      startDate: enrollmentRange.from.toISOString(),
      endDate: enrollmentRange.to.toISOString()
    }, { merge: true });
    toast({ title: "Fechas Actualizadas", description: "El calendario de inscripciones ha sido modificado en todo el sistema." });
  };

  const handleViewExpediente = (reg: any) => {
    setSelectedRegistration(reg);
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
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-6 py-10">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-[#284D99] tracking-tight mb-1">Panel de Admisiones</h1>
            <p className="text-[#284D99]/60 font-medium text-lg">Control de nuevos ingresos - Periodo 2024-II</p>
          </div>
          <div className="flex gap-3">
            <Dialog open={isAdminPlusOpen} onOpenChange={setIsAdminPlusOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-8 rounded-xl shadow-lg flex items-center gap-2">
                  <Settings2 className="h-5 w-5 text-accent" />
                  Admin+
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
                <DialogTitle className="sr-only">Gestión Avanzada de Administradores y Fechas</DialogTitle>
                <div className="flex h-[600px]">
                  <div className="w-1/3 bg-primary p-8 text-white flex flex-col gap-4">
                    <div className="flex items-center gap-3 text-accent mb-8">
                      <Settings2 className="h-8 w-8" />
                      <span className="font-black text-2xl tracking-tighter">ADMIN+</span>
                    </div>
                    {[
                      { id: 'new', label: 'Nuevo Admin', icon: UserPlus },
                      { id: 'list', label: 'Admins Registrados', icon: Users },
                      { id: 'dates', label: 'Fechas de Proceso', icon: CalendarDays }
                    ].map(tab => (
                      <Button 
                        key={tab.id}
                        variant="ghost" 
                        onClick={() => setAdminPlusTab(tab.id as any)}
                        className={`justify-start h-14 rounded-2xl font-bold px-6 gap-4 hover:bg-white/10 ${adminPlusTab === tab.id ? 'bg-white/10 text-accent' : 'text-white/60'}`}
                      >
                        <tab.icon className="h-5 w-5" />
                        {tab.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex-1 bg-white p-10 overflow-auto">
                    {adminPlusTab === 'new' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div>
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Registrar Administrador</h3>
                          <p className="text-muted-foreground font-medium">Asigna permisos de gestión a un nuevo usuario.</p>
                        </div>
                        <form onSubmit={handleAddAdmin} className="space-y-6">
                          <div className="grid gap-4">
                            <div className="space-y-2">
                              <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Nombre Completo</Label>
                              <Input 
                                placeholder="Ej: Juan Perez" 
                                className="h-12 rounded-xl" 
                                value={newAdmin.name}
                                onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Número de Cédula</Label>
                                <div className="flex gap-2">
                                  <Select value={newAdmin.nationality} onValueChange={val => setNewAdmin({...newAdmin, nationality: val})}>
                                    <SelectTrigger className="w-[80px] h-12 rounded-xl">
                                      <SelectValue placeholder="V/E" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="V">V</SelectItem>
                                      <SelectItem value="E">E</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <div className="relative flex-1">
                                    <Input 
                                      placeholder="27123456" 
                                      className="h-12 rounded-xl pl-10"
                                      inputMode="numeric"
                                      pattern="[0-9]*"
                                      maxLength={10}
                                      value={newAdmin.cedula}
                                      onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value})}
                                      onKeyPress={(e) => {
                                        if (!/[0-9]/.test(e.key)) {
                                          e.preventDefault();
                                        }
                                      }}
                                    />
                                    <IdCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Correo Institucional</Label>
                                <Input 
                                  placeholder="admin@uptjaa.edu.ve" 
                                  className="h-12 rounded-xl"
                                  value={newAdmin.email}
                                  onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Contraseña de Admin</Label>
                                <Input 
                                  type="password"
                                  placeholder="••••••••" 
                                  className="h-12 rounded-xl"
                                  value={newAdmin.password}
                                  onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                                />
                              </div>
                            </div>
                          </div>
                          <Button type="submit" className="w-full h-14 rounded-2xl font-black text-lg bg-accent text-white shadow-xl">
                            Dar Acceso como Administrador
                          </Button>
                        </form>
                      </div>
                    )}
                    {adminPlusTab === 'list' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div>
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Equipo de Gestión</h3>
                          <p className="text-muted-foreground font-medium">Lista de usuarios con acceso al panel.</p>
                        </div>
                        <ScrollArea className="h-[400px] border rounded-3xl p-4">
                          <div className="space-y-4">
                            {admins?.map((admin) => (
                              <div key={admin.id} className="p-6 bg-gray-50 rounded-2xl border flex justify-between items-center group">
                                <div className="flex items-center gap-4">
                                  <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-primary font-black">
                                    {admin.name?.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-black text-primary">{admin.name}</p>
                                    <p className="text-xs font-bold text-muted-foreground">{admin.nationality || "V"}-{admin.cedula || admin.id}</p>
                                  </div>
                                </div>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button variant="ghost" className="h-10 px-4 rounded-xl font-bold gap-2 text-primary">
                                      <Eye className="h-4 w-4" /> Ver Datos
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-80 rounded-[2rem] p-6 shadow-2xl">
                                    <div className="space-y-4">
                                      <h4 className="font-black text-primary uppercase text-xs tracking-widest border-b pb-2">Información de Acceso</h4>
                                      <div className="space-y-3">
                                        <div className="flex flex-col">
                                          <span className="text-[10px] uppercase font-black text-muted-foreground">Correo</span>
                                          <span className="font-bold text-primary">{admin.email}</span>
                                        </div>
                                        <div className="flex flex-col">
                                          <span className="text-[10px] uppercase font-black text-muted-foreground">Contraseña</span>
                                          <div className="flex items-center gap-2">
                                            <Key className="h-3 w-3 text-accent" />
                                            <span className="font-black text-primary tracking-tighter">{admin.password || "admin123"}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </PopoverContent>
                                </Popover>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                    {adminPlusTab === 'dates' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div>
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Cronograma de Ingreso</h3>
                          <p className="text-muted-foreground font-medium">Define las fechas de preinscripción digital.</p>
                        </div>
                        <div className="p-8 bg-blue-50/50 rounded-[2.5rem] border-2 border-dashed border-blue-200">
                          <div className="flex flex-col items-center gap-6">
                            <div className="bg-white p-6 rounded-[2rem] shadow-2xl border border-blue-100">
                              <CalendarUI
                                mode="range"
                                captionLayout="dropdown"
                                fromYear={2026}
                                toYear={2050}
                                selected={{ from: enrollmentRange.from, to: enrollmentRange.to }}
                                onSelect={(range) => setEnrollmentRange({ from: range?.from, to: range?.to })}
                                locale={es}
                                className="rounded-xl"
                              />
                            </div>
                            <div className="text-center space-y-3">
                              <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.3em]">Periodo Académico:</p>
                              <div className="bg-white px-8 py-4 rounded-2xl shadow-sm border border-blue-50">
                                <p className="text-xl font-black text-[#284D99]">
                                  {enrollmentRange.from && enrollmentRange.to ? (
                                    `Del ${format(enrollmentRange.from, 'dd')} al ${format(enrollmentRange.to, 'dd')} de ${format(enrollmentRange.to, 'MMMM', {locale: es})}, ${format(enrollmentRange.to, 'yyyy')}`
                                  ) : "Seleccione el rango en el calendario"}
                                </p>
                              </div>
                            </div>
                            <Button onClick={handleUpdateDates} className="w-full h-14 rounded-2xl font-black text-lg bg-primary text-white shadow-xl hover:scale-[1.02] transition-transform">
                              Actualizar Calendario Global
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" className="bg-white border-none shadow-md font-bold h-12 px-6 rounded-xl hover:bg-gray-50 transition-all text-[#284D99] hover:text-[#284D99]">
              Descargar Reporte
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { title: "TOTAL SOLICITUDES", value: stats.total, icon: Users, trend: "En tiempo real", color: "text-blue-600" },
            { title: "PREINSCRITOS HOY", value: stats.hoy, icon: FileText, trend: "Actualizado", color: "text-gray-500" },
            { title: "CITAS PROGRAMADAS", value: stats.citas, icon: Calendar, trend: "Sin programar", color: "text-red-500" },
            { title: "TASA DE APROBACIÓN", value: `${stats.tasa}%`, icon: TrendingUp, trend: "Aspirantes aptos", color: "text-green-600" },
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-xl rounded-3xl p-6 bg-white overflow-hidden group hover:scale-[1.02] transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 rounded-2xl group-hover:bg-blue-100 transition-colors">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <span className={`text-xs font-bold ${stat.color}`}>{stat.trend}</span>
              </div>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.title}</p>
              <p className="text-4xl font-black text-primary">{stat.value}</p>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          <Card className="lg:col-span-2 border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between p-8 border-b border-gray-100">
              <div>
                <CardTitle className="text-2xl font-black text-primary tracking-tight">Últimos Aspirantes</CardTitle>
                <CardDescription className="text-base font-medium">Lista actualizada en tiempo real</CardDescription>
              </div>
            </CardHeader>
            <Table>
              <TableHeader className="bg-gray-50/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-8 font-bold text-muted-foreground">Nombre</TableHead>
                  <TableHead className="font-bold text-muted-foreground">Carrera</TableHead>
                  <TableHead className="font-bold text-muted-foreground">Estatus</TableHead>
                  <TableHead className="text-right px-8 font-bold text-muted-foreground">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(!registrations || registrations.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-24 text-muted-foreground font-medium italic">No se han recibido preinscripciones.</TableCell>
                  </TableRow>
                ) : (
                  registrations.slice(0, 10).map((item) => (
                    <TableRow key={item.id} className="group hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                      <TableCell className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-lg text-primary">{item.applicationFirstName} {item.applicationLastName}</span>
                          <span className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">V-{item.applicationCedulaNumber?.split('-')[1] || item.applicationCedulaNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-muted-foreground">{item.careerName}</TableCell>
                      <TableCell>
                        <Badge className={`px-4 py-1 rounded-full font-black text-[10px] uppercase tracking-widest ${
                          item.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' :
                          item.status === 'Pendiente' ? 'bg-gray-100 text-gray-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {item.status === 'Aprobado' ? 'Completado' : item.status === 'Pendiente' ? 'Pendiente' : 'Revisión'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-gray-100">
                              <MoreVertical className="h-5 w-5 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 rounded-2xl shadow-2xl p-2">
                            <DropdownMenuItem onClick={() => handleViewExpediente(item)} className="rounded-xl h-11"><Eye className="mr-3 h-4 w-4" /> Ver expediente</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Pendiente")} className="rounded-xl h-11"><Clock className="mr-3 h-4 w-4" /> Marcar Pendiente</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Aprobado")} className="rounded-xl h-11"><CheckCircle2 className="mr-3 h-4 w-4 text-green-500" /> Aprobar</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(item.id, "Rechazado")} className="rounded-xl h-11"><X className="mr-3 h-4 w-4 text-red-500" /> Rechazar</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive rounded-xl h-11" onClick={() => handleDeleteRegistration(item.id)}><Trash2 className="mr-3 h-4 w-4" /> Eliminar</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>

          <div className="space-y-8">
            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-8 overflow-hidden">
              <h3 className="text-2xl font-black text-primary tracking-tight mb-1">Distribución por Carrera</h3>
              <p className="text-[#284D99]/60 font-medium mb-8">Top cupos solicitados</p>
              
              <div className="space-y-8">
                {careerDistribution.length > 0 ? careerDistribution.map((career, i) => (
                  <div key={i} className="space-y-3">
                    <Popover>
                      <PopoverTrigger asChild>
                        <div className="flex justify-between items-end cursor-pointer group/item">
                          <span className="font-bold text-primary group-hover/item:text-accent transition-colors">{career.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-muted-foreground">{career.count}</span>
                            <PieChartIcon className="h-3 w-3 text-muted-foreground/40 group-hover/item:text-accent transition-colors" />
                          </div>
                        </div>
                      </PopoverTrigger>
                      <PopoverContent className="w-[380px] rounded-[2.5rem] p-8 shadow-2xl border-none">
                        <div className="space-y-6">
                          <div>
                            <h4 className="font-black text-primary text-xl tracking-tighter mb-1">{career.name}</h4>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Distribución Modalidad de Ingreso</p>
                          </div>
                          
                          <div className="h-[250px] w-full">
                            <ChartContainer config={chartConfig}>
                              <PieChart>
                                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                <Pie
                                  data={career.chartData}
                                  dataKey="count"
                                  nameKey="modality"
                                  innerRadius={60}
                                  outerRadius={80}
                                  paddingAngle={5}
                                >
                                  <LabelList
                                    dataKey="count"
                                    position="inside"
                                    className="fill-white font-black text-[10px]"
                                    formatter={(value: number) => {
                                      const total = career.breakdown.total;
                                      return `${Math.round((value / total) * 100)}%`;
                                    }}
                                  />
                                </Pie>
                                <ChartLegend 
                                  content={<ChartLegendContent />} 
                                  className="flex-wrap gap-2 text-[10px] font-black uppercase tracking-tighter"
                                />
                              </PieChart>
                            </ChartContainer>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-4 border-t">
                            <div className="text-center">
                              <p className="text-[8px] font-black uppercase text-blue-600">OPSU</p>
                              <p className="text-lg font-black text-primary">{career.breakdown.opsu}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[8px] font-black uppercase text-accent">CONV.</p>
                              <p className="text-lg font-black text-primary">{career.breakdown.convenio}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[8px] font-black uppercase text-gray-500">EQUIV.</p>
                              <p className="text-lg font-black text-primary">{career.breakdown.equivalencia}</p>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full bg-[#4DCEE5] rounded-full transition-all duration-1000`} style={{ width: `${career.val}%` }} />
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground italic text-center py-10">Esperando datos de inscripciones...</p>
                )}
              </div>

              <Button variant="secondary" className="w-full mt-10 h-14 rounded-2xl font-bold bg-[#F0F4F8] text-[#284D99] hover:bg-gray-100 group transition-all">
                Ver análisis detallado
                <ArrowRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] p-6 bg-primary text-white overflow-hidden relative group">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <Database className="h-6 w-6 text-accent" />
                  <span className="font-black uppercase text-xs tracking-widest text-accent">Sincronización</span>
                </div>
                <h4 className="text-xl font-bold mb-4">Mantenimiento de Datos</h4>
                <p className="text-xs text-white/60 mb-6">Gestiona la persistencia de los registros oficiales del periodo académico.</p>
                <Button 
                  variant="outline"
                  className="bg-transparent border-white/20 hover:bg-white/10 text-white font-black rounded-xl w-full h-12"
                >
                  Exportar CSV
                </Button>
              </div>
              <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-accent/20 rounded-full blur-3xl group-hover:scale-150 transition-transform" />
            </Card>
          </div>
        </div>

        <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
          <DialogContent className="max-w-[850px] max-h-[90vh] p-0 overflow-hidden flex flex-col rounded-[3rem] border-none shadow-2xl">
            <DialogHeader className="p-10 bg-primary text-white relative overflow-hidden">
               <div className="flex items-center gap-3 text-accent mb-4 relative z-10">
                <div className="p-2 bg-accent/20 rounded-xl"><FileSearch className="h-6 w-6" /></div>
                <span className="font-black uppercase tracking-[0.2em] text-xs">Expediente Oficial de Admisión</span>
              </div>
              <DialogTitle className="text-5xl font-black tracking-tighter mb-2 relative z-10">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription className="text-white/70 font-bold text-lg relative z-10">Folio de Registro: #{selectedRegistration?.id}</DialogDescription>
              <div className="absolute top-0 right-0 h-full w-1/3 bg-accent/10 blur-[100px] pointer-events-none" />
            </DialogHeader>
            <ScrollArea className="flex-1 p-10 bg-white">
              {selectedRegistration && (
              <div className="grid gap-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-[#F8FAFC] rounded-[2rem] border-2 border-transparent hover:border-accent/10 transition-all group">
                    <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-[0.2em] mb-2 block">Identificación</Label>
                    <div className="flex items-center gap-3 font-black text-2xl text-primary">
                      <IdCard className="h-6 w-6 text-accent group-hover:scale-110 transition-transform" />
                      {selectedRegistration?.applicationCedulaNumber}
                    </div>
                  </div>
                  <div className="p-6 bg-[#F8FAFC] rounded-[2rem] border-2 border-transparent hover:border-accent/10 transition-all group">
                    <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-[0.2em] mb-2 block">Sexo / Género</Label>
                    <div className="flex items-center gap-3 font-black text-2xl text-primary">
                      <UserCheck className="h-6 w-6 text-accent group-hover:scale-110 transition-transform" />
                      {selectedRegistration?.applicationGender}
                    </div>
                  </div>
                   <div className="p-6 bg-accent/5 rounded-[2rem] border-2 border-accent/20 group">
                    <Label className="text-accent text-[10px] uppercase font-black tracking-[0.2em] mb-2 block">Estado Actual</Label>
                    <Badge className="font-black uppercase tracking-widest bg-accent text-primary h-10 px-6 rounded-xl">{selectedRegistration?.status}</Badge>
                  </div>
                </div>

                <div className="p-8 bg-[#284D99] rounded-[2.5rem] shadow-xl text-white group hover:-translate-y-1 transition-all">
                  <Label className="text-accent text-[10px] uppercase font-black tracking-[0.3em] mb-3 block">Programa Nacional de Formación (PNF)</Label>
                  <div className="flex items-center gap-5 font-black text-4xl tracking-tighter">
                    <BookOpen className="h-10 w-10 text-accent" />
                    {selectedRegistration?.careerName}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-10">
                   <div className="space-y-6">
                    <h4 className="font-black text-primary uppercase text-sm border-b-4 border-accent/20 pb-3 flex items-center gap-3">
                      <Users className="h-5 w-5 text-accent" /> Información de Contacto
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 text-lg font-bold text-primary/80">
                        <div className="p-2 bg-blue-50 rounded-lg"><Users className="h-5 w-5 text-accent" /></div>
                        {selectedRegistration?.applicationPhoneNumber}
                      </div>
                      <div className="flex items-center gap-4 text-lg font-bold text-primary/80">
                        <div className="p-2 bg-blue-50 rounded-lg"><Calendar className="h-5 w-5 text-accent" /></div>
                        {selectedRegistration?.applicationBirthDate ? format(new Date(selectedRegistration.applicationBirthDate), 'dd/MM/yyyy') : 'N/A'}
                      </div>
                      <div className="flex items-start gap-4 text-lg font-bold italic text-primary/60 bg-[#F8FAFC] p-6 rounded-[2rem] border-2 border-dashed">
                        <Users className="h-6 w-6 text-accent shrink-0 mt-1" /> 
                        {selectedRegistration?.applicationAddress}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="font-black text-primary uppercase text-sm border-b-4 border-accent/20 pb-3 flex items-center gap-3">
                      <Paperclip className="h-5 w-5 text-accent" /> Documentación Digital
                    </h4>
                    <div className="grid gap-6">
                      {[
                        { key: 'opsuCertificateUrl', label: 'Planilla OPSU' },
                        { key: 'convenioCertificateUrl', label: 'Acta de Convenio' },
                        { key: 'equivalenciaCertificateUrl', label: 'Cert. Equivalencia' }
                      ].map(doc => selectedRegistration[doc.key] && (
                        <div key={doc.key} className="group/doc">
                          <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-2 block">{doc.label}</span>
                          <div 
                            className="relative aspect-[16/6] rounded-[2rem] border-2 border-gray-100 overflow-hidden bg-gray-50 group cursor-zoom-in shadow-sm hover:shadow-xl transition-all"
                            onClick={() => handleZoom(selectedRegistration[doc.key], doc.label)}
                          >
                            <Image src={selectedRegistration[doc.key]} alt={doc.label} fill className="object-cover group-hover:scale-105 transition-transform" />
                            <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <ZoomIn className="text-accent h-10 w-10" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sección de Gestión de Correcciones y Citas */}
                <div className="p-8 bg-gray-50 rounded-[3rem] border-2 border-dashed space-y-8">
                  <div className="flex items-center gap-3 text-primary">
                    <MessageSquare className="h-6 w-6 text-accent" />
                    <h4 className="font-black uppercase text-sm tracking-widest">Gestión de la Solicitud</h4>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Observaciones / Correcciones</Label>
                      <Textarea 
                        placeholder="Escribe correcciones o notas para el estudiante..." 
                        className="min-h-[120px] rounded-2xl bg-white border-gray-200"
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                      />
                      <p className="text-[10px] text-muted-foreground font-bold italic">Estas notas serán visibles para el estudiante en su estatus.</p>
                    </div>

                    <div className="space-y-2">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Asignar Cita Presencial</Label>
                      <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col items-center">
                        <CalendarUI
                          mode="single"
                          selected={appointmentDate}
                          onSelect={setAppointmentDate}
                          locale={es}
                          className="rounded-xl scale-90"
                        />
                        {appointmentDate && (
                          <div className="mt-2 text-center">
                            <Badge className="bg-blue-100 text-blue-700 font-black h-8 px-4 rounded-lg">
                              Cita: {format(appointmentDate, 'dd/MM/yyyy')}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={handleSaveExpedienteInfo}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl flex items-center gap-2"
                  >
                    Guardar Cambios de Gestión
                  </Button>
                </div>
              </div>
              )}
            </ScrollArea>
            <DialogFooter className="p-10 border-t bg-[#F8FAFC] flex flex-col sm:flex-row gap-4 sm:justify-between items-center">
              <div className="flex gap-4">
                <Button className="bg-blue-600 hover:bg-blue-700 font-black h-16 px-10 rounded-2xl text-lg shadow-xl shadow-blue-500/20" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>
                  <CheckCircle2 className="mr-3 h-6 w-6" /> Aprobar Expediente
                </Button>
                <Button variant="outline" className="border-red-100 bg-white text-red-600 hover:bg-red-50 font-black h-16 px-10 rounded-2xl text-lg" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>
                  <X className="mr-3 h-6 w-6" /> Rechazar
                </Button>
              </div>
              <Button variant="ghost" className="font-black h-16 px-8 rounded-2xl text-primary/40 hover:text-primary transition-colors" onClick={() => setIsExpedienteOpen(false)}>Cerrar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
          <DialogContent className="w-screen h-screen p-0 border-none bg-black/98 shadow-none overflow-hidden flex items-center justify-center">
            <DialogTitle className="sr-only">Ampliación de {zoomedDoc?.title}</DialogTitle>
            <div className="relative w-full h-full flex items-center justify-center">
              {zoomedDoc && <div className="relative w-full h-full p-20"><Image src={zoomedDoc.url} alt={zoomedDoc.title} fill sizes="100vw" className="object-contain" priority/></div>}
              <Button variant="ghost" size="icon" className="absolute top-10 right-10 text-white/50 hover:text-white hover:bg-white/10 z-50 h-20 w-20 rounded-full" onClick={() => setIsZoomOpen(false)}><X className="h-10 w-10" /></Button>
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-2xl text-white px-12 py-6 rounded-[2.5rem] font-black text-2xl border border-white/20 uppercase tracking-[0.3em]">{zoomedDoc?.title}</div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
