"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, IdCard, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { collection, query, where, getDocs, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();
  
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [nationality, setNationality] = useState("V");
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [isResetOpen, setIsResetOpen] = useState(false);
  
  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !auth) return;
    
    setLoading(true);
    
    const cleanCedula = cedula.trim();
    const cleanPassword = password.trim();
    const fullCedula = `${nationality}-${cleanCedula}`;
    const isAdminByCedula = ADMIN_CEDULAS.includes(cleanCedula);

    try {
      // 1. INTENTO DE ACCESO ADMINISTRATIVO
      const adminsRef = collection(db, "roles_admin");
      const qAdmin = query(adminsRef, where("cedula", "in", [fullCedula, cleanCedula]));
      const adminSnap = await getDocs(qAdmin);

      if (!adminSnap.empty || isAdminByCedula) {
        let adminDataFromDB = adminSnap.empty ? null : adminSnap.docs[0].data();
        
        if (adminDataFromDB?.isDisabled) {
          toast({ 
            variant: "destructive", 
            title: "Acceso Denegado", 
            description: "Esta cuenta administrativa ha sido inhabilitada por la institución." 
          });
          setLoading(false);
          return;
        }

        let emailToUse = adminDataFromDB?.email?.trim().toLowerCase();
        
        if (!emailToUse) {
          const studentsRef = collection(db, "students");
          const sQuery = query(studentsRef, where("cedulaNumber", "in", [fullCedula, cleanCedula]));
          const sSnap = await getDocs(sQuery);
          if (!sSnap.empty) emailToUse = sSnap.docs[0].data().email;
        }

        if (!emailToUse) emailToUse = `admin.${cleanCedula}@uptjaa.edu.ve`;

        try {
          await signInWithEmailAndPassword(auth, emailToUse, cleanPassword);
        } catch (authError: any) {
          if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
            if (cleanPassword.length < 6) {
              toast({ variant: "destructive", title: "Contraseña Corta", description: "La clave debe tener al menos 6 caracteres." });
              setLoading(false);
              return;
            }
            try {
              await createUserWithEmailAndPassword(auth, emailToUse, cleanPassword);
            } catch (createError: any) {
              if (createError.code === 'auth/email-already-in-use') {
                toast({ variant: "destructive", title: "Acceso Denegado", description: "Contraseña incorrecta para esta cuenta administrativa." });
                setLoading(false);
                return;
              }
              throw createError;
            }
          } else throw authError;
        }

        const currentUser = auth.currentUser;
        if (currentUser) {
          await setDocumentNonBlocking(doc(db, "roles_admin", currentUser.uid), {
            uid: currentUser.uid,
            cedula: fullCedula,
            email: emailToUse,
            role: "admin",
            isSuperior: cleanCedula === "31964109",
            lastLogin: new Date().toISOString()
          }, { merge: true });
        }
        
        toast({ title: "Acceso Administrativo", description: "Bienvenido al Panel de Gestión." });
        router.push("/admin/dashboard");
        return;
      }

      // 2. INTENTO DE ACCESO ESTUDIANTIL
      let studentEmail = "";
      const studentsRef = collection(db, "students");
      const studentQuery = query(studentsRef, where("cedulaNumber", "in", [fullCedula, cleanCedula]));
      const studentSnap = await getDocs(studentQuery);

      if (!studentSnap.empty) {
        studentEmail = studentSnap.docs[0].data().email;
      } else {
        const regsRef = collection(db, "preRegistrations");
        const regQuery = query(regsRef, where("applicationCedulaNumber", "in", [fullCedula, cleanCedula]));
        const regSnap = await getDocs(regQuery);
        if (!regSnap.empty) studentEmail = regSnap.docs[0].data().applicationEmail;
      }

      if (studentEmail) {
        try {
          await signInWithEmailAndPassword(auth, studentEmail, cleanPassword);
        } catch (authError: any) {
          if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
            if (cleanPassword.length < 6) {
              toast({ variant: "destructive", title: "Seguridad", description: "La clave debe tener al menos 6 caracteres." });
              setLoading(false);
              return;
            }
            try {
              await createUserWithEmailAndPassword(auth, studentEmail, cleanPassword);
            } catch (createError: any) {
              if (createError.code === 'auth/email-already-in-use') {
                toast({ variant: "destructive", title: "Error", description: "La clave ingresada es incorrecta." });
                setLoading(false);
                return;
              }
              throw createError;
            }
          } else throw authError;
        }
        
        toast({ title: "Acceso Exitoso", description: "Cargando tu expediente digital..." });
        router.push("/dashboard");
        return;
      }

      toast({ variant: "destructive", title: "Cédula no encontrada", description: "Asegúrate de haberte registrado antes de iniciar sesión." });

    } catch (error: any) {
      console.error("Login Error:", error);
      toast({ variant: "destructive", title: "Error de Acceso", description: "Cédula o contraseña incorrectas." });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!auth || !resetEmail) return;
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({ title: "Correo Enviado", description: "Revisa tu bandeja de entrada para restablecer tu contraseña." });
      setIsResetOpen(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo enviar el correo de recuperación." });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-4 flex items-center gap-2 text-primary hover:text-accent transition-colors self-start sm:self-center">
        <ArrowLeft className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-widest">Volver al inicio</span>
      </Link>

      <Card className="w-full max-w-sm shadow-xl border-none">
        <CardHeader className="text-center p-6 pb-2 space-y-1">
          <div className="flex justify-center mb-2">
            <div className="relative w-24 h-24">
              <Image 
                src={logoImage?.imageUrl || ""} 
                alt="Logo Institucional" 
                fill 
                priority
                sizes="96px"
                className="object-contain" 
              />
            </div>
          </div>
          <CardTitle className="text-2xl font-black text-primary tracking-tight uppercase">ACCESO AL PORTAL</CardTitle>
          <CardDescription className="text-sm font-medium">Ingresa tu cédula y clave registrada</CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-4">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cedula" className="text-xs font-bold uppercase text-muted-foreground">Cédula de Identidad</Label>
              <div className="flex gap-2">
                <Select value={nationality} onValueChange={setNationality}>
                  <SelectTrigger className="w-[70px] h-10 rounded-xl text-xs"><SelectValue placeholder="V/E" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="V" className="text-xs">V</SelectItem>
                    <SelectItem value="E" className="text-xs">E</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Input id="cedula" placeholder="Ej: 31964109" required className="pl-9 h-10 rounded-xl text-sm" value={cedula} maxLength={10} onChange={(e) => setCedula(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} />
                  <IdCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-xs font-bold uppercase text-muted-foreground">Contraseña</Label>
                <Dialog open={isResetOpen} onOpenChange={setIsResetOpen}>
                  <DialogTrigger asChild>
                    <button type="button" className="text-[10px] font-black text-accent hover:underline uppercase tracking-tighter">¿Olvidaste tu contraseña?</button>
                  </DialogTrigger>
                  <DialogContent className="max-w-[350px] rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-black uppercase text-primary">Recuperar Acceso</DialogTitle>
                      <DialogDescription className="text-xs">Ingresa tu correo electrónico registrado para enviarte un enlace de recuperación.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground">Correo Electrónico</Label>
                      <div className="relative">
                        <Input type="email" placeholder="usuario@uptjaa.edu.ve" className="pl-9 h-10 text-xs rounded-xl" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} />
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleResetPassword} disabled={resetLoading} className="w-full bg-primary font-black rounded-xl text-xs h-10">
                        {resetLoading ? <Loader2 className="animate-spin h-4 w-4" /> : "Enviar Enlace"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} required placeholder="••••••••" className="pl-9 pr-9 h-10 rounded-xl text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-muted-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full bg-primary font-black text-base h-11 rounded-xl shadow-lg shadow-primary/20 mt-2" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Entrar al Sistema"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 text-center p-6 pt-0">
          <p className="text-xs font-bold text-muted-foreground">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/register" className="text-accent font-black hover:underline uppercase tracking-tighter">Regístrate aquí</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
