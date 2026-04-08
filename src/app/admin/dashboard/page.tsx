
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Users, FileText, Calendar as CalendarIcon, TrendingUp, Eye, User, MessageSquare, Loader2, BookOpen, RefreshCw, PieChart as PieChartIcon, BarChart3, MapPin, Mail, Phone, Home, ChevronDown, IdCard, Lock, Settings2, ExternalLink, X, ZoomIn, CalendarDays, Search, Save
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, useDoc, useUser } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { isToday, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList
} from 'recharts';

const COLORS = ['#284D99', '#4DCEE5', '#F59E0B', '#EF4444', '#10B981', '#6366F1', '#EC4899', '#8B5CF6', '#F97316'];

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isClient, setIsClient] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCleaning, setIsCleaning] = useState(false);

  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const registrationsQuery = useMemoFirebase(() => db ? query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")) : null, [db]);
  const { data: registrations, isLoading: loadingRegs } = useCollection(registrationsQuery);

  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  
  const [viewingDoc, setViewingDoc] = useState<{url: string, label: string} | null>(null);

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);
  const [appointmentMonth, setAppointmentMonth] = useState<Date | undefined>(undefined);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !isUserLoading && !loadingRole && !loadingStudent) {
      if (!user) {
        router.push("/login");
        return;
      }
      
      const userCedula = studentProfile?.cedulaNumber?.split('-')[1] || studentProfile?.cedulaNumber;
      const isSuperAdmin = userCedula === "31964109" || adminRole?.isSuperior;

      if ((adminRole && !adminRole.isDisabled) || isSuperAdmin) {
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
        router.push("/dashboard");
      }
    }
  }, [isClient, user, isUserLoading, adminRole, loadingRole, loadingStudent, studentProfile, router]);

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
    // Las estadísticas usan TODOS los registros para que los datos no se afecten al archivar
    const total = registrations.length;
    const hoy = registrations.filter(r => r.submissionDateTime && isToday(new Date(r.submissionDateTime))).length;
    const aprobados = registrations.filter(r => r.status === 'Aprobado').length;
    return { total, hoy, citas: registrations.filter(r => !!r.appointmentDate).length, tasa: total > 0 ? Math.round((aprobados / total) * 100) : 0 };
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    if (!registrations) return [];
    
    // Filtrar los que están archivados para limpiar la pantalla de aspirantes
    let list = registrations.filter(r => !r.isArchived);

    if (!searchTerm.trim()) return list;
    
    const term = searchTerm.toLowerCase();
    return list.filter(r => {
      const fullName = `${r.applicationFirstName} ${r.applicationLastName}`.toLowerCase();
      const cedula = (r.applicationCedulaNumber || "").toLowerCase();
      const career = (r.careerName || "").toLowerCase();
      return fullName.includes(term) || cedula.includes(term) || career.includes(term);
    });
  }, [registrations, searchTerm]);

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
    if (!db || !user) return;
    updateDocumentNonBlocking(doc(db, "preRegistrations", id), { 
      status: newStatus,
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null,
      lastModifiedBy: user.uid,
      lastModifiedByName: adminRole?.fullName || user.email,
      lastModifiedAt: new Date().toISOString()
    });
    toast({ title: "Estado Actualizado", description: `La solicitud es ahora ${newStatus}.` });
    setIsExpedienteOpen(false);
  };

  const handleSaveExpediente = () => {
    if (!selectedRegistration || !db || !user) return;
    updateDocumentNonBlocking(doc(db, "preRegistrations", selectedRegistration.id), { 
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null,
      lastModifiedBy: user.uid,
      lastModifiedByName: adminRole?.fullName || user.email,
      lastModifiedAt: new Date().toISOString()
    });
    toast({ title: "Guardado", description: "Expediente actualizado correctamente." });
  };

  const handleArchiveAndCleanup = () => {
    if (!registrations || !db) return;
    
    // Identificar aspirantes que pueden ser archivados (aprobados o rechazados) que aún no estén archivados
    const toArchive = registrations.filter(r => (r.status === 'Aprobado' || r.status === 'Rechazado') && !r.isArchived);
    
    if (toArchive.length === 0) {
      toast({
        title: "Nada que renovar",
        description: "No hay aspirantes aprobados o rechazados nuevos para limpiar de la pantalla.",
      });
      return;
    }

    setIsCleaning(true);
    
    // Archivar lógicamente en lugar de borrar físicamente
    toArchive.forEach(reg => {
      updateDocumentNonBlocking(doc(db, "preRegistrations", reg.id), {
        isArchived: true,
        archivedAt: new Date().toISOString(),
        archivedBy: user?.uid
      });
    });

    setTimeout(() => {
      setIsCleaning(true);
      setTimeout(() => setIsCleaning(false), 500);
      toast({
        title: "Pantalla Renovada",
        description: `Se han archivado ${toArchive.length} registros. Estos ya no aparecen en la lista pero se mantienen en las estadísticas permanentes.`,
      });
    }, 1000);
  };

  const handleSystemReset = () => {
    toast({
      title: "Sincronizando y Reiniciando...",
      description: "Restableciendo conexión total con los servidores de la UPTJAA.",
    });
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-4 pt-20 pb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-primary tracking-tight uppercase">Panel de Admisiones</h1>
            <p className="text-xs md:text-sm text-primary/60 font-medium italic">Gestión Institucional UPTJAA</p>
          </div>
          <div className="flex items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  onClick={handleSystemReset}
                  className="bg-accent text-white font-black h-10 px-4 rounded-lg shadow-lg flex items-center gap-2 border-b-2 border-accent-foreground/20 hover:scale-105 transition-all group text-xs"
                >
                  <RefreshCw className="h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
                  REINICIAR SISTEMA
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-primary text-white font-bold p-3 rounded-lg border-none shadow-xl max-w-xs text-center text-[10px]">
                <p>Sincroniza los datos con el servidor y reinicia el portal.</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { title: "TOTAL ASPIRANTES", value: stats.total, icon: Users, color: "text-blue-600", clickable: true, path: "/admin/daily-registrations" },
            { title: "REGISTROS HOY", value: stats.hoy, icon: FileText, color: "text-gray-500" },
            { title: "CITAS ASIGNADAS", value: stats.citas, icon: CalendarIcon, color: "text-red-500", clickable: true, path: "/admin/appointments" },
            { title: "TASA APROBACIÓN", value: `${stats.tasa}%`, icon: TrendingUp, color: "text-green-600", clickable: true, path: "/admin/approval-status" },
          ].map((stat, i) => (
            <Card 
              key={i} 
              onClick={() => stat.clickable && router.push(stat.path!)}
              className={cn(
                "border-none shadow-md rounded-2xl p-4 bg-white transition-all",
                stat.clickable && "cursor-pointer hover:scale-[1.03] active:scale-95 border-2 border-transparent hover:border-accent/20"
              )}
            >
              <div className="p-2 bg-blue-50 rounded-lg w-fit mb-2"><stat.icon className="h-4 w-4 text-primary" /></div>
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{stat.title}</p>
              <p className="text-xl md:text-2xl font-black text-primary">{stat.value}</p>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="list" className="space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <TabsList className="bg-white/50 backdrop-blur p-1 rounded-xl border w-fit">
              <TabsTrigger value="list" className="rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2">
                <Users className="h-3 w-3" /> Listado Aspirantes
              </TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-lg px-4 py-1.5 text-xs font-bold flex items-center gap-2">
                <TrendingUp className="h-3 w-3" /> Análisis de Datos
              </TabsTrigger>
            </TabsList>

            <Link href="/admin/adminplus">
              <Button 
                variant="outline" 
                className="rounded-xl px-4 h-9 text-xs font-black flex items-center gap-2 bg-white border-accent/20 text-accent hover:bg-accent hover:text-white transition-all shadow-md group"
              >
                <Settings2 className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500" />
                CONFIGURACIÓN ADMIN+
              </Button>
            </Link>
          </div>

          <TabsContent value="list">
            <Card className="border-none shadow-lg rounded-2xl bg-white overflow-hidden">
              <CardHeader className="p-4 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-black text-primary uppercase leading-none">Aspirantes Activos</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Gestión de preinscripciones pendientes por procesar</CardDescription>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        onClick={handleArchiveAndCleanup}
                        disabled={isCleaning}
                        className="bg-green-600 hover:bg-green-700 text-white font-black h-10 px-6 rounded-xl shadow-md flex items-center gap-2 transition-all text-[10px] uppercase tracking-widest border-b-4 border-green-800/30 w-full sm:w-auto"
                      >
                        {isCleaning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        GUARDAR Y RENOVAR
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-primary text-white p-3 rounded-lg text-[9px] font-bold uppercase tracking-tighter max-w-[250px] text-center">
                      <p>Limpia la pantalla archivando a los alumnos aprobados y rechazados. No se borran de la base de datos ni afectan las estadísticas.</p>
                    </TooltipContent>
                  </Tooltip>

                  <div className="relative w-full sm:w-72 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                    <Input 
                      placeholder="Buscar por nombre, cédula o PNF..." 
                      className="pl-9 pr-9 h-10 rounded-xl text-xs border-2 focus-visible:ring-accent w-full" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button 
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full text-muted-foreground transition-all"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow>
                    <TableHead className="px-4 py-2 font-bold text-xs">Aspirante</TableHead>
                    <TableHead className="py-2 font-bold text-xs">PNF</TableHead>
                    <TableHead className="py-2 font-bold text-xs">Estatus</TableHead>
                    <TableHead className="text-right px-4 py-2 font-bold text-xs">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations?.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group" onClick={() => { setSelectedRegistration(item); setIsExpedienteOpen(true); }}>
                      <TableCell className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-primary group-hover:text-accent transition-colors">
                            {item.applicationFirstName} {item.applicationLastName}
                          </span>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">{item.applicationCedulaNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-muted-foreground text-xs">
                        {item.careerName}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("rounded-full font-black text-[8px] uppercase px-2 py-0.5", 
                          item.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                          item.status === 'Pendiente' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'
                        )}>{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right px-4">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4 text-gray-400 group-hover:text-primary" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredRegistrations.length === 0 && (
                <div className="p-12 text-center opacity-40">
                  <Search className="h-12 w-12 mx-auto mb-2" />
                  <p className="font-black text-xs uppercase tracking-widest">No se encontraron aspirantes activos</p>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-none shadow-md rounded-2xl bg-white p-6">
                <CardHeader className="p-0 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="p-1.5 bg-blue-50 rounded text-primary"><PieChartIcon className="h-4 w-4" /></div>
                    <CardTitle className="text-md font-black text-primary uppercase tracking-tight">Tipo de Ingreso</CardTitle>
                  </div>
                  <CardDescription className="text-[10px]">Distribución por modalidad</CardDescription>
                </CardHeader>
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <Pie
                        data={chartData.ingreso}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        labelLine={true}
                        label={({ name, value }) => {
                          const percentage = stats.total > 0 ? ((value / stats.total) * 100).toFixed(1) : 0;
                          return `${name} (${percentage}%)`;
                        }}
                      >
                        {chartData.ingreso.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="border-none shadow-md rounded-2xl bg-white p-6">
                <CardHeader className="p-0 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="p-1.5 bg-accent/10 rounded text-accent"><MapPin className="h-4 w-4" /></div>
                    <CardTitle className="text-md font-black text-primary uppercase tracking-tight">Geografía</CardTitle>
                  </div>
                  <CardDescription className="text-[10px]">Procedencia por ciudad</CardDescription>
                </CardHeader>
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.zonas} layout="vertical" margin={{ left: 10, right: 40, top: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 9, fontWeight: 700 }} width={80} />
                      <RechartsTooltip />
                      <Bar dataKey="total" fill="#284D99" radius={[0, 5, 5, 0]}>
                        <LabelList dataKey="total" position="right" formatter={(v: number) => `${v}`} style={{ fill: '#284D99', fontSize: 9, fontWeight: 'bold' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="md:col-span-2 border-none shadow-md rounded-2xl bg-white p-6">
                <CardHeader className="p-0 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="p-1.5 bg-red-50 rounded text-red-600"><BarChart3 className="h-4 w-4" /></div>
                    <CardTitle className="text-md font-black text-primary uppercase tracking-tight">Inscritos por PNF</CardTitle>
                  </div>
                </CardHeader>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.carreras} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9 }} />
                      <RechartsTooltip />
                      <Bar dataKey="total" fill="#4DCEE5" radius={[5, 5, 0, 0]}>
                        <LabelList dataKey="total" position="top" style={{ fontSize: 10, fontWeight: 'bold' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal de Detalle de Aspirante */}
        <Dialog open={isExpedienteOpen} onOpenChange={setIsExpedienteOpen}>
          <DialogContent className="max-w-[1000px] max-h-[85vh] p-0 overflow-y-auto flex flex-col rounded-3xl border-none shadow-2xl">
            <DialogHeader className="p-6 bg-primary text-white shrink-0">
              <DialogTitle className="text-3xl font-black tracking-tighter uppercase">{selectedRegistration?.applicationFirstName} {selectedRegistration?.applicationLastName}</DialogTitle>
              <DialogDescription className="text-white/70 font-bold text-sm">#{selectedRegistration?.id}</DialogDescription>
            </DialogHeader>
            <div className="flex-1 p-6 bg-white overflow-y-auto">
              <div className="grid gap-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-primary rounded-2xl text-white">
                    <Label className="text-accent text-[8px] font-black uppercase tracking-widest block mb-1">PNF Seleccionado</Label>
                    <div className="text-xl font-black flex items-center gap-2"><BookOpen className="h-5 w-5" /> {selectedRegistration?.careerName}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border flex items-center justify-between">
                    <div>
                      <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-1">Estado</Label>
                      <Badge className="h-8 px-4 font-black text-sm bg-accent text-white rounded-lg uppercase">{selectedRegistration?.status}</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-primary"><User className="h-4 w-4 text-accent" /><h4 className="font-black uppercase text-xs tracking-widest">Datos del Expediente</h4></div>
                  
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl border">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-1">Nombre</Label>
                      <div className="font-black text-sm text-primary uppercase">{selectedRegistration?.applicationFirstName}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-1">Apellido</Label>
                      <div className="font-black text-sm text-primary uppercase">{selectedRegistration?.applicationLastName}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-1">Cédula</Label>
                      <div className="font-black text-sm text-primary">{selectedRegistration?.applicationCedulaNumber}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-primary pt-2"><Phone className="h-4 w-4 text-accent" /><h4 className="font-black uppercase text-xs tracking-widest">Contacto</h4></div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl border flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-primary"><Mail className="h-4 w-4" /></div>
                      <div className="flex-1 min-w-0">
                        <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Correo</Label>
                        <div className="font-bold text-sm text-primary truncate">{selectedRegistration?.applicationEmail}</div>
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-primary"><Phone className="h-4 w-4" /></div>
                      <div>
                        <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Teléfono</Label>
                        <div className="font-bold text-sm text-primary">{selectedRegistration?.applicationPhoneNumber}</div>
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border flex items-start gap-3 md:col-span-2">
                      <div className="p-2 bg-blue-100 rounded-lg text-primary shrink-0"><Home className="h-4 w-4" /></div>
                      <div className="flex-1">
                        <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Dirección</Label>
                        <div className="font-bold text-xs text-primary leading-tight">{selectedRegistration?.applicationAddress}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-primary pt-2"><FileText className="h-4 w-4 text-accent" /><h4 className="font-black uppercase text-xs tracking-widest">Documentación</h4></div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Notas Certificadas", url: selectedRegistration?.notasCertificadasUrl },
                      { label: "Planilla SNI", url: selectedRegistration?.opsuCertificateUrl },
                      { label: "Convenio", url: selectedRegistration?.convenioCertificateUrl },
                      { label: "Equivalencia", url: selectedRegistration?.equivalenciaCertificateUrl }
                    ].map((docItem, i) => docItem.url ? (
                      <button 
                        key={i} 
                        onClick={() => setViewingDoc({ url: docItem.url, label: docItem.label })}
                        className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-dashed bg-gray-50 hover:border-accent flex flex-col items-center justify-center p-3 text-center transition-all cursor-pointer"
                      >
                        <div className="absolute inset-0 opacity-10 group-hover:opacity-30 transition-opacity">
                          <Image src={docItem.url} alt={docItem.label} fill className="object-cover" />
                        </div>
                        <div className="relative z-10 space-y-2">
                          <div className="p-3 bg-white rounded-xl shadow-md text-primary mx-auto w-fit group-hover:scale-110 transition-transform">
                            <ZoomIn className="h-4 w-4" />
                          </div>
                          <p className="text-[8px] font-black uppercase text-primary leading-tight">{docItem.label}</p>
                        </div>
                      </button>
                    ) : null)}
                  </div>

                  <div className="p-6 bg-gray-50 rounded-2xl border-2 border-dashed space-y-6 mt-4">
                    <div className="flex items-center gap-2 text-primary"><MessageSquare className="h-4 w-4 text-accent" /><h4 className="font-black uppercase text-xs tracking-widest">Administración de Cita</h4></div>
                    <div className="space-y-2">
                      <Label className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Observaciones</Label>
                      <Textarea placeholder="..." className="min-h-[80px] rounded-xl border text-xs" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-black text-[10px] uppercase text-muted-foreground tracking-widest text-center block">Asignar Fecha Presencial</Label>
                      <div className="bg-white p-4 rounded-xl border w-fit mx-auto">
                        <CalendarUI 
                          mode="single" 
                          selected={appointmentDate} 
                          onSelect={setAppointmentDate} 
                          month={appointmentMonth} 
                          onMonthChange={setAppointmentMonth} 
                          locale={es} 
                          className="rounded-lg scale-90" 
                          captionLayout="dropdown"
                        />
                      </div>
                    </div>
                    <Button onClick={handleSaveExpediente} className="w-full h-10 bg-primary text-white font-black text-xs rounded-lg">Guardar Cambios</Button>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="p-6 border-t bg-gray-50 flex gap-3">
              <Button className="bg-blue-600 h-10 px-8 font-black rounded-xl text-xs" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Aprobado")}>Aprobar Aspirante</Button>
              <Button variant="outline" className="text-red-600 h-10 px-8 font-black rounded-xl text-xs" onClick={() => handleUpdateStatus(selectedRegistration?.id, "Rechazado")}>Rechazar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Visor de Documentos Local (Sin salir de la web) */}
        <Dialog open={!!viewingDoc} onOpenChange={() => setViewingDoc(null)}>
          <DialogContent className="max-w-[95vw] md:max-w-[800px] h-[90vh] p-0 flex flex-col rounded-3xl border-none shadow-2xl bg-black overflow-hidden">
            <div className="absolute top-4 right-4 z-50">
              <DialogClose className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
                <X className="h-6 w-6 text-white" />
              </DialogClose>
            </div>
            <div className="bg-white/5 backdrop-blur-md p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent rounded-lg"><FileText className="h-5 w-5" /></div>
                <div>
                  <DialogTitle className="text-white font-black uppercase text-xs tracking-widest">{viewingDoc?.label}</DialogTitle>
                  <p className="text-white/40 text-[8px] font-bold uppercase">Expediente UPTJAA</p>
                </div>
              </div>
            </div>
            <div className="flex-1 relative bg-[#111] flex items-center justify-center p-4 md:p-8">
              {viewingDoc && (
                <div className="relative w-full h-full animate-in zoom-in-95 duration-300">
                  <Image 
                    src={viewingDoc.url} 
                    alt={viewingDoc.label} 
                    fill 
                    className="object-contain drop-shadow-2xl"
                    priority
                  />
                </div>
              )}
            </div>
            <div className="p-4 bg-white/5 backdrop-blur-md flex justify-center border-t border-white/10">
              <p className="text-white/60 font-bold uppercase text-[9px] tracking-[0.3em]">Vista de Documento Oficial</p>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
