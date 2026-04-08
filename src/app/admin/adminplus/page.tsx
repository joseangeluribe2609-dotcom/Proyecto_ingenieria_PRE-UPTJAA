"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Users, Calendar as CalendarIcon, Loader2, Settings2, UserPlus, UserCheck, UserX, ChevronDown, User, Lock, RefreshCw, CalendarRange, Info, Eye, EyeOff, History, BookOpen, Clock, CheckCircle2
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, useDoc, useUser, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, where } from "firebase/firestore";
import { format } from "date-fns";
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { DateRange } from "react-day-picker";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export default function AdminPlusPage() {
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

  const adminsQuery = useMemoFirebase(() => db ? query(collection(db, "roles_admin")) : null, [db]);
  const { data: adminList } = useCollection(adminsQuery);

  const uniqueAdminList = useMemo(() => {
    if (!adminList) return [];
    const seen = new Set();
    return adminList.filter(admin => {
      const cleanCedula = admin.cedula?.includes('-') ? admin.cedula.split('-')[1] : admin.cedula;
      if (!cleanCedula || seen.has(cleanCedula)) return false;
      seen.add(cleanCedula);
      return true;
    });
  }, [adminList]);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "appSettings", "enrollment") : null, [db]);
  const { data: globalSettings } = useDoc(settingsRef);

  const [selectedAdminDetail, setSelectedAdminDetail] = useState<any>(null);
  const [selectedAdminHistoryId, setSelectedAdminHistoryId] = useState<string | null>(null);

  const historyQuery = useMemoFirebase(() => (db && selectedAdminHistoryId) ? query(collection(db, "preRegistrations"), where("lastModifiedBy", "==", selectedAdminHistoryId)) : null, [db, selectedAdminHistoryId]);
  const { data: adminActivityHistory, isLoading: loadingHistory } = useCollection(historyQuery);

  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [savingSettings, setSavingSettings] = useState(false);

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (globalSettings) {
      setDateRange({
        from: globalSettings.startDate ? new Date(globalSettings.startDate) : undefined,
        to: globalSettings.endDate ? new Date(globalSettings.endDate) : undefined,
      });
    }
  }, [globalSettings]);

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

  const handleSaveGlobalSettings = () => {
    if (!db || !dateRange?.from || !dateRange?.to) {
      toast({ variant: "destructive", title: "Rango Incompleto", description: "Debes seleccionar una fecha de inicio y una de cierre en el calendario." });
      return;
    }
    setSavingSettings(true);
    setDocumentNonBlocking(doc(db, "appSettings", "enrollment"), {
      startDate: dateRange.from.toISOString(),
      endDate: dateRange.to.toISOString(),
      updatedBy: user?.uid,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    setTimeout(() => {
      setSavingSettings(false);
      toast({ title: "Configuración Actualizada", description: "El periodo de inscripciones ha sido publicado exitosamente." });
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
      const fullCedula = `${newAdmin.nationality}-${newAdmin.cedula}`;
      const existing = uniqueAdminList.find(a => {
        const cleanA = a.cedula?.includes('-') ? a.cedula.split('-')[1] : a.cedula;
        return cleanA === newAdmin.cedula;
      });

      if (existing) {
        toast({ variant: "destructive", title: "Ya registrado", description: "Esta cédula ya pertenece a un administrador del sistema." });
        setRegisteringAdmin(false);
        return;
      }

      if (uniqueAdminList.length >= 10) {
        toast({ variant: "destructive", title: "Límite Alcanzado", description: "Máximo de administradores alcanzado." });
        setRegisteringAdmin(false);
        return;
      }

      const adminId = `PRE_${newAdmin.nationality}_${newAdmin.cedula}`;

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
        isDisabled: false,
        createdAt: new Date().toISOString()
      }, { merge: true });

      toast({ title: "Registro Exitoso", description: "Administrador añadido correctamente al sistema." });
      setNewAdmin({ name: "", lastname: "", phone: "", email: "", cedula: "", password: "", confirmPassword: "", nationality: "V" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo registrar al administrador." });
    } finally {
      setRegisteringAdmin(false);
    }
  };

  const handleToggleAdminStatus = (admin: any) => {
    if (!db) return;
    const newStatus = !admin.isDisabled;
    updateDocumentNonBlocking(doc(db, "roles_admin", admin.id), {
      isDisabled: newStatus
    });
    toast({ 
      title: newStatus ? "Acceso Inhabilitado" : "Acceso Restaurado", 
      description: `El administrador ${admin.fullName || admin.email} ha sido ${newStatus ? 'inhabilitado' : 'habilitado'}.` 
    });
  };

  const historyAdmin = useMemo(() => {
    return uniqueAdminList.find(a => a.id === selectedAdminHistoryId);
  }, [uniqueAdminList, selectedAdminHistoryId]);

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && !adminList)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-4 pt-20 pb-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black text-primary tracking-tight uppercase flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-accent" />
              ADMIN+ CONFIGURACIÓN
            </h1>
            <p className="text-[10px] text-primary/60 font-medium italic">Gestión de Personal y Parámetros Globales</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-none shadow-lg rounded-2xl bg-white p-6 space-y-4 h-fit">
            <div>
              <h3 className="text-xl font-black text-primary uppercase tracking-tighter flex items-center gap-2">
                <UserPlus className="h-6 w-6 text-accent" />
                Nuevo Administrador
              </h3>
              <p className="text-[10px] text-muted-foreground font-medium">Registro de personal para la gestión de admisiones.</p>
            </div>

            <form onSubmit={handleRegisterNewAdmin} className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Nombre</Label>
                <Input required placeholder="Ej: Juan" value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})} className="h-9 rounded-lg text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Apellido</Label>
                <Input required placeholder="Ej: Perez" value={newAdmin.lastname} onChange={e => setNewAdmin({...newAdmin, lastname: e.target.value})} className="h-9 rounded-lg text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Teléfono</Label>
                <Input 
                  required 
                  placeholder="0412..." 
                  value={newAdmin.phone} 
                  onChange={e => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setNewAdmin({...newAdmin, phone: val.slice(0, 13)});
                  }} 
                  className="h-9 rounded-lg text-xs"
                  inputMode="tel"
                  maxLength={13}
                />
              </div>
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Cédula</Label>
                <div className="flex gap-1.5">
                  <Select value={newAdmin.nationality} onValueChange={v => setNewAdmin({...newAdmin, nationality: v})}>
                    <SelectTrigger className="w-14 h-9 rounded-lg text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="V">V</SelectItem>
                      <SelectItem value="E">E</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input 
                    required 
                    placeholder="31..." 
                    value={newAdmin.cedula} 
                    onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value.replace(/[^0-9]/g, '').slice(0, 10)})} 
                    className="h-9 rounded-lg flex-1 text-xs" 
                    maxLength={10}
                  />
                </div>
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Correo Electrónico</Label>
                <Input required type="email" placeholder="admin@uptjaa.edu.ve" value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} className="h-9 rounded-lg text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Contraseña (6 dígitos)</Label>
                <div className="relative">
                  <Input required type={showPassword ? "text" : "password"} placeholder="••••••" value={newAdmin.password} onChange={e => setNewAdmin({...newAdmin, password: e.target.value})} className="h-9 rounded-lg pr-8 text-xs" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="font-bold text-[8px] uppercase tracking-widest text-muted-foreground">Repetir Contraseña</Label>
                <div className="relative">
                  <Input required type={showConfirmPassword ? "text" : "password"} placeholder="••••••" value={newAdmin.confirmPassword} onChange={e => setNewAdmin({...newAdmin, confirmPassword: e.target.value})} className="h-9 rounded-lg pr-8 text-xs" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary">
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button disabled={registeringAdmin} type="submit" className="col-span-2 h-12 bg-primary text-white font-black text-sm rounded-xl shadow-md hover:scale-[1.02] transition-all">
                {registeringAdmin ? <Loader2 className="animate-spin h-5 w-5" /> : "REGISTRAR ADMINISTRADOR"}
              </Button>
            </form>
          </Card>

          <Card className="border-none shadow-lg rounded-2xl bg-white p-6 h-fit">
            <h3 className="text-xl font-black text-primary uppercase tracking-tighter mb-4 flex items-center gap-2">
              <Users className="h-6 w-6 text-accent" />
              Equipo Administrativo ({uniqueAdminList.length})
            </h3>
            <ScrollArea className="h-[400px]">
              <div className="space-y-2 pr-4">
                {uniqueAdminList.map((admin) => (
                  <div key={admin.id} className="group relative">
                    <div 
                      onClick={() => setSelectedAdminDetail(admin)}
                      className={cn("flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer", admin.isDisabled ? "bg-red-50/50 border-red-100 opacity-70" : "bg-gray-50 border-transparent hover:border-accent")}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn("h-8 w-8 rounded-full flex items-center justify-center font-black text-sm", admin.isDisabled ? "bg-red-100 text-red-600" : "bg-accent/10 text-accent")}>
                          {(admin.name || admin.email || "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-black text-primary text-sm leading-none">
                              {admin.name ? `${admin.name} ${admin.lastname || ''}` : admin.email || 'Administrador'}
                            </p>
                            {admin.isDisabled && <Badge className="bg-red-600 text-white text-[6px] h-3 uppercase px-1">Inactivo</Badge>}
                          </div>
                          <p className="text-[8px] font-bold text-muted-foreground uppercase mt-0.5">C.I: {admin.cedula}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          onClick={(e) => { e.stopPropagation(); setSelectedAdminHistoryId(admin.id); }}
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 text-primary hover:text-accent hover:bg-accent/10"
                        >
                          <History className="h-4 w-4" />
                        </Button>
                        {isSuperAdmin && admin.cedula !== "V-31964109" && (
                          <Button 
                            onClick={(e) => { e.stopPropagation(); handleToggleAdminStatus(admin); }}
                            variant="ghost" 
                            size="icon" 
                            className={cn("h-7 w-7", admin.isDisabled ? "text-green-500 hover:text-green-700" : "text-red-400 hover:text-red-600")}
                          >
                            {admin.isDisabled ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
        </div>

        <Card className="border-none shadow-lg rounded-2xl bg-white p-8 space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-black text-primary uppercase tracking-tighter flex items-center justify-center gap-2">
              <CalendarRange className="h-6 w-6 text-accent" />
              Periodo de Inscripciones
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="p-1 bg-accent/10 rounded-full cursor-help hover:bg-accent/20 transition-colors">
                    <Info className="h-4 w-4 text-accent" />
                  </div>
                </TooltipTrigger>
                <TooltipContent className="p-4 rounded-xl border-none shadow-2xl bg-primary text-white max-w-sm text-center font-medium text-xs leading-relaxed">
                  <p className="font-black uppercase text-[10px] text-accent mb-1 tracking-widest">Periodo Institucional</p>
                  <p>Establezca las fechas oficiales para la recepción de documentos en la sede. Este rango será visible para todos los aspirantes y les indicará cuándo deben acudir a la universidad.</p>
                </TooltipContent>
              </Tooltip>
            </h3>
          </div>
          
          <div className="flex justify-center">
            <div className="border rounded-2xl p-4 bg-gray-50 shadow-inner w-full max-w-2xl overflow-x-auto">
              <CalendarUI mode="range" selected={dateRange} onSelect={setDateRange} numberOfMonths={2} locale={es} captionLayout="dropdown" className="rounded-lg scale-90" />
            </div>
          </div>

          <div className="max-w-md mx-auto">
            <Button onClick={handleSaveGlobalSettings} disabled={savingSettings} className="w-full h-12 bg-accent text-white font-black text-sm rounded-xl shadow-md hover:scale-[1.01] transition-all border-b-4 border-accent-foreground/20">
              {savingSettings ? <Loader2 className="animate-spin h-6 w-6" /> : "PUBLICAR PERIODO"}
            </Button>
          </div>
        </Card>

        {/* Modal de Historial de Auditoría */}
        <Dialog open={!!selectedAdminHistoryId} onOpenChange={() => setSelectedAdminHistoryId(null)}>
          <DialogContent className="rounded-3xl border-none shadow-2xl p-0 overflow-hidden max-w-xl">
            <div className="bg-accent p-6 text-white">
              <div className="p-3 bg-white/10 rounded-xl w-fit mb-3"><History className="h-6 w-6 text-white" /></div>
              <DialogTitle className="text-xl font-black uppercase tracking-tight">Historial de Auditoría</DialogTitle>
              <DialogDescription className="text-white/70 font-bold uppercase tracking-widest text-[8px] mt-0.5">
                Actividad de {historyAdmin?.fullName || historyAdmin?.email}
              </DialogDescription>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-gray-50 rounded-xl border text-center">
                  <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Alumnos Gestionados</Label>
                  <p className="text-2xl font-black text-primary">{adminActivityHistory?.length || 0}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border text-center">
                  <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Última Actividad</Label>
                  <p className="font-black text-primary uppercase text-[9px]">
                    {adminActivityHistory && adminActivityHistory.length > 0 
                      ? format(new Date(adminActivityHistory[0].lastModifiedAt), "dd/MM/yyyy HH:mm") 
                      : 'Sin registros'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-black text-primary uppercase text-[10px] tracking-widest flex items-center gap-2">
                  <BookOpen className="h-3 w-3 text-accent" /> Registros Modificados
                </h4>
                <ScrollArea className="h-[200px] rounded-xl border border-dashed p-3">
                  {loadingHistory ? (
                    <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-accent" /></div>
                  ) : adminActivityHistory && adminActivityHistory.length > 0 ? (
                    <div className="space-y-2">
                      {adminActivityHistory.map((reg: any) => (
                        <div key={reg.id} className="p-3 bg-white border rounded-lg flex items-center justify-between group hover:shadow-sm">
                          <div>
                            <p className="font-black text-primary uppercase text-xs">{reg.applicationFirstName} {reg.applicationLastName}</p>
                            <p className="text-[8px] font-bold text-muted-foreground uppercase">{reg.careerName}</p>
                          </div>
                          <div className="text-right">
                            <Badge className={cn("text-[6px] h-4 uppercase font-black px-1.5", 
                              reg.status === 'Aprobado' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                            )}>{reg.status}</Badge>
                            <p className="text-[6px] font-bold text-muted-foreground mt-0.5">{format(new Date(reg.lastModifiedAt), "dd MMM, HH:mm", { locale: es })}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-1">
                      <Clock className="h-6 w-6 opacity-20" />
                      <p className="font-bold text-[8px] uppercase tracking-widest">No hay actividad registrada</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
            <DialogFooter className="p-6 bg-gray-50 border-t">
              <Button onClick={() => setSelectedAdminHistoryId(null)} className="w-full bg-primary font-bold rounded-lg h-10 text-xs">Cerrar Auditoría</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!selectedAdminDetail} onOpenChange={() => setSelectedAdminDetail(null)}>
          <DialogContent className="rounded-3xl border-none shadow-2xl p-0 overflow-hidden max-sm">
            <div className="bg-primary p-6 text-white">
              <div className="p-3 bg-white/10 rounded-xl w-fit mb-3"><User className="h-6 w-6 text-accent" /></div>
              <DialogTitle className="text-xl font-black uppercase tracking-tight">
                {selectedAdminDetail?.fullName || selectedAdminDetail?.name || 'Administrador'}
              </DialogTitle>
              <DialogDescription className="text-white/60 font-bold uppercase tracking-widest text-[8px] mt-0.5">Expediente Administrativo</DialogDescription>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Cédula</Label>
                  <p className="font-black text-primary text-xs">{selectedAdminDetail?.cedula}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Teléfono</Label>
                  <p className="font-black text-primary text-xs">{selectedAdminDetail?.phone || 'No registrado'}</p>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg border">
                <Label className="text-[8px] font-black uppercase text-muted-foreground block mb-0.5">Correo Institucional</Label>
                <p className="font-black text-primary text-xs truncate">{selectedAdminDetail?.email}</p>
              </div>
              <div className={cn("p-3 rounded-lg border-2 border-dashed", selectedAdminDetail?.isDisabled ? "bg-red-50 border-red-200" : "bg-accent/5 border-accent/20")}>
                <Label className={cn("text-[8px] font-black uppercase block mb-0.5", selectedAdminDetail?.isDisabled ? "text-red-600" : "text-accent")}>Estatus de Cuenta</Label>
                <p className="font-black text-primary uppercase text-xs">{selectedAdminDetail?.isDisabled ? "INHABILITADO" : "ACTIVO"}</p>
              </div>
            </div>
            <DialogFooter className="p-6 bg-gray-50 border-t">
              <Button onClick={() => setSelectedAdminDetail(null)} className="w-full bg-primary font-bold rounded-lg h-10 text-xs">Cerrar Detalle</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
