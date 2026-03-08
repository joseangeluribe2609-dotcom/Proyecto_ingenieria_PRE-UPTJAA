
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, IdCard, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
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
  const [showPassword, setShowPassword] = useState(false);
  const [nationality, setNationality] = useState("V");
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  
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
          // Si el admin existe en DB pero no en Auth, creamos la cuenta
          if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
            if (cleanPassword.length < 6) {
              toast({ variant: "destructive", title: "Contraseña Corta", description: "La contraseña administrativa debe tener al menos 6 caracteres." });
              setLoading(false);
              return;
            }
            try {
              await createUserWithEmailAndPassword(auth, emailToUse, cleanPassword);
            } catch (createError: any) {
              if (createError.code === 'auth/email-already-in-use') {
                toast({ variant: "destructive", title: "Error de Acceso", description: "Contraseña incorrecta para esta cuenta administrativa." });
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
        
        if (!regSnap.empty) {
          studentEmail = regSnap.docs[0].data().applicationEmail;
        }
      }

      if (studentEmail) {
        try {
          await signInWithEmailAndPassword(auth, studentEmail, cleanPassword);
        } catch (authError: any) {
          // Reparación de cuenta estudiantil (si existe en Firestore pero no en Auth)
          if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
            
            // Validación preventiva de longitud (auth/weak-password)
            if (cleanPassword.length < 6) {
              toast({ variant: "destructive", title: "Seguridad", description: "La contraseña debe tener al menos 6 caracteres para activar tu cuenta de seguridad." });
              setLoading(false);
              return;
            }

            try {
              await createUserWithEmailAndPassword(auth, studentEmail, cleanPassword);
            } catch (createError: any) {
              if (createError.code === 'auth/email-already-in-use') {
                toast({ variant: "destructive", title: "Contraseña Incorrecta", description: "La contraseña ingresada es incorrecta." });
                setLoading(false);
                return;
              }
              if (createError.code === 'auth/weak-password') {
                toast({ variant: "destructive", title: "Contraseña Débil", description: "Contraseña muy débil. Debe tener al menos 6 caracteres." });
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

      toast({ 
        variant: "destructive", 
        title: "Cédula no encontrada", 
        description: "Asegúrate de haberte registrado antes de iniciar sesión." 
      });

    } catch (error: any) {
      console.error("Login Error:", error);
      let msg = "Cédula o contraseña incorrectas.";
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        msg = "La contraseña ingresada es incorrecta.";
      } else if (error.message) {
        msg = error.message;
      }
      toast({ variant: "destructive", title: "Error de Acceso", description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 flex items-center gap-2 text-primary hover:text-accent transition-colors self-start sm:self-center">
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </Link>

      <Card className="w-full max-w-md shadow-xl border-none">
        <CardHeader className="text-center space-y-1">
          <div className="flex justify-center mb-4">
            <div className="relative w-32 h-32">
              <Image 
                src={logoImage?.imageUrl || ""} 
                alt="Logo Institucional" 
                fill 
                className="object-contain"
              />
            </div>
          </div>
          <CardTitle className="text-3xl font-black text-primary tracking-tight uppercase">ACCESO AL PORTAL</CardTitle>
          <CardDescription className="text-base font-medium">
            Ingresa tu cédula y clave registrada
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="cedula">Cédula de Identidad</Label>
              <div className="flex gap-2">
                <Select value={nationality} onValueChange={setNationality}>
                  <SelectTrigger className="w-[80px] h-12 rounded-xl">
                    <SelectValue placeholder="V/E" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="V">V</SelectItem>
                    <SelectItem value="E">E</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Input 
                    id="cedula" 
                    placeholder="Ej: 31964109" 
                    required 
                    className="pl-10 h-12 rounded-xl" 
                    value={cedula}
                    maxLength={10}
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => setCedula(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                  />
                  <IdCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  placeholder="••••••••"
                  className="pl-10 pr-10 h-12 rounded-xl"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full bg-primary font-black text-lg h-14 rounded-xl shadow-lg shadow-primary/20" disabled={loading}>
              {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : "Entrar al Sistema"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/register" className="text-accent font-black hover:underline uppercase tracking-tighter">
              Regístrate aquí
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
