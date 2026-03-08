
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Users, Calendar as CalendarIcon, Loader2, Settings2, UserPlus, Trash2, ChevronDown, User, Lock, RefreshCw, CalendarRange, Info, Eye, EyeOff
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, useDoc, useUser, setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, getDocs, where } from "firebase/firestore";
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

  // Filtrar administradores duplicados por cédula para la visualización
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
      
      // Verificar si ya existe un admin con esta cédula
      const existing = uniqueAdminList.find(a => {
        const cleanA = a.cedula?.includes('-') ? a.cedula.split('-')[1] : a.cedula;
        return cleanA === newAdmin.cedula;
      });

      if (existing) {
        toast({ variant: "destructive", title: "Ya registrado", description: "Esta cédula ya pertenece a un administrador del sistema." });
        setRegisteringAdmin(false);
        return;
      }

      if (uniqueAdminList.length >= 5) {
        toast({ 
          variant: "destructive", 
          title: "Límite Alcanzado", 
          description: "Ya existe el máximo de 5 administradores permitidos." 
        });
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

  const handleDeleteAdmin = (adminId: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, "roles_admin", adminId));
    toast({ title: "Admin Eliminado", description: "El acceso ha sido revocado permanentemente." });
    setSelectedAdminDetail(null);
  };

  if (!isClient || isUserLoading || loadingRole || loadingStudent || (isAuthorized && !adminList)) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <Navbar />
      <main className="container mx-auto px-6 pt-24 pb-10 space-y-10">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black text-primary tracking-tight uppercase flex items-center gap-3">
              <Settings2 className="h-10 w-10 text-accent" />
              ADMIN+ CONFIGURACIÓN
            </h1>
            <p className="text-primary/60 font-medium italic">Gestión de Personal y Parámetros Globales</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-10 space-y-8 h-fit">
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
                <Input 
                  required 
                  placeholder="0412..." 
                  value={newAdmin.phone} 
                  onChange={e => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setNewAdmin({...newAdmin, phone: val.slice(0, 13)});
                  }} 
                  className="h-12 rounded-xl"
                  inputMode="tel"
                  maxLength={13}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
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
                  <Input 
                    required 
                    placeholder="31..." 
                    value={newAdmin.cedula} 
                    onChange={e => setNewAdmin({...newAdmin, cedula: e.target.value.replace(/[^0-9]/g, '').slice(0, 10)})} 
                    className="h-12 rounded-xl flex-1" 
                    maxLength={10}
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2 col-span-2">
                <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Correo Electrónico</Label>
                <Input required type="email" placeholder="admin@uptjaa.edu.ve" value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Contraseña (6 dígitos)</Label>
                <div className="relative">
                  <Input 
                    required 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••" 
                    value={newAdmin.password} 
                    onChange={e => setNewAdmin({...newAdmin, password: e.target.value})} 
                    className="h-12 rounded-xl pr-10" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Repetir Contraseña</Label>
                <div className="relative">
                  <Input 
                    required 
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="••••••" 
                    value={newAdmin.confirmPassword} 
                    onChange={e => setNewAdmin({...newAdmin, confirmPassword: e.target.value})} 
                    className="h-12 rounded-xl pr-10" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <Button disabled={registeringAdmin} type="submit" className="col-span-2 h-16 bg-primary text-white font-black text-lg rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                {registeringAdmin ? <Loader2 className="animate-spin h-6 w-6" /> : "REGISTRAR ADMINISTRADOR"}
              </Button>
            </form>
          </Card>

          <Card className="border-none shadow-xl rounded-[3rem] bg-white p-10 h-fit">
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter mb-6 flex items-center gap-3">
              <Users className="h-8 w-8 text-accent" />
              Equipo Administrativo ({uniqueAdminList.length})
            </h3>
            <div className="space-y-4">
              {uniqueAdminList.map((admin) => (
                <div key={admin.id} className="group relative">
                  <div 
                    onClick={() => setSelectedAdminDetail(admin)}
                    className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl border-2 border-transparent hover:border-accent cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center font-black text-accent text-xl">
                        {(admin.name || admin.email || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black text-primary text-lg leading-none">
                          {admin.name ? `${admin.name} ${admin.lastname || ''}` : admin.email || 'Administrador'}
                        </p>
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
        </div>

        <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-12 space-y-10">
          <div className="text-center space-y-2">
            <h3 className="text-3xl font-black text-primary uppercase tracking-tighter flex items-center justify-center gap-3">
              <CalendarRange className="h-10 w-10 text-accent" />
              Periodo de Inscripciones
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="p-1 bg-accent/10 rounded-full cursor-help hover:bg-accent/20 transition-colors">
                    <Info className="h-6 w-6 text-accent" />
                  </div>
                </TooltipTrigger>
                <TooltipContent className="p-4 rounded-xl border-none shadow-xl bg-primary text-white max-w-xs text-center font-bold">
                  <p>Utiliza los cuadros de color azul oscuro para poner la fecha que se realizarán las inscripciones.</p>
                </TooltipContent>
              </Tooltip>
            </h3>
            <p className="text-muted-foreground font-medium text-lg">Selecciona el rango de fechas (Inicio y Cierre) en el calendario institucional.</p>
          </div>
          
          <div className="flex justify-center">
            <div className="border rounded-[3rem] p-10 bg-gray-50 shadow-inner w-full max-w-5xl">
              <CalendarUI 
                mode="range" 
                selected={dateRange} 
                onSelect={setDateRange} 
                numberOfMonths={2}
                locale={es} 
                captionLayout="dropdown"
                className="rounded-xl w-full"
              />
            </div>
          </div>

          {dateRange?.from && dateRange?.to && (
            <div className="max-w-2xl mx-auto bg-primary/5 border-2 border-dashed border-primary/20 p-8 rounded-[2rem] text-center animate-in fade-in zoom-in duration-500">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-3">Vista previa del aviso institucional:</p>
              <p className="text-3xl font-black text-primary tracking-tighter leading-tight">
                de <span className="text-accent">{format(dateRange.from, "dd")}</span> al <span className="text-accent">{format(dateRange.to, "dd")}</span> de <span className="text-accent uppercase">{format(dateRange.to, "MMMM", { locale: es })}</span> del <span className="text-accent">{format(dateRange.to, "yyyy")}</span>
              </p>
            </div>
          )}

          <div className="max-w-2xl mx-auto">
            <Button 
              onClick={handleSaveGlobalSettings} 
              disabled={savingSettings}
              className="w-full h-24 bg-accent text-white font-black text-2xl rounded-[2rem] shadow-2xl hover:scale-[1.01] transition-all border-b-8 border-accent-foreground/20"
            >
              {savingSettings ? <Loader2 className="animate-spin h-10 w-10" /> : "PUBLICAR PERIODO EN EL SISTEMA"}
            </Button>
          </div>
        </Card>

        <Dialog open={!!selectedAdminDetail} onOpenChange={() => setSelectedAdminDetail(null)}>
          <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden max-w-md">
            <div className="bg-primary p-8 text-white">
              <div className="p-4 bg-white/10 rounded-2xl w-fit mb-4"><User className="h-8 w-8 text-accent" /></div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">
                {selectedAdminDetail?.fullName || selectedAdminDetail?.name || 'Administrador'}
              </DialogTitle>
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
                  <p className="font-black text-primary">{selectedAdminDetail?.phone || 'No registrado'}</p>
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
      </main>
    </div>
  );
}
