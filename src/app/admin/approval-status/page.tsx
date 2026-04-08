
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import {
  TrendingUp, Loader2, ArrowLeft, Search, User, BookOpen, ChevronRight, CheckCircle2, XCircle, Clock, Info, FileText, X, ZoomIn, MessageSquare, Save, CalendarRange, IdCard
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Calendar as CalendarUI } from "@/components/ui/calendar";

export default function ApprovalStatusPage() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isClient, setIsClient] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [viewingDoc, setViewingDoc] = useState<{url: string, label: string} | null>(null);

  // Estado para edición
  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  const adminDocRef = useMemoFirebase(() => (user && db) ? doc(db, "roles_admin", user.uid) : null, [db, user]);
  const { data: adminRole, isLoading: loadingRole } = useDoc(adminDocRef);

  const studentDocRef = useMemoFirebase(() => (user && db) ? doc(db, "students", user.uid) : null, [db, user]);
  const { data: studentProfile, isLoading: loadingStudent } = useDoc(studentDocRef);

  const registrationsQuery = useMemoFirebase(() => db ? query(collection(db, "preRegistrations"), orderBy("submissionDateTime", "desc")) : null, [db]);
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
      setAppointmentDate(selectedStudent.appointmentDate ? new Date(selectedStudent.appointmentDate) : undefined);
    }
  }, [selectedStudent]);

  const handleSaveExpediente = (newStatus?: string) => {
    if (!db || !selectedStudent || !user) return;
    setIsSaving(true);
    
    const updateData: any = {
      notes: adminNotes,
      appointmentDate: appointmentDate ? appointmentDate.toISOString() : null,
      lastModifiedBy: user.uid,
      lastModifiedByName: adminRole?.fullName || user.email,
      lastModifiedAt: new Date().toISOString()
    };

    if (newStatus) {
      updateData.status = newStatus;
    }

    updateDocumentNonBlocking(doc(db, "preRegistrations", selectedStudent.id), updateData);

    setTimeout(() => {
      setIsSaving(false);
      toast({ 
        title: "Expediente Actualizado", 
        description: "Los cambios se han guardado exitosamente." 
      });
      if (newStatus) setSelectedStudent(null);
      else setSelectedStudent(prev => ({ ...prev, notes: adminNotes, appointmentDate: appointmentDate?.toISOString() }));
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
      return fullName.includes(term) || cedula.includes(term) || career.includes(term);
    });
  }, [registrations, searchTerm]);

  const statsByStatus = useMemo(() => {
    return {
      aprobados: filteredRegistrations.filter(r => r.status === 'Aprobado'),
      rechazados: filteredRegistrations.filter(r => r.status === 'Rechazado'),
      pendientes: filteredRegistrations.filter(r => r.status === 'Pendiente')
    };
  }, [filteredRegistrations]);

  if (!isClient || isUserLoading || loadingRole || loadingStudent || isAuthorized === null || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  const StudentList = ({ students }: { students: any[] }) => (
    <div className="space-y-3">
      {students.length > 0 ? (
        students.map((reg) => (
          <div 
            key={reg.id} 
            onClick={() => setSelectedStudent(reg)}
            className="p-4 bg-gray-50 border rounded-2xl flex flex-col gap-3 group hover:bg-white hover:border-accent hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "h-10 w-10 rounded-full flex items-center justify-center",
                  reg.status === 'Aprobado' ? "bg-blue-100 text-blue-600" :
                  reg.status === 'Rechazado' ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"
                )}>
                  <User className="h-5 w-5" />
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
              <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-accent transition-colors" />
            </div>
            {reg.notes && (
              <div className="p-2.5 bg-amber-50/50 border border-amber-100 rounded-xl flex items-start gap-3">
                <MessageSquare className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-[10px] font-medium text-amber-900 leading-tight italic line-clamp-1">"{reg.notes}"</p>
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="h-[200px] flex flex-col items-center justify-center opacity-30 text-center">
          <Search className="h-12 w-12 mb-2" />
          <p className="font-black text-xs uppercase tracking-widest">Sin registros en esta categoría</p>
        </div>
      )}
    </div>
  );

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
              <TrendingUp className="h-8 w-8 text-accent" />
              Estatus de Aprobación
            </h1>
            <p className="text-xs md:text-sm text-primary/60 font-medium italic">Control de admisión institucional UPTJAA</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-none shadow-xl rounded-[2rem] bg-white overflow-hidden">
              <CardHeader className="bg-primary p-8 text-white relative">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                  <TrendingUp className="h-32 w-32" />
                </div>
                <div className="relative z-10 space-y-4">
                  <div className="space-y-1">
                    <CardTitle className="text-2xl font-black uppercase tracking-tight">Gestión de Aspirantes</CardTitle>
                    <CardDescription className="text-white/70 font-bold text-xs uppercase tracking-widest">Filtra los expedientes por su estado de revisión</CardDescription>
                  </div>
                  
                  <div className="relative max-w-md group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 group-focus-within:text-accent transition-colors" />
                    <Input 
                      placeholder="Buscar por nombre, cédula o PNF..." 
                      className="pl-10 pr-10 h-11 bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-xl focus-visible:ring-accent focus-visible:bg-white/20 transition-all border-2"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button onClick={() => setSearchTerm("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full text-white/50 transition-all">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <Tabs defaultValue="pendientes" className="w-full">
                <TabsList className="w-full bg-gray-50 p-0 rounded-none border-b h-14">
                  <TabsTrigger value="pendientes" className="flex-1 h-full rounded-none data-[state=active]:bg-white data-[state=active]:border-b-4 data-[state=active]:border-accent font-black text-[10px] uppercase tracking-widest gap-2">
                    <Clock className="h-4 w-4" /> Pendientes ({statsByStatus.pendientes.length})
                  </TabsTrigger>
                  <TabsTrigger value="aprobados" className="flex-1 h-full rounded-none data-[state=active]:bg-white data-[state=active]:border-b-4 data-[state=active]:border-blue-600 font-black text-[10px] uppercase tracking-widest gap-2">
                    <CheckCircle2 className="h-4 w-4" /> Aprobados ({statsByStatus.aprobados.length})
                  </TabsTrigger>
                  <TabsTrigger value="rechazados" className="flex-1 h-full rounded-none data-[state=active]:bg-white data-[state=active]:border-b-4 data-[state=active]:border-red-600 font-black text-[10px] uppercase tracking-widest gap-2">
                    <XCircle className="h-4 w-4" /> Rechazados ({statsByStatus.rechazados.length})
                  </TabsTrigger>
                </TabsList>
                
                <CardContent className="p-6">
                  <ScrollArea className="h-[calc(100vh-450px)] min-h-[400px]">
                    <TabsContent value="pendientes" className="mt-0"><StudentList students={statsByStatus.pendientes} /></TabsContent>
                    <TabsContent value="aprobados" className="mt-0"><StudentList students={statsByStatus.aprobados} /></TabsContent>
                    <TabsContent value="rechazados" className="mt-0"><StudentList students={statsByStatus.rechazados} /></TabsContent>
                  </ScrollArea>
                </CardContent>
              </Tabs>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-xl rounded-[2rem] bg-white p-8 space-y-6">
              <div className="p-4 bg-blue-50 rounded-2xl w-fit"><Info className="h-8 w-8 text-primary" /></div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Análisis de Estatus</h3>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">Distribución actual de las solicitudes.</p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Tasa de Aprobación</span>
                  <span className="text-4xl font-black text-blue-600">
                    {registrations && registrations.length > 0 ? Math.round((registrations.filter(r => r.status === 'Aprobado').length / registrations.length) * 100) : 0}%
                  </span>
                </div>
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Por Revisar</span>
                  <span className="text-4xl font-black text-gray-500">
                    {registrations ? registrations.filter(r => r.status === 'Pendiente').length : 0}
                  </span>
                </div>
              </div>
              <Button onClick={() => router.push("/admin/dashboard")} className="w-full h-14 bg-primary text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all border-b-4 border-primary-foreground/10">
                VOLVER AL PANEL
              </Button>
            </Card>
          </div>
        </div>

        {/* Modal de Expediente Completo */}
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
                      <span className="text-white/40 font-bold text-[9px] uppercase tracking-widest">Gestión de Admisión</span>
                    </div>
                  </div>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-white/50 font-black text-[10px] uppercase tracking-widest">Estatus</p>
                  <Badge className={cn("mt-1 text-lg font-black uppercase px-4", 
                    selectedStudent?.status === 'Aprobado' ? "bg-blue-600" :
                    selectedStudent?.status === 'Rechazado' ? "bg-red-600" : "bg-gray-500"
                  )}>{selectedStudent?.status}</Badge>
                </div>
              </div>
            </DialogHeader>

            <ScrollArea className="max-h-[70vh]">
              <div className="p-8 space-y-8">
                {/* Sección: Administración */}
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed space-y-6">
                  <div className="flex items-center gap-2 text-primary">
                    <MessageSquare className="h-5 w-5" />
                    <h4 className="font-black text-sm uppercase tracking-widest">Panel de Control</h4>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1">Observaciones para el alumno</Label>
                    <Textarea 
                      placeholder="Indica correcciones o notas importantes..." 
                      className="min-h-[80px] rounded-2xl bg-white text-xs"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest text-center block">Programar Cita Presencial</Label>
                    <div className="flex justify-center">
                      <div className="bg-white p-4 rounded-2xl border shadow-inner scale-90">
                        <CalendarUI mode="single" selected={appointmentDate} onSelect={setAppointmentDate} locale={es} />
                      </div>
                    </div>
                  </div>

                  <Button onClick={() => handleSaveExpediente()} disabled={isSaving} className="w-full bg-primary font-black rounded-xl h-12 uppercase tracking-widest">
                    {isSaving ? <Loader2 className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5 mr-2" />}
                    GUARDAR CAMBIOS
                  </Button>
                </div>

                {/* Información Básica */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-50 rounded-2xl border flex items-center gap-4">
                    <IdCard className="h-6 w-6 text-accent" />
                    <div>
                      <Label className="text-[8px] font-black text-muted-foreground uppercase block">Cédula</Label>
                      <p className="text-sm font-black text-primary">{selectedStudent?.applicationCedulaNumber}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border flex items-center gap-4">
                    <BookOpen className="h-6 w-6 text-accent" />
                    <div>
                      <Label className="text-[8px] font-black text-muted-foreground uppercase block">PNF</Label>
                      <p className="text-sm font-black text-primary uppercase">{selectedStudent?.careerName}</p>
                    </div>
                  </div>
                </div>

                {/* Documentación */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <FileText className="h-4 w-4 text-accent" />
                    <h4 className="font-black text-xs uppercase tracking-tighter">Documentos Digitales</h4>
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
                          "p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all group",
                          doc.active ? "bg-green-50 border-green-100 text-green-700 hover:border-accent" : "bg-gray-50 opacity-40 grayscale"
                        )}
                      >
                        <FileText className="h-6 w-6" />
                        <p className="text-[8px] font-black uppercase tracking-tighter leading-none">{doc.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>

            <DialogFooter className="p-8 bg-gray-50 border-t flex flex-col sm:flex-row gap-3">
              <Button onClick={() => handleSaveExpediente("Aprobado")} disabled={isSaving} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black h-14 rounded-xl uppercase tracking-widest text-xs">
                APROBAR ASPIRANTE
              </Button>
              <Button onClick={() => handleSaveExpediente("Rechazado")} disabled={isSaving} variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50 font-black h-14 rounded-xl uppercase tracking-widest text-xs">
                RECHAZAR SOLICITUD
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Visor de Documentos */}
        <Dialog open={!!viewingDoc} onOpenChange={() => setViewingDoc(null)}>
          <DialogContent className="max-w-[95vw] md:max-w-[800px] h-[90vh] p-0 flex flex-col rounded-3xl border-none shadow-2xl bg-black overflow-hidden">
            <div className="absolute top-4 right-4 z-50">
              <DialogClose className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors"><X className="h-6 w-6 text-white" /></DialogClose>
            </div>
            <div className="bg-white/5 backdrop-blur-md p-4 flex items-center gap-3 border-b border-white/10">
              <div className="p-2 bg-accent rounded-lg text-white"><FileText className="h-5 w-5" /></div>
              <div>
                <DialogTitle className="text-white font-black uppercase text-xs tracking-widest">{viewingDoc?.label}</DialogTitle>
                <p className="text-white/40 text-[8px] font-bold uppercase">Expediente Oficial</p>
              </div>
            </div>
            <div className="flex-1 relative bg-[#111] flex items-center justify-center p-4">
              {viewingDoc && <Image src={viewingDoc.url} alt={viewingDoc.label} fill className="object-contain" priority />}
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
