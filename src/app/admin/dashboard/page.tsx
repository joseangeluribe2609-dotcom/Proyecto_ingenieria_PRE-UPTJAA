
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar as CalendarIcon, TrendingUp, Eye, User, MessageSquare, Loader2, BookOpen, RefreshCw, PieChart as PieChartIcon, BarChart3, MapPin, Mail, Phone, Home, Settings2, Save, AlertTriangle, UserPlus, Trash2, ChevronDown, IdCard, Lock
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, useDoc, useUser, setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, orderBy, where, getDocs } from "firebase/firestore";
import { isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList
} from 'recharts';
import { format } from "date-fns";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const COLORS = ['#284D99', '#4DCEE5', '#F59E0B', '#EF4444', '#10B981', '#6366F1', '#EC4899', '#8B5CF6', '#F97316'];

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isClient, setIsClient] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const registrationsQuery = useMemoFirebase(() => db ? query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")) : null, [db]);
  const { data: registrations, isLoading: loadingRegs } = useCollection(registrationsQuery);

  const adminsQuery = useMemoFirebase(() => db ? query(collection(db, "roles_admin")) : null, [db]);
  const { data: adminList } = useCollection(adminsQuery);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [selectedAdminDetail, setSelectedAdminDetail] = useState<any>(null);

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);
  const [appointmentMonth, setAppointmentMonth] = useState<Date | undefined>(undefined);

  // Estados para Admin+ (Fechas)
  const [globalStart, setGlobalStart] = useState<Date | undefined>(undefined);
  const [globalEnd, setGlobalEnd] = useState<Date | undefined>(undefined);
  const [savingSettings, setSavingSettings] = useState(false);

  // Estados para Registro de Admin
  const [newAdmin, setNewAdmin] = useState({
    name: "",
    lastname: "",
    phone: "",
    email: "",
    cedula: "",
    password: "",
    confirmPassword: "",
    nationality: "V"
  });
  const [registeringAdmin, setRegisteringAdmin] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (globalSettings) {
      if (globalSettings.startDate) setGlobalStart(new Date(globalSettings.startDate));
      if (globalSettings.endDate) setGlobalEnd(new Date(globalSettings.endDate));
    }
  }, [globalSettings]);

  const handleFullReset = () => {
    window.location.reload();
  };

  const isSuperAdmin = useMemo(() => {
    const userCedula = studentProfile?.cedulaNumber?.split('-')[1] || studentProfile?.cedulaNumber;
    return userCedula === "31964109" || adminRole?.isSuperior;
  }, [studentProfile, adminRole]);

  useEffect(() => {
    if (isClient && !isUserLoading && !loadingRole && !loadingStudent) {
      if (!user) {
        router.push("/login");
        return;
      }
      if (adminRole || isSuperAdmin) {
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
        router.push("/dashboard");
      }
    }
  }, [isClient, user, isUserLoading, adminRole, isSuperAdmin, loadingRole, loadingStudent, router]);

  useEffect(() => {
    if (selectedRegistration) {
      setAdminNotes(selectedRegistration.notes || "");
      const d = selectedRegistration.appointmentDate ? new Date(selectedRegistration.appointmentDate) : undefined;
      setAppointmentDate(d);
      if (d) setAppointmentMonth(d);
      else setAppointmentMonth(new Date());
    }
  }, [selectedRegistration]);

  const stats = useMemo(() => {
    if (!registrations) return { total: 0, hoy: 0, citas: 0, tasa: 0 };
    const total = registrations.length;
    const hoy = registrations.filter(r => r.submissionDateTime && isToday(new Date(r.submissionDateTime))).length;
    const aprobados = registrations.filter(r => r.status === 'Aprobado').length;
    return { total, hoy, citas: registrations.filter(r => !!r.appointmentDate).length, tasa: total > 0 ? Math.round((aprobados / total) * 100) : 0 };
  }, [registrations]);

  const chartData = useMemo(() => {
    if (!registrations) return { ingreso: [], zonas: [], carreras: [] };

    let opsu = 0, convenio = 0, equivalencia = 0;
    registrations.forEach(r => {
      if (r.opsuCertificateUrl) opsu++;
      else if (r.convenioCertificateUrl) convenio++;
      else if (r.equivalenciaCertificateUrl) equivalencia++;
    });

    const ingreso = [
      { name: 'OPSU', value: opsu },
      { name: 'Convenio', value: convenio },
      { name: 'Equivalencia', value: equivalencia }
    ].filter(item => item.value > 0);

    const locations = {
      "barcelona": 0, "guanta": 0, "lecheria": 0, "el tigre": 0, "anaco": 0,
      "cantaura": 0, "puerto piritu": 0, "san jose de guanipa": 0, "otros": 0
    };

    registrations.forEach(r => {
      const addr = (r.applicationAddress || "").toLowerCase();
      let found = false;
      Object.keys(locations).forEach(city => {
        if (city !== "otros" && addr.includes(city)) {
          locations[city as keyof typeof locations]++;
          found = true;
        }
      });
      if (!found) locations["otros"]++;
    });

    const zonas = [
      { name: 'Barcelona', total: locations["barcelona"] },
      { name: 'Guanta', total: locations["guanta"] },
      { name: 'Lechería', total: locations["lecheria"] },
      { name: 'El Tigre', total: locations["el tigre"] },
      { name: 'Anaco', total: locations["anaco"] },
      { name: 'Cantaura', total: locations["cantaura"] },
      { name: 'Puerto Píritu', total: locations["puerto piritu"] },
      { name: 'Guanipa', total: locations["san jose de guanipa"] },
      { name: 'Otros Estados', total: locations["otros"] }
    ].filter(z => z.total > 0);

    const careerCounts: Record<string, number> = {};
    registrations.forEach(r => {
      if (r.careerName) {
        careerCounts[r.careerName] = (careerCounts[r.careerName] || 0) + 1;
      }
    });

    const carreras = Object.entries(careerCounts).map(([name, total]) => ({ name, total }));

    return { ingreso, zonas, carreras };
  }, [registrations]);

  const handleUpdateStatus = (id: string, newStatus: string) => {
    if (!db) return;
    updateDocumentNonBlocking(doc(db, "preRegistrations", id), { 
      status: newStatus,
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null
    });
    toast({ title: "Estado Actualizado", description: `La solicitud es ahora ${newStatus}.` });
    setIsExpedienteOpen(false);
  };

  const handleSaveExpediente = () => {
    if (!selectedRegistration || !db) return;
    updateDocumentNonBlocking(doc(db, "preRegistrations", selectedRegistration.id), { 
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null
    });
    toast({ title: "Guardado", description: "Expediente actualizado correctamente." });
  };

  const handleSaveGlobalSettings = () => {
    if (!db || !globalStart || !globalEnd) {
      toast({ variant: "destructive", title: "Datos Incompletos", description: "Debes seleccionar ambas fechas." });
      return;
    }
    setSavingSettings(true);
    setDocumentNonBlocking(doc(db, "appSettings", "enrollment"), {
      startDate: globalStart.toISOString(),
      endDate: globalEnd.toISOString(),
      updatedBy: user?.uid,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    setTimeout(() => {
      setSavingSettings(false);
      toast({ title: "Admin+ Configurado", description: "Las fechas globales han sido actualizadas exitosamente." });
    }, 1000);
  };

  const handleRegisterNewAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    if (newAdmin.password !== newAdmin.confirmPassword) {
      toast({ variant: "destructive", title: "Error", description: "Las contraseñas no coinciden." });
      return;
    }

    if (newAdmin.password.length < 6) {
      toast({ variant: "destructive", title: "Contraseña Corta", description: "La contraseña debe tener al menos 6 dígitos." });
      return;
    }

    setRegisteringAdmin(true);

    try {
      const adminsRef = collection(db, "roles_admin");
      const currentAdmins = await getDocs(adminsRef);

      if (currentAdmins.size >= 5) {
        toast({ 
          variant: "destructive", 
          title: "Límite Alcanzado", 
          description: "Ya existen 5 administradores en el sistema. No se permiten más opciones de admin." 
        });
        setRegisteringAdmin(false);
        return;
      }

      const adminId = Math.random().toString(36).substr(2, 9);
      const fullCedula = `${newAdmin.nationality}-${newAdmin.cedula}`;

      await setDocumentNonBlocking(doc(db, "roles_admin", adminId), {
        uid: adminId,
        name: newAdmin.name,
        lastname: newAdmin.lastname,
        fullName: `${newAdmin.name} ${newAdmin.lastname}`,
        phone: newAdmin.phone,
        email: newAdmin.email,
        cedula: fullCedula,
        password: newAdmin.password,
        role: "admin",
        createdAt: new Date().toISOString()
      }, { merge: true });

      toast({ title: "Registro Permanente", description: "Administrador añadido correctamente al sistema." });
      setNewAdmin({ name: "", lastname: "", phone: "", email: "", cedula: "", password: "", confirmPassword: "", nationality: "V" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo registrar al administrador." });
    } finally {
      setRegisteringAdmin(false);
    }
  };

  const handleDeleteAdmin = (adminId: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "roles_admin", adminId));
    toast({ title: "Admin Eliminado", description: "El acceso ha sido revocado permanentemente." });
    setSelectedAdminDetail(null);
  };

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-primary tracking-tight uppercase">Panel de Admisiones</h1>
            <p className="text-primary/60 font-medium italic">Gestión Institucional UPTJAA</p>
          </div>
          <Button 
            onClick={handleFullReset}
            className="bg-accent text-white font-black h-14 px-8 rounded-xl shadow-xl flex items-center gap-3 border-b-4 border-accent-foreground/20 hover:scale-105 transition-all"
          >
            <RefreshCw className="h-6 w-6" />
            SINCRONIZAR SISTEMA
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { title: "TOTAL ASPIRANTES", value: stats.total, icon: Users, color: "text-blue-600" },
            { title: "REGISTROS HOY", value: stats.hoy, icon: FileText, color: "text-gray-500" },
            { title: "CITAS ASIGNADAS", value: stats.citas, icon: CalendarIcon, color: "text-red-500" },
            { title: "TASA APROBACIÓN", value: `${stats.tasa}%`, icon: TrendingUp, color: "text-green-600" },
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-xl rounded-[2rem] p-6 bg-white">
              <div className="p-3 bg-blue-50 rounded-xl w-fit mb-4"><stat.icon className="h-6 w-6 text-primary" /></div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.title}</p>
              <p className="text-4xl font-black text-primary">{stat.value}</p>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="list" className="space-y-10">
          <TabsList className="bg-white/50 backdrop-blur p-1 rounded-2xl border w-fit">
            <TabsTrigger value="list" className="rounded-xl px-8 font-bold flex items-center gap-2">
              <Users className="h-4 w-4" /> Listado Aspirantes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-xl px-8 font-bold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Análisis de Datos
            </TabsTrigger>
            <TabsTrigger value="adminplus" className="rounded-xl px-8 font-bold flex items-center gap-2 bg-accent/10 text-accent data-[state=active]:bg-accent data-[state=active]:text-white">
              <Settings2 className="h-4 w-4" /> Admin+
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="p-8 border-b border-gray-100">
                <CardTitle className="text-2xl font-black text-primary uppercase">Aspirantes Registrados</CardTitle>
                <CardDescription>Lista completa de preinscripciones digitales</CardDescription>
              </CardHeader>
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow>
                    <TableHead className="px-8 font-bold">Aspirante</TableHead>
                    <TableHead className="font-bold">PNF</TableHead>
                    <TableHead className="font-bold">Estatus</TableHead>
                    <TableHead className="text-right px-8 font-bold">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registrations?.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group" onClick={() => { setSelectedRegistration(item); setIsExpedienteOpen(true); }}>
                      <TableCell className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-lg text-primary group-hover:text-accent transition-colors">
                            {item.applicationFirstName} {item.applicationLastName}
                          </span>
                          <span className="text-xs font-bold text-muted-foreground uppercase">{item.applicationCedulaNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-muted-foreground">
                        {item.careerName}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("rounded-full font-black text-[10px] uppercase", 
                          item.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                          item.status === 'Pendiente' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'
                        )}>{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-5 w-5 text-gray-400 group-hover:text-primary" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8">
                <CardHeader className="p-0 mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-50 rounded-lg text-primary"><PieChartIcon className="h-5 w-5" /></div>
                    <CardTitle className="text-xl font-black text-primary uppercase tracking-tight">Tipo de Ingreso</CardTitle>
                  </div>
                  <CardDescription>Distribución por modalidad</CardDescription>
                </CardHeader>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData.ingreso}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, value }) => {
                          const percentage = stats.total > 0 ? ((value / stats.total) * 100).toFixed(1) : 0;
                          return `${name}: ${percentage}%`;
                        }}
                      >
                        {chartData.ingreso.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8">
                <CardHeader className="p-0 mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-accent/10 rounded-lg text-accent"><MapPin className="h-5 w-5" /></div>
                    <CardTitle className="text-xl font-black text-primary uppercase tracking-tight">Procedencia Geográfica</CardTitle>
                  </div>
                  <CardDescription>Escaneo por ciudad en dirección</CardDescription>
                </CardHeader>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.zonas} layout="vertical" margin={{ left: 20, right: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 700 }} />
                      <RechartsTooltip />
                      <Bar dataKey="total" fill="#284D99" radius={[0, 10, 10, 0]}>
                        <LabelList dataKey="total" position="right" formatter={(v: number) => `${v} (${stats.total > 0 ? ((v/stats.total)*100).toFixed(1) : 0}%)`} style={{ fill: '#284D99', fontSize: 10, fontWeight: 'bold' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="md:col-span-2 border-none shadow-xl rounded-[2.5rem] bg-white p-8">
                <CardHeader className="p-0 mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-red-50 rounded-lg text-red-600"><BarChart3 className="h-5 w-5" /></div>
                    <CardTitle className="text-xl font-black text-primary uppercase tracking-tight">Inscritos por PNF</CardTitle>
                  </div>
                </CardHeader>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.carreras}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} />
                      <RechartsTooltip />
                      <Bar dataKey="total" fill="#4DCEE5" radius={[10, 10, 0, 0]}>
                        <LabelList dataKey="total" position="top" style={{ fontSize: 10, fontWeight: 'bold' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="adminplus">
            <div className="grid md:grid-cols-2 gap-10">
              {/* Parte 1: Registro de Nuevos Admin */}
              <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-10 space-y-8">
                <div>
                  <h3 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                    <UserPlus className="h-10 w-10 text-accent" />
                    Nuevo Administrador
                  </h3>
                  <p className="text-muted-foreground font-medium">Máximo 5 administradores permanentes en el sistema.</p>
                </div>

                <form onSubmit={handleRegisterNewAdmin} className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Nombre</Label>
                    <Input required placeholder="Ej: Juan" value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Apellido</Label>
                    <Input required placeholder="Ej: Perez" value={newAdmin.lastname} onChange={e => setNewAdmin({...newAdmin, lastname: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Teléfono</Label>
                    <Input required placeholder="0412..." value={newAdmin.phone} onChange={e => setNewAdmin({...newAdmin, phone: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Cédula</Label>
                    <div className="flex gap-2">
                      <Select value={newAdmin.nationality} onValueChange={v => setNewAdmin({...newAdmin, nationality: v})}>
                        <SelectTrigger className="w-20 h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="V">V</SelectItem>
                          <SelectItem value="E">E</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input required placeholder="31..." value={newAdmin.cedula} onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value})} className="h-12 rounded-xl flex-1" />
                    </div>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Correo Electrónico</Label>
                    <Input required type="email" placeholder="admin@uptjaa.edu.ve" value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Contraseña (6 dígitos)</Label>
                    <Input required type="password" placeholder="••••••" value={newAdmin.password} onChange={e => setNewAdmin({...newAdmin, password: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Repetir Contraseña</Label>
                    <Input required type="password" placeholder="••••••" value={newAdmin.confirmPassword} onChange={e => setNewAdmin({...newAdmin, confirmPassword: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <Button disabled={registeringAdmin} type="submit" className="col-span-2 h-16 bg-primary text-white font-black text-lg rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                    {registeringAdmin ? <Loader2 className="animate-spin h-6 w-6" /> : "REGISTRAR ADMINISTRADOR"}
                  </Button>
                </form>
              </Card>

              <div className="space-y-10">
                {/* Parte 2: Listado de Admins */}
                <Card className="border-none shadow-xl rounded-[3rem] bg-white p-10">
                  <h3 className="text-2xl font-black text-primary uppercase tracking-tighter mb-6 flex items-center gap-3">
                    <Users className="h-8 w-8 text-accent" />
                    Equipo Administrativo ({adminList?.length || 0}/5)
                  </h3>
                  <div className="space-y-4">
                    {adminList?.map((admin) => (
                      <div key={admin.id} className="group relative">
                        <div 
                          onClick={() => setSelectedAdminDetail(admin)}
                          className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl border-2 border-transparent hover:border-accent cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center font-black text-accent text-xl">
                              {admin.name[0]}
                            </div>
                            <div>
                              <p className="font-black text-primary text-lg leading-none">{admin.name} {admin.lastname}</p>
                              <p className="text-xs font-bold text-muted-foreground uppercase mt-1">C.I: {admin.cedula}</p>
                            </div>
                          </div>
                          {isSuperAdmin && admin.cedula !== "V-31964109" && (
                            <Button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteAdmin(admin.id); }}
                              variant="ghost" 
                              size="icon" 
                              className="text-red-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Parte 3: Calendario de Inscripciones */}
                <Card className="border-none shadow-xl rounded-[3rem] bg-white p-10 space-y-6">
                  <h3 className="text-2xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                    <CalendarIcon className="h-8 w-8 text-accent" />
                    Jornada Global
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <Label className="font-black text-[10px] uppercase text-muted-foreground tracking-widest flex items-center gap-1">
                        Inicio de Inscripción <ChevronDown className="h-3 w-3" />
                      </Label>
                      <div className="border rounded-2xl p-4 bg-gray-50 flex justify-center">
                        <CalendarUI 
                          mode="single" 
                          selected={globalStart} 
                          onSelect={setGlobalStart} 
                          locale={es} 
                          captionLayout="dropdown"
                          className="rounded-xl w-full"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="font-black text-[10px] uppercase text-muted-foreground tracking-widest flex items-center gap-1">
                        Cierre de Inscripción <ChevronDown className="h-3 w-3" />
                      </Label>
                      <div className="border rounded-2xl p-4 bg-gray-50 flex justify-center">
                        <CalendarUI 
                          mode="single" 
                          selected={globalEnd} 
                          onSelect={setGlobalEnd} 
                          locale={es} 
                          captionLayout="dropdown"
                          className="rounded-xl w-full"
                        />
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={handleSaveGlobalSettings} 
                    disabled={savingSettings}
                    className="w-full h-16 bg-accent text-white font-black rounded-2xl shadow-xl"
                  >
                    {savingSettings ? <Loader2 className="animate-spin h-6 w-6" /> : "PUBLICAR FECHAS EN EL SISTEMA"}
                  </Button>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal de Detalle de Admin */}
        <Dialog open={!!selectedAdminDetail} onOpenChange={() => setSelectedAdminDetail(null)}>
          <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden max-w-md">
            <div className="bg-primary p-8 text-white">
              <div className="p-4 bg-white/10 rounded-2xl w-fit mb-4"><User className="h-8 w-8 text-accent" /></div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">{selectedAdminDetail?.fullName}</DialogTitle>
              <DialogDescription className="text-white/60 font-bold uppercase tracking-widest text-xs mt-1">Expediente Administrativo</DialogDescription>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Cédula</Label>
                  <p className="font-black text-primary">{selectedAdminDetail?.cedula}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Teléfono</Label>
                  <p className="font-black text-primary">{selectedAdminDetail?.phone}</p>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border">
                <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Correo Institucional</Label>
                <p className="font-black text-primary">{selectedAdminDetail?.email}</p>
              </div>
              <div className="p-4 bg-accent/5 rounded-xl border-2 border-dashed border-accent/20">
                <Label className="text-[10px] font-black uppercase text-accent block mb-1">Rol de Sistema</Label>
                <p className="font-black text-primary uppercase">{selectedAdminDetail?.role}</p>
              </div>
            </div>
            <DialogFooter className="p-8 bg-gray-50 border-t">
              <Button onClick={() => setSelectedAdminDetail(null)} className="w-full bg-primary font-bold rounded-xl h-12">Cerrar Detalle</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de Detalle de Aspirante */}
        <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
          <DialogContent className="max-w-[1200px] h-[90vh] p-0 overflow-y-auto flex flex-col rounded-[3rem] border-none shadow-2xl">
            <DialogHeader className="p-10 bg-primary text-white shrink-0">
              <DialogTitle className="text-5xl font-black tracking-tighter uppercase">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription className="text-white/70 font-bold text-lg">#{selectedRegistration?.id}</DialogDescription>
            </DialogHeader>
            <div className="flex-1 p-10 bg-white">
              <div className="grid gap-10">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-8 bg-primary rounded-[2.5rem] text-white">
                    <Label className="text-accent text-[10px] font-black uppercase tracking-widest block mb-2">Programa Nacional de Formación</Label>
                    <div className="text-3xl font-black flex items-center gap-3"><BookOpen className="h-8 w-8" /> {selectedRegistration?.careerName}</div>
                  </div>
                  <div className="p-8 bg-gray-50 rounded-[2.5rem] border flex items-center justify-between">
                    <div>
                      <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Estado de Solicitud</Label>
                      <Badge className="h-10 px-6 font-black text-lg bg-accent text-white rounded-xl uppercase">{selectedRegistration?.status}</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center gap-3 text-primary"><User className="h-6 w-6 text-accent" /><h4 className="font-black uppercase text-sm tracking-widest">Datos del Expediente</h4></div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-5 bg-gray-50 rounded-2xl border">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Nombre(s)</Label>
                      <div className="font-black text-lg text-primary uppercase">{selectedRegistration?.applicationFirstName}</div>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl border">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Apellido(s)</Label>
                      <div className="font-black text-lg text-primary uppercase">{selectedRegistration?.applicationLastName}</div>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl border">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Cédula</Label>
                      <div className="font-black text-lg text-primary">{selectedRegistration?.applicationCedulaNumber}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-primary pt-4"><Phone className="h-6 w-6 text-accent" /><h4 className="font-black uppercase text-sm tracking-widest">Información de Contacto</h4></div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-5 bg-gray-50 rounded-2xl border flex items-center gap-4">
                      <div className="p-3 bg-blue-100 rounded-xl text-primary"><Mail className="h-5 w-5" /></div>
                      <div className="flex-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Correo Electrónico</Label>
                        <div className="font-bold text-lg text-primary truncate">{selectedRegistration?.applicationEmail || "No registrado"}</div>
                      </div>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl border flex items-center gap-4">
                      <div className="p-3 bg-blue-100 rounded-xl text-primary"><Phone className="h-5 w-5" /></div>
                      <div className="flex-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Teléfono</Label>
                        <div className="font-bold text-lg text-primary">{selectedRegistration?.applicationPhoneNumber || "No registrado"}</div>
                      </div>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl border flex items-start gap-4 md:col-span-2">
                      <div className="p-3 bg-blue-100 rounded-xl text-primary shrink-0"><Home className="h-5 w-5" /></div>
                      <div className="flex-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground block mb-1">Dirección de Habitación</Label>
                        <div className="font-bold text-lg text-primary leading-tight">{selectedRegistration?.applicationAddress || "No registrada"}</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-10 bg-gray-50 rounded-[3rem] border-2 border-dashed space-y-8 mt-10">
                    <div className="flex items-center gap-3 text-primary"><MessageSquare className="h-6 w-6 text-accent" /><h4 className="font-black uppercase text-sm tracking-widest">Administración de Cita</h4></div>
                    <div className="space-y-4">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Observaciones Institucionales</Label>
                      <div className="relative mt-2">
                        <Textarea placeholder="Escriba correcciones si es necesario..." className="min-h-[120px] rounded-2xl border-2" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Asignación de Fecha Presencial</Label>
                      <div className="bg-white p-8 rounded-[2rem] border-2 w-full flex justify-center">
                        <div className="w-full">
                          <CalendarUI 
                            mode="single" 
                            selected={appointmentDate} 
                            onSelect={setAppointmentDate} 
                            month={appointmentMonth} 
                            onMonthChange={setAppointmentMonth} 
                            locale={es} 
                            className="rounded-xl w-full border-none" 
                            captionLayout="dropdown" 
                            startMonth={new Date(2024, 0)} 
                            endMonth={new Date(2030, 11)} 
                          />
                        </div>
                      </div>
                    </div>
                    <Button onClick={handleSaveExpediente} className="w-full h-14 bg-primary text-white font-black text-lg rounded-xl">Guardar Cambios en Expediente</Button>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="p-10 border-t bg-gray-50 flex gap-4">
              <Button className="bg-blue-600 h-14 px-12 font-black rounded-2xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>Aprobar Aspirante</Button>
              <Button variant="outline" className="text-red-600 h-14 px-12 font-black rounded-2xl" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>Rechazar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
