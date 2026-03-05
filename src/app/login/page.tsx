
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
import { useAuth, useFirestore, setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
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
    setLoading(true);
    
    const cleanCedula = cedula.trim();
    const cleanPassword = password.trim();
    const fullCedula = `${nationality}-${cleanCedula}`;

    try {
      // 1. Búsqueda prioritaria en Administradores (Colección roles_admin)
      const adminsRef = collection(db, "roles_admin");
      const adminQuery = query(adminsRef, where("cedula", "in", [fullCedula, cleanCedula]));
      const adminSnap = await getDocs(adminQuery);

      if (!adminSnap.empty) {
        const adminDoc = adminSnap.docs[0];
        const adminData = adminDoc.data();
        
        // Verificamos la contraseña directamente contra el expediente (comparación exacta pero limpia)
        if (adminData.password?.toString().trim() === cleanPassword) {
          const emailToUse = adminData.email?.trim().toLowerCase();
          
          if (!emailToUse || !emailToUse.includes('@')) {
            toast({ variant: "destructive", title: "Expediente Incompleto", description: "El administrador no tiene un correo válido." });
            setLoading(false);
            return;
          }

          let userUid = "";
          try {
            // Intentamos loguear con Firebase Auth
            const userCred = await signInWithEmailAndPassword(auth, emailToUse, cleanPassword);
            userUid = userCred.user.uid;
          } catch (authError: any) {
            // Si no existe la cuenta técnica o hay error de credenciales pero la clave de Firestore es correcta, sincronizamos
            if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential' || authError.code === 'auth/invalid-email' || authError.code === 'auth/wrong-password') {
              try {
                // Intentamos crear la cuenta si no existe o si la clave fue actualizada en Firestore
                const newCred = await createUserWithEmailAndPassword(auth, emailToUse, cleanPassword);
                userUid = newCred.user.uid;
              } catch (createError: any) {
                // Si la creación falla porque ya existe el correo pero con otra clave en Auth
                if (createError.code === 'auth/email-already-in-use') {
                   // En este prototipo, si la clave de Firestore es correcta pero la de Auth no, informamos al usuario
                   toast({ variant: "destructive", title: "Error de Sincronización", description: "La clave en el expediente no coincide con la de acceso técnico. Contacte al Admin Superior." });
                   setLoading(false);
                   return;
                }
                throw createError;
              }
            } else {
              throw authError;
            }
          }

          // Sincronizar el UID de Auth con el documento roles_admin
          if (adminDoc.id !== userUid) {
            const newAdminRef = doc(db, "roles_admin", userUid);
            setDocumentNonBlocking(newAdminRef, {
              ...adminData,
              uid: userUid
            }, { merge: true });
            
            if (adminDoc.id.length < 20 || adminDoc.id !== adminData.uid) {
              deleteDocumentNonBlocking(doc(db, "roles_admin", adminDoc.id));
            }
          }
          
          toast({ title: "Acceso Administrativo", description: `Bienvenido, ${adminData.name}.` });
          router.push("/admin/dashboard");
          return;
        } else {
          toast({ variant: "destructive", title: "Error", description: "La contraseña es incorrecta para este administrador." });
          setLoading(false);
          return;
        }
      }

      // 2. Si no es admin en roles_admin, buscamos en Estudiantes
      const studentsRef = collection(db, "students");
      const studentQuery = query(studentsRef, where("cedulaNumber", "in", [fullCedula, cleanCedula]));
      const studentSnap = await getDocs(studentQuery);

      if (!studentSnap.empty) {
        const studentData = studentSnap.docs[0].data();
        const studentEmail = studentData.email?.trim();
        
        await signInWithEmailAndPassword(auth, studentEmail, cleanPassword);
        
        if (cleanCedula === "31964109" || ADMIN_CEDULAS.includes(cleanCedula)) {
          router.push("/admin/dashboard");
        } else {
          router.push("/dashboard");
        }
        return;
      }

      toast({ variant: "destructive", title: "No encontrado", description: "La cédula ingresada no está registrada." });

    } catch (error: any) {
      console.error("Login error:", error);
      toast({ variant: "destructive", title: "Error de Acceso", description: "Cédula o contraseña inválida." });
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
                    onChange={(e) => setCedula(e.target.value)}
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
