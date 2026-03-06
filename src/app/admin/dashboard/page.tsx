
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Users, FileText, Calendar as CalendarIcon, TrendingUp, Eye, User, MessageSquare, Settings2, Loader2, BookOpen, RefreshCw
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, useDoc, useUser } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";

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

  const [isExpedienteOpen, setIsExpedienteOpen] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);

  const [adminNotes, setAdminNotes] = useState("");
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(undefined);
  const [appointmentMonth, setAppointmentMonth] = useState<Date | undefined>(undefined);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleFullReset = () => {
    window.location.reload();
  };

  useEffect(() => {
    if (isClient && !isUserLoading && !loadingRole && !loadingStudent) {
      if (!user) {
        router.push("/login");
        return;
      }
      const userCedula = studentProfile?.cedulaNumber?.split('-')[1] || studentProfile?.cedulaNumber;
      const isMasterAdmin = userCedula === "31964109" || ADMIN_CEDULAS.includes(userCedula);
      if (adminRole || isMasterAdmin) {
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
        router.push("/dashboard");
      }
    }
  }, [isClient, user, isUserLoading, adminRole, studentProfile, loadingRole, loadingStudent, router]);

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

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && loadingRegs)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-primary tracking-tight">Panel de Admisiones</h1>
            <p className="text-primary/60 font-medium italic">Control de expedientes - UPTJAA</p>
          </div>
          <div className="flex gap-4">
            <Button 
              onClick={handleFullReset}
              className="bg-accent text-white font-black h-14 px-8 rounded-xl shadow-xl flex items-center gap-3 border-b-4 border-accent-foreground/20 hover:scale-105 transition-all"
            >
              <RefreshCw className="h-6 w-6" />
              SINCRO BASE DE DATOS
            </Button>
            <Button className="bg-primary text-white font-black h-14 px-8 rounded-xl shadow-lg flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-accent" /> ADMIN+
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { title: "TOTAL", value: stats.total, icon: Users, color: "text-blue-600" },
            { title: "HOY", value: stats.hoy, icon: FileText, color: "text-gray-500" },
            { title: "CITAS", value: stats.citas, icon: CalendarIcon, color: "text-red-500" },
            { title: "APROBACIÓN", value: `${stats.tasa}%`, icon: TrendingUp, color: "text-green-600" },
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-xl rounded-[2rem] p-6 bg-white">
              <div className="p-3 bg-blue-50 rounded-xl w-fit mb-4"><stat.icon className="h-6 w-6 text-primary" /></div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.title}</p>
              <p className="text-4xl font-black text-primary">{stat.value}</p>
            </Card>
          ))}
        </div>

        <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-8 border-b border-gray-100 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-black text-primary">Aspirantes Registrados</CardTitle>
              <CardDescription>Lista de preinscripciones digitales</CardDescription>
            </div>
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
                <TableRow key={item.id} className="hover:bg-gray-50/50">
                  <TableCell className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-lg text-primary">{item.applicationFirstName} {item.applicationLastName}</span>
                      <span className="text-xs font-bold text-muted-foreground uppercase">{item.applicationCedulaNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-bold text-muted-foreground">{item.careerName}</TableCell>
                  <TableCell>
                    <Badge className={cn("rounded-full font-black text-[10px] uppercase", 
                      item.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 
                      item.status === 'Pendiente' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'
                    )}>{item.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedRegistration(item); setIsExpedienteOpen(true); }}>
                      <Eye className="h-5 w-5 text-gray-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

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

                  <div className="p-10 bg-gray-50 rounded-[3rem] border-2 border-dashed space-y-8">
                    <div className="flex items-center gap-3 text-primary"><MessageSquare className="h-6 w-6 text-accent" /><h4 className="font-black uppercase text-sm tracking-widest">Administración de Cita</h4></div>
                    <div className="space-y-4">
                      <Label className="font-black text-xs uppercase text-muted-foreground tracking-widest">Observaciones Institucionales</Label>
                      <span className="text-[10px] font-black text-accent uppercase tracking-widest ml-2">(Sugerencia: Revisar Notas Certificadas)</span>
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
