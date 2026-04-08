
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  CalendarRange, Loader2, ArrowLeft, TrendingUp, Calendar as CalendarIcon, Users, User, BookOpen, ChevronRight, Search, Clock, Mail, Phone, Home, IdCard, Info, FileText, X, ZoomIn, MessageSquare, Save
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardDescription as CardDesc } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFirestore, useCollection, useMemoFirebase, useDoc, useUser, updateDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AppointmentsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isClient, setIsClient] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [viewingDoc, setViewingDoc] = useState<{url: string, label: string} | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Estado para edición de notas
  const [adminNotes, setAdminNotes] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const registrationsQuery = useMemoFirebase(() => db ? query(collection(db, "preRegistrations"), orderBy("appointmentDate", "asc")) : null, [db]);
  const { data: registrations, isLoading: loadingRegs } = useCollection(registrationsQuery);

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
    if (selectedStudent) {
      setAdminNotes(selectedStudent.notes || "");
    }
  }, [selectedStudent]);

  const handleSaveNotes = () => {
    if (!db || !selectedStudent || !user) return;
    setIsSavingNote(true);
    
    updateDocumentNonBlocking(doc(db, "preRegistrations", selectedStudent.id), {
      notes: adminNotes,
      lastModifiedBy: user.uid,
      lastModifiedByName: adminRole?.fullName || user.email,
      lastModifiedAt: new Date().toISOString()
    });

    setTimeout(() => {
      setIsSavingNote(false);
      toast({ 
        title: "Observación Actualizada", 
        description: "Los cambios se han publicado exitosamente." 
      });
      setSelectedStudent(prev => ({ ...prev, notes: adminNotes }));
    }, 500);
  };

  const filteredRegistrations = useMemo(() => {
    if (!registrations) return [];
    if (!searchTerm.trim()) return registrations;

    const term = searchTerm.toLowerCase();
    return registrations.filter(r => {
      const fullName = `${r.applicationFirstName} ${r.applicationLastName}`.toLowerCase();
      const cedula = (r.applicationCedulaNumber || "").toLowerCase();
      const career = (r.careerName || "").toLowerCase();
      const dateStr = r.appointmentDate ? format(new Date(r.appointmentDate), "dd 'de' MMMM", { locale: es }).toLowerCase() : "";
      
      return fullName.includes(term) || cedula.includes(term) || career.includes(term) || dateStr.includes(term);
    });
  }, [registrations, searchTerm]);

  const appointmentStats = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredRegistrations.forEach(r => {
      if (r.appointmentDate) {
        const date = format(new Date(r.appointmentDate), 'yyyy-MM-dd');
        groups[date] = (groups[date] || 0) + 1;
      }
    });
    return Object.entries(groups)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredRegistrations]);

  const studentsOfSelectedDate = useMemo(() => {
    if (!selectedDate || !registrations) return [];
    
    return registrations.filter(r => {
      if (!r.appointmentDate) return false;
      const isSameDate = format(new Date(r.appointmentDate), 'yyyy-MM-dd') === selectedDate;
      
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const fullName = `${r.applicationFirstName} ${r.applicationLastName}`.toLowerCase();
        const cedula = (r.applicationCedulaNumber || "").toLowerCase();
        const career = (r.careerName || "").toLowerCase();
        return isSameDate && (fullName.includes(term) || cedula.includes(term) || career.includes(term));
      }
      
      return isSameDate;
    });
  }, [selectedDate, registrations, searchTerm]);

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-4 pt-20 pb-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push("/admin/dashboard")}
            className="rounded-full hover:bg-white transition-all shadow-sm"
          >
            <ArrowLeft className="h-5 w-5 text-primary" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-primary tracking-tight uppercase flex items-center gap-3">
              <CalendarRange className="h-8 w-8 text-accent" />
              Citas Asignadas
            </h1>
            <p className="text-xs md:text-sm text-primary/60 font-medium italic">Cronograma de atención presencial UPTJAA</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl rounded-[2rem] bg-white overflow-hidden">
              <CardHeader className="bg-primary p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                  <CalendarIcon className="h-32 w-32" />
                </div>
                <div className="relative z-10 space-y-4">
                  <div className="space-y-1">
                    <CardTitle className="text-2xl font-black uppercase tracking-tight">Calendario de Citas</CardTitle>
                    <CardDescription className="text-white/70 font-bold text-xs uppercase tracking-widest">Selecciona una fecha para ver el listado de atención</CardDescription>
                  </div>
                  
                  {/* Buscador Integrado */}
                  <div className="relative max-w-md group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 group-focus-within:text-accent transition-colors" />
                    <Input 
                      placeholder="Buscar por nombre, cédula, PNF o fecha..." 
                      className="pl-10 pr-10 h-11 bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-xl focus-visible:ring-accent focus-visible:bg-white/20 transition-all border-2"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button 
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full text-white/50 transition-all"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-400px)] min-h-[400px]">
                  <div className="p-6 space-y-3">
                    {appointmentStats.length > 0 ? (
                      appointmentStats.map((day, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => setSelectedDate(day.date)}
                          className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border-2 border-transparent hover:border-accent/40 transition-all group hover:bg-white hover:shadow-lg cursor-pointer active:scale-[0.98]"
                        >
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-white shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                              <CalendarIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-black text-primary text-lg leading-none uppercase">
                                {format(new Date(day.date + 'T12:00:00'), "dd 'de' MMMM", { locale: es })}
                              </p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Año {format(new Date(day.date + 'T12:00:00'), "yyyy")}</p>
                            </div>
                          </div>
                          <div className="text-right flex items-center gap-4">
                            <div className="hidden md:block">
                              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-0.5">Atención</p>
                              <div className="flex gap-1 justify-end">
                                {Array.from({ length: Math.min(day.count, 5) }).map((_, i) => (
                                  <div key={i} className="h-1.5 w-4 bg-accent/30 rounded-full" />
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className="bg-accent text-white font-black px-5 py-2 text-xl flex items-center rounded-2xl border-none shadow-lg shadow-accent/20">
                                {day.count}
                              </Badge>
                              <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-accent transition-colors" />
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="h-[300px] flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                        {searchTerm ? <Search className="h-16 w-16" /> : <CalendarIcon className="h-16 w-16" />}
                        <p className="font-black uppercase text-sm tracking-[0.3em]">
                          {searchTerm ? "No se encontraron coincidencias" : "No hay citas asignadas"}
                        </p>
                        {searchTerm && (
                          <Button variant="outline" onClick={() => setSearchTerm("")} className="rounded-xl font-bold uppercase text-[10px]">
                            Limpiar Búsqueda
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-xl rounded-[2rem] bg-white p-8 space-y-6">
              <div className="p-4 bg-blue-50 rounded-2xl w-fit"><TrendingUp className="h-8 w-8 text-primary" /></div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Análisis de Citas</h3>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">Métricas de planificación institucional.</p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Días con Jornada</span>
                  <span className="text-4xl font-black text-primary">{appointmentStats.length}</span>
                </div>
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Citados</span>
                  <span className="text-4xl font-black text-primary">
                    {filteredRegistrations.filter(r => !!r.appointmentDate).length}
                  </span>
                </div>
              </div>
              <Button 
                onClick={() => router.push("/admin/dashboard")}
                className="w-full h-14 bg-primary text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all border-b-4 border-primary-foreground/10"
              >
                VOLVER AL PANEL
              </Button>
            </Card>
          </div>
        </div>

        {/* Modal de Detalle de Citados por Fecha */}
        <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
          <DialogContent className="max-w-2xl rounded-3xl border-none shadow-2xl p-0 overflow-hidden">
            <DialogHeader className="bg-accent p-6 text-white">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-2xl">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-black uppercase tracking-tight leading-none">
                    Aspirantes Citados
                  </DialogTitle>
                  <DialogDescription className="text-white/70 font-bold uppercase tracking-widest text-[10px] mt-1">
                    {selectedDate ? format(new Date(selectedDate + 'T12:00:00'), "EEEE dd 'de' MMMM", { locale: es }) : ''}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            
            <div className="p-6">
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {studentsOfSelectedDate.length > 0 ? (
                    studentsOfSelectedDate.map((reg) => (
                      <div 
                        key={reg.id} 
                        onClick={() => setSelectedStudent(reg)}
                        className="p-4 bg-gray-50 border rounded-2xl flex flex-col gap-3 group hover:bg-white hover:border-accent hover:shadow-md transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                              <User className="h-5 w-5 text-accent" />
                            </div>
                            <div>
                              <p className="font-black text-primary text-sm uppercase leading-none group-hover:text-accent transition-colors">
                                {reg.applicationFirstName} {reg.applicationLastName}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">C.I: {reg.applicationCedulaNumber}</p>
                                <span className="text-muted-foreground/30">•</span>
                                <div className="flex items-center gap-1">
                                  <BookOpen className="h-3 w-3 text-accent/60" />
                                  <p className="text-[9px] font-black text-accent uppercase">{reg.careerName}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={cn("text-[8px] font-black uppercase px-2 py-0.5 rounded-lg border-none shadow-sm", 
                              reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                              reg.status === 'Pendiente' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                            )}>
                              {reg.status}
                            </Badge>
                          </div>
                        </div>

                        {/* Mostrar Observaciones si existen */}
                        {reg.notes && (
                          <div className="p-2.5 bg-amber-50/50 border border-amber-100 rounded-xl group-hover:bg-amber-50/80 transition-colors flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-1.5 mb-1 text-amber-700">
                                <MessageSquare className="h-3 w-3" />
                                <span className="text-[8px] font-black uppercase tracking-widest">Observación de Revisión</span>
                              </div>
                              <p className="text-[10px] font-medium text-amber-900 leading-tight italic line-clamp-2">
                                "{reg.notes}"
                              </p>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 text-[8px] font-black text-amber-700 hover:bg-amber-100 uppercase tracking-widest shrink-0"
                              onClick={(e) => { e.stopPropagation(); setSelectedStudent(reg); }}
                            >
                              EDITAR
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="h-[200px] flex flex-col items-center justify-center opacity-30">
                      <Search className="h-12 w-12 mb-2" />
                      <p className="font-black text-xs uppercase tracking-widest">Sin datos registrados</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            <DialogFooter className="p-6 bg-gray-50 border-t">
              <Button onClick={() => setSelectedDate(null)} className="w-full bg-primary font-black rounded-xl h-12 uppercase tracking-widest shadow-lg">
                Cerrar Lista
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de Expediente Completo del Aspirante */}
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="max-w-3xl rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden">
            <DialogHeader className="bg-primary p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center">
                    <User className="h-8 w-8 text-accent" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none">
                      {selectedStudent?.applicationFirstName} {selectedStudent?.applicationLastName}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="bg-accent text-white font-black text-[9px] uppercase px-3 py-1 rounded-full">#{selectedStudent?.id?.slice(0, 8)}</Badge>
                      <span className="text-white/40 font-bold text-[9px] uppercase tracking-widest">Expediente Institucional</span>
                    </div>
                  </div>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-white/50 font-black text-[10px] uppercase tracking-widest">Estatus Actual</p>
                  <p className="text-xl font-black text-accent uppercase leading-none mt-1">{selectedStudent?.status}</p>
                </div>
              </div>
            </DialogHeader>

            <ScrollArea className="max-h-[70vh]">
              <div className="p-8 space-y-10">
                {/* Sección: Gestión de Observación */}
                <div className="p-6 bg-amber-50/50 rounded-3xl border-2 border-dashed border-amber-200 space-y-4">
                  <div className="flex items-center gap-2 text-amber-700">
                    <MessageSquare className="h-5 w-5" />
                    <h4 className="font-black text-sm uppercase tracking-widest">Gestión de Observación</h4>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black text-amber-800/60 uppercase tracking-widest ml-1">Observación para el alumno</Label>
                    <Textarea 
                      placeholder="Escribe aquí correcciones, notas o avisos para el aspirante..." 
                      className="min-h-[100px] rounded-2xl border-amber-200 bg-white focus:ring-amber-500/20 text-xs font-medium"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleSaveNotes} 
                    disabled={isSavingNote}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl h-12 uppercase tracking-widest shadow-md flex items-center gap-2"
                  >
                    {isSavingNote ? <Loader2 className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
                    {isSavingNote ? "GUARDANDO..." : "GUARDAR OBSERVACIÓN"}
                  </Button>
                  <p className="text-[8px] font-bold text-amber-600/60 text-center uppercase tracking-tighter italic">Esta nota será visible para el alumno en tiempo real.</p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b-2 border-primary/5 pb-3">
                    <IdCard className="h-5 w-5 text-accent" />
                    <h4 className="font-black text-primary uppercase text-sm tracking-tighter">Información del Aspirante</h4>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 bg-gray-50 rounded-2xl border-2 border-dashed">
                      <Label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Cédula de Identidad</Label>
                      <p className="text-lg font-black text-primary">{selectedStudent?.applicationCedulaNumber}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl border-2 border-dashed">
                      <Label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest block mb-1">Carrera / PNF</Label>
                      <p className="text-lg font-black text-accent uppercase">{selectedStudent?.careerName}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b-2 border-primary/5 pb-3">
                    <Phone className="h-5 w-5 text-accent" />
                    <h4 className="font-black text-primary uppercase text-sm tracking-tighter">Datos de Contacto</h4>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 bg-blue-50/50 rounded-2xl flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center"><Mail className="h-5 w-5 text-primary" /></div>
                      <div>
                        <Label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Correo Electrónico</Label>
                        <p className="text-sm font-bold text-primary truncate max-w-[200px]">{selectedStudent?.applicationEmail}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50/50 rounded-2xl flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center"><Phone className="h-5 w-5 text-primary" /></div>
                      <div>
                        <Label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Teléfono Móvil</Label>
                        <p className="text-sm font-bold text-primary">{selectedStudent?.applicationPhoneNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pb-6">
                  <div className="flex items-center gap-3 border-b-2 border-primary/5 pb-3">
                    <FileText className="h-5 w-5 text-accent" />
                    <h4 className="font-black text-primary uppercase text-sm tracking-tighter">Documentación Digital</h4>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "SNI / OPSU", active: !!selectedStudent?.opsuCertificateUrl, url: selectedStudent?.opsuCertificateUrl },
                      { label: "CONVENIO", active: !!selectedStudent?.convenioCertificateUrl, url: selectedStudent?.convenioCertificateUrl },
                      { label: "EQUIVALENCIA", active: !!selectedStudent?.equivalenciaCertificateUrl, url: selectedStudent?.equivalenciaCertificateUrl },
                      { label: "NOTAS", active: !!selectedStudent?.notasCertificadasUrl, url: selectedStudent?.notasCertificadasUrl },
                    ].map((doc, i) => (
                      <button 
                        key={i} 
                        disabled={!doc.active}
                        onClick={() => doc.active && setViewingDoc({ url: doc.url, label: doc.label })}
                        className={cn(
                          "p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-2 transition-all group",
                          doc.active ? "bg-green-50 border-green-100 text-green-700 hover:border-accent hover:bg-white" : "bg-gray-50 border-transparent text-gray-300 grayscale cursor-not-allowed"
                        )}
                      >
                        <div className={cn("p-2 rounded-xl relative", doc.active ? "bg-white shadow-sm" : "bg-transparent")}>
                          <FileText className="h-6 w-6" />
                          {doc.active && (
                            <div className="absolute inset-0 flex items-center justify-center bg-accent/10 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity">
                              <ZoomIn className="h-4 w-4 text-accent" />
                            </div>
                          )}
                        </div>
                        <p className="text-[8px] font-black uppercase tracking-tighter leading-none">{doc.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>

            <DialogFooter className="p-8 bg-gray-50 border-t flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg"><Info className="h-4 w-4 text-accent" /></div>
                <p className="text-[9px] font-bold text-muted-foreground uppercase leading-tight italic">
                  Cita para el {selectedStudent?.appointmentDate ? format(new Date(selectedStudent.appointmentDate), "dd/MM/yyyy", { locale: es }) : 'N/A'}
                </p>
              </div>
              <Button onClick={() => setSelectedStudent(null)} className="bg-primary hover:bg-primary/90 text-white font-black rounded-xl h-14 px-10 shadow-lg uppercase tracking-widest text-xs">
                Cerrar Expediente
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Visor de Documentos */}
        <Dialog open={!!viewingDoc} onOpenChange={() => setViewingDoc(null)}>
          <DialogContent className="max-w-[95vw] md:max-w-[800px] h-[90vh] p-0 flex flex-col rounded-3xl border-none shadow-2xl bg-black overflow-hidden">
            <div className="absolute top-4 right-4 z-50">
              <DialogClose className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
                <X className="h-6 w-6 text-white" />
              </DialogClose>
            </div>
            <div className="bg-white/5 backdrop-blur-md p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent rounded-lg text-white"><FileText className="h-5 w-5" /></div>
                <div>
                  <DialogTitle className="text-white font-black uppercase text-xs tracking-widest">{viewingDoc?.label}</DialogTitle>
                  <p className="text-white/40 text-[8px] font-bold uppercase">Expediente UPTJAA</p>
                </div>
              </div>
            </div>
            <div className="flex-1 relative bg-[#111] flex items-center justify-center p-4 md:p-8">
              {viewingDoc && (
                <div className="relative w-full h-full">
                  <Image 
                    src={viewingDoc.url} 
                    alt={viewingDoc.label} 
                    fill 
                    className="object-contain"
                    priority
                  />
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
