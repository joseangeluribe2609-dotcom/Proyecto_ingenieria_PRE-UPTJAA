"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar, TrendingUp, MoreVertical, ShieldAlert, UserPlus, IdCard, Eye, Clock, CheckCircle2, Trash2, FileSearch, BookOpen, ChevronDown, Mail, Phone, Lock, Sparkles, Database, Settings2, CalendarDays, Key, PieChart as PieChartIcon, MessageSquare, X, Loader2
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
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, useDoc, useUser } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { format, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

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
  const { user, isUserLoading } = useUser();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  
  // Consulta de roles administrativos reales en Firestore
  const adminDocRef = useMemoFirebase(() => user ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const registrationsQuery = useMemoFirebase(() => query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")), [db]);
  const { data: registrations, isLoading: loadingRegs } = useCollection(registrationsQuery);
  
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
  const [newAdmin, setNewAdmin] = useState({ 
    name: "", 
    cedula: "", 
    email: "", 
    password: "", 
    confirmPassword: "",
    phone: "",
    nationality: "V", 
    uid: "" 
  });
  const [enrollmentRange, setEnrollmentRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    if (!isUserLoading && !loadingRole) {
      if (!user || !adminRole) {
        setIsAuthorized(false);
        const timer = setTimeout(() => router.push("/dashboard"), 3000);
        return () => clearTimeout(timer);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, isUserLoading, adminRole, loadingRole, router]);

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
    const hoy = registrations.filter(r => r.submissionDateTime && r.submissionDateTime !== "" && isToday(new Date(r.submissionDateTime))).length;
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

  const generateRandomUid = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 28; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewAdmin(prev => ({ ...prev, uid: result }));
    toast({ title: "ID Generado", description: "Se ha creado un identificador único automáticamente." });
  };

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
    if (!newAdmin.uid || !newAdmin.name) {
       toast({ variant: "destructive", title: "Faltan datos", description: "Debes ingresar el UID del usuario de Firebase para otorgar permisos." });
       return;
    }
    if (newAdmin.password !== newAdmin.confirmPassword) {
      toast({ variant: "destructive", title: "Contraseñas no coinciden", description: "La contraseña y su confirmación deben ser iguales." });
      return;
    }
    if (newAdmin.password.length < 6) {
      toast({ variant: "destructive", title: "Contraseña inválida", description: "La contraseña debe tener al menos 6 dígitos." });
      return;
    }
    
    const adminRef = doc(db, "roles_admin", newAdmin.uid);
    const { confirmPassword, ...adminDataToSave } = newAdmin;
    
    setDocumentNonBlocking(adminRef, {
      ...adminDataToSave,
      role: "admin",
      createdAt: new Date().toISOString()
    }, { merge: true });
    
    toast({ title: "Admin Registrado", description: `${newAdmin.name} ahora tiene acceso al panel.` });
    setNewAdmin({ 
      name: "", 
      cedula: "", 
      email: "", 
      password: "", 
      confirmPassword: "",
      phone: "",
      nationality: "V", 
      uid: "" 
    });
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
        <p className="text-muted-foreground mb-6">No tienes permisos de administrador en la base de datos oficial.</p>
        <p className="text-sm text-muted-foreground animate-pulse">Redirigiendo al catálogo...</p>
      </div>
    );
  }

  if (isUserLoading || loadingRole || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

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
                <div className="flex h-[700px]">
                  <div className="w-1/3 bg-primary p-8 text-white flex flex-col gap-4">
                    <div className="flex items-center gap-3 text-accent mb-8">
                      <Settings2 className="h-8 w-8" />
                      <span className="font-black text-2xl tracking-tighter">ADMIN+</span>
                    </div>
                    {[
                      { id: 'new', label: 'Nuevo Admin', icon: UserPlus },
                      { id: 'list', label: 'Equipo de Gestión', icon: Users },
                      { id: 'dates', label: 'Cronograma', icon: CalendarDays }
                    ].map(tab => (
                      <Button 
                        key={tab.id}
                        variant="ghost" 
                        onClick={() => setAdminPlusTab(tab.id as any)}
                        className={cn(
                          "justify-start h-14 rounded-2xl font-bold px-6 gap-4 hover:bg-white/10 text-white",
                          adminPlusTab === tab.id && "bg-white/10 text-accent"
                        )}
                      >
                        <tab.icon className="h-5 w-5" />
                        {tab.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex-1 bg-white p-10 overflow-auto">
                    {adminPlusTab === 'new' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 max-w-lg mx-auto">
                        <div>
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Registrar Administrador</h3>
                          <p className="text-muted-foreground font-medium">Otorga permisos mediante el UID de Firebase.</p>
                        </div>
                        <form onSubmit={handleAddAdmin} className="space-y-6 pb-10">
                          <div className="grid gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">UID del Usuario (Firebase)</Label>
                                <Button 
                                  type="button" 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={generateRandomUid}
                                  className="h-6 px-2 text-[10px] font-black uppercase text-accent hover:bg-accent/10 rounded-md flex items-center gap-1"
                                >
                                  <Sparkles className="h-3 w-3" /> (generar UID automático)
                                </Button>
                              </div>
                              <input 
                                placeholder="Copia el UID desde la consola de Auth" 
                                className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm" 
                                value={newAdmin.uid}
                                onChange={e => setNewAdmin({...newAdmin, uid: e.target.value})}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Nombre y apellido completo</Label>
                              <input 
                                placeholder="Ej: Juan Perez" 
                                className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm" 
                                value={newAdmin.name}
                                onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Cédula</Label>
                                <input 
                                  placeholder="27123456" 
                                  className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                  value={newAdmin.cedula}
                                  onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value})}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Teléfono</Label>
                                <div className="relative">
                                  <input 
                                    placeholder="04121234567" 
                                    className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-10"
                                    value={newAdmin.phone}
                                    onChange={e => setNewAdmin({...newAdmin, phone: e.target.value})}
                                  />
                                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Correo Institucional</Label>
                              <input 
                                placeholder="admin@uptjaa.edu.ve" 
                                className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                value={newAdmin.email}
                                onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Contraseña (Mínimo 6 dígitos)</Label>
                                <div className="relative">
                                  <input 
                                    type="password"
                                    placeholder="••••••••" 
                                    className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-10"
                                    value={newAdmin.password}
                                    onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                                  />
                                  <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Confirmar Contraseña</Label>
                                <div className="relative">
                                  <input 
                                    type="password"
                                    placeholder="••••••••" 
                                    className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-10"
                                    value={newAdmin.confirmPassword}
                                    onChange={e => setNewAdmin({...newAdmin, confirmPassword: e.target.value})}
                                  />
                                  <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                </div>
                              </div>
                            </div>
                          </div>
                          <Button type="submit" className="w-full h-14 rounded-2xl font-black text-lg bg-accent text-white shadow-xl mt-6">
                            Guardar Permisos de Admin
                          </Button>
                        </form>
                      </div>
                    )}
                    {adminPlusTab === 'list' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div className="text-center">
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Equipo de Gestión</h3>
                          <p className="text-muted-foreground font-medium">Lista oficial de administradores en Firestore.</p>
                        </div>
                        <ScrollArea className="h-[500px] rounded-3xl p-2 md:p-4 border bg-gray-50/30">
                          <div className="space-y-4 max-w-2xl mx-auto">
                            {admins?.map((admin) => (
                              <Collapsible key={admin.id} className="w-full">
                                <CollapsibleTrigger asChild>
                                  <div className="p-4 md:p-6 bg-white rounded-2xl border flex items-center justify-between gap-4 group shadow-sm overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-4 min-w-0">
                                      <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl bg-blue-100 flex-shrink-0 flex items-center justify-center text-primary font-black group-data-[state=open]:bg-primary group-data-[state=open]:text-white transition-colors">
                                        {admin.name?.charAt(0)}
                                      </div>
                                      <p className="font-black text-primary truncate text-lg">{admin.name}</p>
                                    </div>
                                    <ChevronDown className="h-5 w-5 text-muted-foreground group-data-[state=open]:rotate-180 transition-transform" />
                                  </div>
                                </CollapsibleTrigger>
                                <CollapsibleContent className="animate-in fade-in slide-in-from-top-2">
                                  <div className="mx-4 mb-4 mt-2 p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-4">
                                    <div className="flex items-center gap-3">
                                      <Key className="h-4 w-4 text-accent" />
                                      <div className="min-w-0">
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">UID Único</p>
                                        <p className="text-xs font-bold text-primary truncate">{admin.id}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <Mail className="h-4 w-4 text-accent" />
                                      <div className="min-w-0">
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Correo Institucional</p>
                                        <p className="text-xs font-bold text-primary truncate">{admin.email}</p>
                                      </div>
                                    </div>
                                    {admin.phone && (
                                      <div className="flex items-center gap-3">
                                        <Phone className="h-4 w-4 text-accent" />
                                        <div className="min-w-0">
                                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Teléfono</p>
                                          <p className="text-xs font-bold text-primary truncate">{admin.phone}</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </CollapsibleContent>
                              </Collapsible>
                            ))}
                            {(!admins || admins.length === 0) && (
                              <p className="text-center py-24 text-muted-foreground italic font-medium">No hay administradores registrados.</p>
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                    {adminPlusTab === 'dates' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div className="text-center">
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Cronograma de Ingreso</h3>
                          <p className="text-muted-foreground font-medium">Define las fechas de preinscripción digital.</p>
                        </div>
                        <div className="p-4 md:p-8 bg-blue-50/50 rounded-[2.5rem] border-2 border-dashed border-blue-200 max-w-md mx-auto">
                          <div className="flex flex-col items-center gap-6">
                            <div className="bg-white p-4 md:p-6 rounded-[2rem] shadow-2xl border border-blue-100 w-full flex justify-center">
                              <CalendarUI
                                mode="range"
                                selected={{ from: enrollmentRange.from, to: enrollmentRange.to }}
                                onSelect={(range) => setEnrollmentRange({ from: range?.from, to: range?.to })}
                                locale={es}
                                className="rounded-xl"
                              />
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
                <CardDescription className="text-base font-medium">Lista de registros oficiales</CardDescription>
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
            </DialogHeader>
            <ScrollArea className="flex-1 p-10 bg-white">
              {selectedRegistration && (
              <div className="grid gap-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-[#F8FAFC] rounded-[2rem] border-2 border-transparent hover:border-accent/10 transition-all group">
                    <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-[0.2em] mb-2 block">Identificación</Label>
                    <div className="flex items-center gap-3 font-black text-2xl text-primary">
                      <IdCard className="h-6 w-6 text-accent" />
                      {selectedRegistration?.applicationCedulaNumber}
                    </div>
                  </div>
                   <div className="p-6 bg-accent/5 rounded-[2rem] border-2 border-accent/20 group">
                    <Label className="text-accent text-[10px] uppercase font-black tracking-[0.2em] mb-2 block">Estado Actual</Label>
                    <Badge className="font-black uppercase tracking-widest bg-accent text-primary h-10 px-6 rounded-xl">{selectedRegistration?.status}</Badge>
                  </div>
                </div>

                <div className="p-8 bg-[#284D99] rounded-[2.5rem] shadow-xl text-white">
                  <Label className="text-accent text-[10px] uppercase font-black tracking-[0.3em] mb-3 block">Programa Nacional de Formación (PNF)</Label>
                  <div className="flex items-center gap-5 font-black text-4xl tracking-tighter">
                    <BookOpen className="h-10 w-10 text-accent" />
                    {selectedRegistration?.careerName}
                  </div>
                </div>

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
                <Button className="bg-blue-600 hover:bg-blue-700 font-black h-16 px-10 rounded-2xl text-lg" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>
                  <CheckCircle2 className="mr-3 h-6 w-6" /> Aprobar Expediente
                </Button>
                <Button variant="outline" className="border-red-100 bg-white text-red-600 hover:bg-red-50 font-black h-16 px-10 rounded-2xl text-lg" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>
                  <X className="mr-3 h-6 w-6" /> Rechazar
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
          <DialogContent className="w-screen h-screen p-0 border-none bg-black/98 shadow-none overflow-hidden flex items-center justify-center">
            <DialogTitle className="sr-only">Ampliación de {zoomedDoc?.title}</DialogTitle>
            <div className="relative w-full h-full flex items-center justify-center">
              {zoomedDoc && <div className="relative w-full h-full p-20"><Image src={zoomedDoc.url} alt={zoomedDoc.title} fill sizes="100vw" className="object-contain" priority/></div>}
              <Button variant="ghost" size="icon" className="absolute top-10 right-10 text-white/50 hover:text-white z-50 h-20 w-20 rounded-full" onClick={() => setIsZoomOpen(false)}><X className="h-10 w-10" /></Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
