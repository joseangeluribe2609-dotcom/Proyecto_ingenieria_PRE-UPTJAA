"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar as CalendarIcon, TrendingUp, MoreVertical, ShieldAlert, UserPlus, IdCard, Eye, EyeOff, Clock, CheckCircle2, Trash2, FileSearch, BookOpen, ChevronDown, Mail, Phone, Lock, Sparkles, Database, Settings2, CalendarDays, Key, PieChart as PieChartIcon, MessageSquare, X, Loader2, ImageIcon, MapPin, User, Search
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  
  const adminDocRef = useMemoFirebase(() => user ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const studentDocRef = useMemoFirebase(() => user ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const registrationsQuery = useMemoFirebase(() => query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")), [db]);
  const { data: registrations, isLoading: loadingRegs } = useCollection(registrationsQuery);
  
  const adminsQuery = useMemoFirebase(() => query(collection(db, "roles_admin")), [db]);
  const { data: admins } = useCollection(adminsQuery);

  const uniqueAdmins = useMemo(() => {
    if (!admins) return [];
    const seen = new Set();
    return admins.filter(admin => {
      const uniqueKey = (admin.cedula || admin.email || admin.id).toString().toLowerCase().trim();
      if (seen.has(uniqueKey)) return false;
      seen.add(uniqueKey);
      return true;
    });
  }, [admins]);

  const settingsRef = useMemoFirebase(() => doc(db, "appSettings", "enrollment"), [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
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
  
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);

  const [enrollmentRange, setEnrollmentRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);
  const [appointmentMonth, setAppointmentMonth] = useState<Date>(new Date());
  const [manualDateSearch, setManualDateSearch] = useState("");

  useEffect(() => {
    if (!isUserLoading && !loadingRole && !loadingStudent) {
      if (!user) {
        setIsAuthorized(false);
        router.push("/login");
        return;
      }

      const userCedula = studentProfile?.cedulaNumber?.split('-')[1] || studentProfile?.cedulaNumber;
      
      const hasAdminRole = !!adminRole;
      const isMasterAdmin = userCedula === "31964109" || ADMIN_CEDULAS.includes(userCedula);

      if (hasAdminRole || isMasterAdmin) {
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
        const timer = setTimeout(() => router.push("/dashboard"), 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [user, isUserLoading, adminRole, loadingRole, studentProfile, loadingStudent, router]);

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
      const d = selectedRegistration.appointmentDate ? new Date(selectedRegistration.appointmentDate) : undefined;
      setAppointmentDate(d);
      setManualDateSearch(d ? format(d, "dd/MM/yyyy") : "");
      if (d) setAppointmentMonth(d);
    }
  }, [selectedRegistration]);

  const handleManualDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 8) value = value.slice(0, 8);
    
    let formatted = value;
    if (value.length > 2) formatted = value.slice(0, 2) + "/" + value.slice(2);
    if (value.length > 4) formatted = formatted.slice(0, 5) + "/" + formatted.slice(5);
    
    setManualDateSearch(formatted);

    if (value.length === 8) {
      const day = parseInt(value.slice(0, 2));
      const month = parseInt(value.slice(2, 4)) - 1;
      const year = parseInt(value.slice(4, 8));
      const newDate = new Date(year, month, day);
      
      if (!isNaN(newDate.getTime()) && year >= 1900 && year <= 2100) {
        setAppointmentDate(newDate);
        setAppointmentMonth(newDate);
      }
    }
  };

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
        breakdown: data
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
    toast({ title: "ID Generado", description: "Identificador temporal creado." });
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
    toast({ variant: "destructive", title: "Registro Eliminar", description: "La solicitud ha sido removida." });
    setIsExpedienteOpen(false);
  };

  const handleDeleteAdmin = (id: string, name: string) => {
    deleteDocumentNonBlocking(doc(db, "roles_admin", id));
    toast({ variant: "destructive", title: "Administrador Eliminado", description: `Permisos revocados.` });
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.uid || !newAdmin.name || !newAdmin.email || !newAdmin.cedula) {
       toast({ variant: "destructive", title: "Faltan datos", description: "Todos los campos son obligatorios." });
       return;
    }

    if (newAdmin.password !== newAdmin.confirmPassword) {
      toast({ variant: "destructive", title: "Error", description: "Las contraseñas no coinciden." });
      return;
    }

    const adminRef = doc(db, "roles_admin", newAdmin.uid);
    const { confirmPassword, ...adminDataToSave } = newAdmin;
    const fullCedula = `${newAdmin.nationality}-${newAdmin.cedula}`;
    
    setDocumentNonBlocking(adminRef, {
      ...adminDataToSave,
      email: newAdmin.email.toLowerCase().trim(),
      cedula: fullCedula,
      role: "admin",
      createdAt: new Date().toISOString()
    }, { merge: true });
    
    toast({ title: "Admin Registrado", description: `${newAdmin.name} ha sido añadido al equipo.` });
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
      toast({ variant: "destructive", title: "Error", description: "Selecciona el rango de fechas." });
      return;
    }
    setDocumentNonBlocking(settingsRef, {
      startDate: enrollmentRange.from.toISOString(),
      endDate: enrollmentRange.to.toISOString()
    }, { merge: true });
    toast({ title: "Fechas Actualizadas", description: "El calendario global ha sido modificado." });
  };

  const handleViewExpediente = (reg: any) => {
    setSelectedRegistration(reg);
    setIsExpedienteOpen(true);
  };

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-white">
        <ShieldAlert className="h-20 w-20 text-destructive mb-6" />
        <h1 className="text-3xl font-bold text-primary mb-2">Acceso Denegado</h1>
        <p className="text-muted-foreground mb-6">No tienes privilegios administrativos. Contacta al soporte técnico.</p>
        <p className="text-sm text-muted-foreground animate-pulse">Redirigiendo...</p>
      </div>
    );
  }

  if (isUserLoading || loadingRole || loadingStudent || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-6 py-10">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-[#284D99] tracking-tight mb-1">Panel de Admisiones</h1>
            <p className="text-[#284D99]/60 font-medium text-lg">Control de nuevos ingresos - UPTJAA</p>
          </div>
          <div className="flex gap-3">
            <Dialog open={isAdminPlusOpen} onOpenChange={setIsAdminPlusOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-8 rounded-xl shadow-lg flex items-center gap-2">
                  <Settings2 className="h-5 w-5 text-accent" />
                  Admin+
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
                <DialogTitle className="sr-only">Gestión Avanzada</DialogTitle>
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
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 max-w-2xl mx-auto">
                        <div>
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Registrar Administrador</h3>
                          <p className="text-muted-foreground font-medium text-sm leading-relaxed">
                            Esta pestaña está diseñada para crear a los administradores del sistema. Estos podrán entrar y salir del panel cuando quieran, usando la cédula y la contraseña que ellos mismos elijan.
                          </p>
                        </div>
                        <form onSubmit={handleAddAdmin} className="space-y-6 pb-10">
                          <div className="grid gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">ID del Sistema</Label>
                                <Button 
                                  type="button" 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={generateRandomUid}
                                  className="h-6 px-2 text-[10px] font-black uppercase text-accent hover:bg-accent/10 rounded-md flex items-center gap-1"
                                >
                                  <Sparkles className="h-3 w-3" /> (generar ID automático)
                                </Button>
                              </div>
                              <Input 
                                placeholder="ID de identificación del administrador" 
                                className="h-12 rounded-xl" 
                                value={newAdmin.uid}
                                onChange={e => setNewAdmin({...newAdmin, uid: e.target.value})}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Nombre completo</Label>
                              <Input 
                                placeholder="Ej: Juan Perez" 
                                className="h-12 rounded-xl" 
                                value={newAdmin.name}
                                onChange={e => setNewAdmin({...newAdmin, name: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Cédula</Label>
                                <div className="flex gap-2">
                                  <Select value={newAdmin.nationality} onValueChange={v => setNewAdmin({...newAdmin, nationality: v})}>
                                    <SelectTrigger className="w-[70px] h-12 rounded-xl">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="V">V</SelectItem>
                                      <SelectItem value="E">E</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Input 
                                    placeholder="27123456" 
                                    className="h-12 rounded-xl"
                                    value={newAdmin.cedula}
                                    onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value})}
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Teléfono</Label>
                                <Input 
                                  placeholder="04121234567" 
                                  className="h-12 rounded-xl"
                                  value={newAdmin.phone}
                                  onChange={e => setNewAdmin({...newAdmin, phone: e.target.value})}
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Correo Electrónico</Label>
                              <Input 
                                type="email"
                                placeholder="admin@uptjaa.edu.ve" 
                                className="h-12 rounded-xl"
                                value={newAdmin.email}
                                onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-6 mt-4">
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Contraseña</Label>
                                <div className="relative">
                                  <Input 
                                    type={showAdminPassword ? "text" : "password"}
                                    placeholder="••••••••" 
                                    className="h-12 rounded-xl pr-10"
                                    value={newAdmin.password}
                                    onChange={e => setNewAdmin({...newAdmin, password: e.target.value})}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                                    className="absolute right-3 top-3.5 text-muted-foreground"
                                  >
                                    {showAdminPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                  </button>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className="font-black text-xs uppercase tracking-widest text-muted-foreground">Confirmar Contraseña</Label>
                                <div className="relative">
                                  <Input 
                                    type={showAdminConfirmPassword ? "text" : "password"}
                                    placeholder="••••••••" 
                                    className="h-12 rounded-xl pr-10"
                                    value={newAdmin.confirmPassword}
                                    onChange={e => setNewAdmin({...newAdmin, confirmPassword: e.target.value})}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowAdminConfirmPassword(!showAdminConfirmPassword)}
                                    className="absolute right-3 top-3.5 text-muted-foreground"
                                  >
                                    {showAdminConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                          <Button type="submit" className="w-full h-14 rounded-2xl font-black text-lg bg-accent text-white shadow-xl mt-8">
                            Guardar Permisos de Admin
                          </Button>
                        </form>
                      </div>
                    )}
                    {adminPlusTab === 'list' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div className="text-center">
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Equipo de Gestión</h3>
                          <p className="text-muted-foreground font-medium">Lista de administradores autorizados.</p>
                        </div>
                        <ScrollArea className="h-[500px] rounded-3xl p-4 border bg-gray-50/30">
                          <div className="space-y-4 max-w-2xl mx-auto">
                            {uniqueAdmins.map((admin) => (
                              <Collapsible key={admin.id} className="w-full">
                                <CollapsibleTrigger asChild>
                                  <div className="p-6 bg-white rounded-2xl border flex items-center justify-between group shadow-sm cursor-pointer hover:bg-gray-50">
                                    <div className="flex items-center gap-4">
                                      <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-primary font-black group-data-[state=open]:bg-primary group-data-[state=open]:text-white transition-colors">
                                        {admin.name?.charAt(0)}
                                      </div>
                                      <p className="font-black text-primary text-lg">{admin.name}</p>
                                    </div>
                                    <ChevronDown className="h-5 w-5 text-muted-foreground group-data-[state=open]:rotate-180 transition-transform" />
                                  </div>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                  <div className="mx-4 mb-4 mt-2 p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="flex items-center gap-3">
                                        <Mail className="h-4 w-4 text-accent" />
                                        <span className="text-[10px] font-black uppercase text-muted-foreground">Correo:</span>
                                        <p className="text-xs font-bold text-primary">{admin.email}</p>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <IdCard className="h-4 w-4 text-accent" />
                                        <span className="text-[10px] font-black uppercase text-muted-foreground">Cédula:</span>
                                        <p className="text-xs font-bold text-primary">{admin.cedula}</p>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <Phone className="h-4 w-4 text-accent" />
                                        <span className="text-[10px] font-black uppercase text-muted-foreground">Teléfono:</span>
                                        <p className="text-xs font-bold text-primary">{admin.phone}</p>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <Lock className="h-4 w-4 text-accent" />
                                        <span className="text-[10px] font-black uppercase text-muted-foreground">Contraseña:</span>
                                        <p className="text-xs font-bold text-primary">{admin.password}</p>
                                      </div>
                                    </div>
                                    <div className="flex justify-end pt-4 border-t border-gray-100 mt-2">
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="text-destructive hover:bg-red-50 font-black gap-2 h-10 px-4 rounded-xl"
                                        onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                        Revocar Permisos
                                      </Button>
                                    </div>
                                  </div>
                                </CollapsibleContent>
                              </Collapsible>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                    {adminPlusTab === 'dates' && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                        <div className="text-center">
                          <h3 className="text-3xl font-black text-primary tracking-tighter mb-2">Cronograma Global</h3>
                          <p className="text-muted-foreground font-medium">Define las fechas para todo el sistema.</p>
                        </div>
                        <div className="p-8 bg-blue-50/50 rounded-[2.5rem] border-2 border-dashed border-blue-200 max-w-md mx-auto flex flex-col items-center gap-6">
                          <div className="bg-white p-6 rounded-[2rem] shadow-2xl border border-blue-100 w-full flex justify-center">
                            <CalendarUI
                              mode="range"
                              selected={{ from: enrollmentRange.from, to: enrollmentRange.to }}
                              onSelect={(range) => setEnrollmentRange({ from: range?.from, to: range?.to })}
                              locale={es}
                              className="rounded-xl"
                              captionLayout="dropdown"
                              startMonth={new Date(2024, 0)}
                              endMonth={new Date(2030, 11)}
                            />
                          </div>
                          <Button onClick={handleUpdateDates} className="w-full h-14 rounded-2xl font-black text-lg bg-primary text-white shadow-xl">
                            Actualizar Fechas
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" className="bg-white border-none shadow-md font-bold h-12 px-6 rounded-xl text-[#284D99]">
              Reporte
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { title: "TOTAL SOLICITUDES", value: stats.total, icon: Users, trend: "En tiempo real", color: "text-blue-600" },
            { title: "PREINSCRITOS HOY", value: stats.hoy, icon: FileText, trend: "Actualizado", color: "text-gray-500" },
            { title: "CITAS PROGRAMADAS", value: stats.citas, icon: CalendarIcon, trend: "Sin programar", color: "text-red-500" },
            { title: "TASA DE APROBACIÓN", value: `${stats.tasa}%`, icon: TrendingUp, trend: "Aspirantes aptos", color: "text-green-600" },
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-xl rounded-3xl p-6 bg-white overflow-hidden group hover:scale-[1.02] transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 rounded-2xl">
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
                <CardDescription className="text-base font-medium">Lista oficial de registros</CardDescription>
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
                    <TableCell colSpan={4} className="text-center py-24 text-muted-foreground font-medium italic">Sin registros.</TableCell>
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
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full">
                              <MoreVertical className="h-5 w-5 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 rounded-2xl shadow-2xl p-2">
                            <DropdownMenuItem onClick={() => handleViewExpediente(item)} className="rounded-xl h-11"><Eye className="mr-3 h-4 w-4" /> Ver expediente</DropdownMenuItem>
                            <DropdownMenuSeparator />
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
              <p className="text-[#284D99]/60 font-medium mb-8">Top solicitudes</p>
              
              <div className="space-y-8">
                {careerDistribution.length > 0 ? careerDistribution.map((career, i) => (
                  <div key={i} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="font-bold text-primary">{career.name}</span>
                      <span className="text-xs font-bold text-muted-foreground">{career.count}</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full bg-accent rounded-full transition-all duration-1000`} style={{ width: `${career.val}%` }} />
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground italic text-center py-10">Esperando datos...</p>
                )}
              </div>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] p-6 bg-primary text-white overflow-hidden relative group">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <Database className="h-6 w-6 text-accent" />
                  <span className="font-black uppercase text-xs tracking-widest text-accent">Sincronización</span>
                </div>
                <h4 className="text-xl font-bold mb-4">Base de Datos</h4>
                <p className="text-xs text-white/60 mb-6">Todos los registros están sincronizados en la nube de Firestore.</p>
                <Button variant="outline" className="bg-transparent border-white/20 hover:bg-white/10 text-white font-black rounded-xl w-full h-12">
                  Exportar Datos
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
          <DialogContent className="max-w-[850px] h-[90vh] p-0 overflow-y-auto flex flex-col rounded-[3rem] border-none shadow-2xl">
            <DialogHeader className="p-10 bg-primary text-white relative shrink-0">
              <div className="flex items-center gap-3 text-accent mb-4">
                <FileSearch className="h-6 w-6" />
                <span className="font-black uppercase tracking-widest text-xs">Expediente Oficial</span>
              </div>
              <DialogTitle className="text-5xl font-black tracking-tighter mb-2">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription className="text-white/70 font-bold text-lg">ID Solicitud: #{selectedRegistration?.id}</DialogDescription>
            </DialogHeader>
            <div className="flex-1 p-10 bg-white">
              {selectedRegistration && (
              <div className="grid gap-8 pb-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-8 bg-primary rounded-[2.5rem] text-white col-span-1">
                    <Label className="text-accent text-[10px] uppercase font-black tracking-widest mb-3 block">PNF Seleccionado</Label>
                    <div className="flex items-center gap-5 font-black text-3xl tracking-tighter">
                      <BookOpen className="h-8 w-8 text-accent" />
                      {selectedRegistration?.careerName}
                    </div>
                  </div>
                  <div className="p-8 bg-accent/5 rounded-[2.5rem] border border-accent/20 flex flex-col justify-center items-center text-center">
                    <Label className="text-accent text-[10px] uppercase font-black tracking-widest mb-2 block">Estado Actual</Label>
                    <Badge className="font-black uppercase tracking-widest bg-accent text-primary h-10 px-8 rounded-xl text-lg">{selectedRegistration?.status}</Badge>
                  </div>
                </div>

                <div className="space-y-12 py-10">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 text-primary">
                        <User className="h-6 w-6 text-accent" />
                        <h4 className="font-black uppercase text-sm tracking-widest">Datos Personales</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Nombre</Label>
                          <div className="font-black text-lg text-primary uppercase">
                            {selectedRegistration?.applicationFirstName}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Apellido</Label>
                          <div className="font-black text-lg text-primary uppercase">
                            {selectedRegistration?.applicationLastName}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Identificación</Label>
                          <div className="flex items-center gap-2 font-black text-lg text-primary">
                            <IdCard className="h-5 w-5 text-accent" />
                            {selectedRegistration?.applicationCedulaNumber}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Género</Label>
                          <div className="font-black text-lg text-primary">
                            {selectedRegistration?.applicationGender}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Fecha Nacimiento</Label>
                          <div className="font-black text-lg text-primary">
                            {selectedRegistration?.applicationBirthDate ? format(new Date(selectedRegistration.applicationBirthDate), 'dd/MM/yyyy') : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center gap-3 text-primary">
                        <Phone className="h-6 w-6 text-accent" />
                        <h4 className="font-black uppercase text-sm tracking-widest">Contacto y Ubicación</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Teléfono de Contacto</Label>
                          <div className="flex items-center gap-2 font-black text-lg text-primary">
                            <Phone className="h-5 w-5 text-accent" />
                            {selectedRegistration?.applicationPhoneNumber}
                          </div>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border">
                          <Label className="text-muted-foreground text-[10px] uppercase font-black tracking-widest mb-1 block">Dirección de Habitación</Label>
                          <div className="flex items-start gap-2 font-bold text-sm text-primary leading-tight">
                            <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                            {selectedRegistration?.applicationAddress}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center gap-3 text-primary">
                        <ImageIcon className="h-6 w-6 text-accent" />
                        <h4 className="font-black uppercase text-sm tracking-widest">Documentación Digital</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                          { label: "Notas Certificadas", url: selectedRegistration.notasCertificadasUrl },
                          { label: "Certificado OPSU", url: selectedRegistration.opsuCertificateUrl },
                          { label: "Certificado Convenio", url: selectedRegistration.convenioCertificateUrl },
                          { label: "Certificado Equivalencia", url: selectedRegistration.equivalenciaCertificateUrl },
                        ].map((doc, idx) => doc.url ? (
                          <div key={idx} className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-dashed hover:border-accent/40 transition-colors">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{doc.label}</p>
                            <div className="relative h-48 rounded-xl overflow-hidden border bg-white group cursor-zoom-in" onClick={() => window.open(doc.url, '_blank')}>
                              <Image src={doc.url} alt={doc.label} fill className="object-contain group-hover:scale-105 transition-transform" />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                <Eye className="text-white opacity-0 group-hover:opacity-100 h-8 w-8" />
                              </div>
                            </div>
                          </div>
                        ) : null)}
                      </div>
                    </div>
                </div>

                <div className="p-8 bg-gray-50 rounded-[3rem] border-2 border-dashed space-y-8">
                  <div className="flex items-center gap-3 text-primary">
                    <MessageSquare className="h-6 w-6 text-accent" />
                    <h4 className="font-black uppercase text-sm tracking-widest">Gestión Administrativa</h4>
                  </div>
                  
                  <div className="grid md:grid-cols-1 gap-8">
                    <div className="space-y-2">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Notas / Observaciones</Label>
                      <Textarea 
                        placeholder="Escriba aquí correcciones o notas internas..." 
                        className="min-h-[120px] rounded-2xl bg-white border-2 focus-visible:ring-accent"
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Fecha de Cita Presencial</Label>
                      <div className="bg-white p-6 rounded-2xl border-2 flex flex-col gap-4">
                        <div className="relative">
                          <input 
                            placeholder="Buscar fecha (Ej: 15/05/2026)"
                            className="flex h-11 w-full rounded-xl border-dashed border-2 bg-background px-3 py-2 pl-10 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-sm"
                            value={manualDateSearch}
                            onChange={handleManualDateChange}
                          />
                          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex justify-center bg-gray-50/50 rounded-xl p-4 border border-dashed w-full">
                          <CalendarUI
                            mode="single"
                            selected={appointmentDate}
                            onSelect={(d) => {
                              setAppointmentDate(d);
                              if (d) setManualDateSearch(format(d, "dd/MM/yyyy"));
                            }}
                            month={appointmentMonth}
                            onMonthChange={setAppointmentMonth}
                            locale={es}
                            className="rounded-xl w-full"
                            captionLayout="dropdown"
                            startMonth={new Date(2024, 0)}
                            endMonth={new Date(2030, 11)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleSaveExpedienteInfo} className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl transition-all shadow-lg">
                    Guardar Cambios en Gestión
                  </Button>
                </div>
              </div>
              )}
            </div>
            <DialogFooter className="p-10 border-t bg-[#F8FAFC] flex gap-4 justify-end shrink-0">
              <Button className="bg-blue-600 hover:bg-blue-700 font-black h-14 px-10 rounded-2xl shadow-xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>
                Aprobar Solicitud
              </Button>
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 font-black h-14 px-10 rounded-2xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>
                Rechazar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
