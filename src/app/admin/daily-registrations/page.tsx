
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  CalendarDays, Loader2, ArrowLeft, TrendingUp, Calendar as CalendarIcon, Users, User, BookOpen, ChevronRight, Search, Clock
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { useFirestore, useCollection, useMemoFirebase, useDoc, useUser } from "@/firebase";
import { collection, doc, query, orderBy } from "firebase/firestore";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from "@/lib/utils";

export default function DailyRegistrationsPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const [isClient, setIsClient] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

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

  const dailyStats = useMemo(() => {
    if (!registrations) return [];
    const groups: Record<string, number> = {};
    registrations.forEach(r => {
      if (r.submissionDateTime) {
        const date = format(new Date(r.submissionDateTime), 'yyyy-MM-dd');
        groups[date] = (groups[date] || 0) + 1;
      }
    });
    return Object.entries(groups)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [registrations]);

  const studentsOfSelectedDate = useMemo(() => {
    if (!selectedDate || !registrations) return [];
    return registrations.filter(r => {
      if (!r.submissionDateTime) return false;
      return format(new Date(r.submissionDateTime), 'yyyy-MM-dd') === selectedDate;
    });
  }, [selectedDate, registrations]);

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
              <CalendarDays className="h-8 w-8 text-accent" />
              Historial de Captación
            </h1>
            <p className="text-xs md:text-sm text-primary/60 font-medium italic">Estadísticas de registros diarios UPTJAA</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl rounded-[2rem] bg-white overflow-hidden">
              <CardHeader className="bg-primary p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                  <TrendingUp className="h-32 w-32" />
                </div>
                <div className="relative z-10 space-y-1">
                  <CardTitle className="text-2xl font-black uppercase tracking-tight">Registros Diarios</CardTitle>
                  <CardDescription className="text-white/70 font-bold text-xs uppercase tracking-widest">Presiona una fecha para ver los aspirantes</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-350px)] min-h-[400px]">
                  <div className="p-6 space-y-3">
                    {dailyStats.length > 0 ? (
                      dailyStats.map((day, idx) => (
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
                              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-0.5">Captación</p>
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
                        <Users className="h-16 w-16" />
                        <p className="font-black uppercase text-sm tracking-[0.3em]">No hay registros para mostrar</p>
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
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Resumen Ejecutivo</h3>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-tight">Métricas de rendimiento en captación digital.</p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Días con Actividad</span>
                  <span className="text-4xl font-black text-primary">{dailyStats.length}</span>
                </div>
                <div className="p-6 bg-gray-50 rounded-3xl border-2 border-dashed flex flex-col items-center text-center group hover:bg-white hover:border-accent transition-all">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Promedio Diario</span>
                  <span className="text-4xl font-black text-primary">
                    {dailyStats.length > 0 ? (registrations!.length / dailyStats.length).toFixed(1) : 0}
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

        {/* Modal de Detalle de Estudiantes por Fecha */}
        <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
          <DialogContent className="max-w-2xl rounded-3xl border-none shadow-2xl p-0 overflow-hidden">
            <DialogHeader className="bg-accent p-6 text-white">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-2xl">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-black uppercase tracking-tight leading-none">
                    Aspirantes del Día
                  </DialogTitle>
                  <DialogDescription className="text-white/70 font-bold uppercase tracking-widest text-[10px] mt-1">
                    {selectedDate ? format(new Date(selectedDate + 'T12:00:00'), "EEEE dd 'de' MMMM, yyyy", { locale: es }) : ''}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            
            <div className="p-6">
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {studentsOfSelectedDate.length > 0 ? (
                    studentsOfSelectedDate.map((reg) => (
                      <div key={reg.id} className="p-4 bg-gray-50 border rounded-2xl flex items-center justify-between group hover:bg-white hover:border-accent hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <p className="font-black text-primary text-sm uppercase leading-none">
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
                          <p className="text-[8px] font-bold text-muted-foreground uppercase mt-1 flex items-center justify-end gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {format(new Date(reg.submissionDateTime), 'HH:mm')}
                          </p>
                        </div>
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
                Cerrar Detalle
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
