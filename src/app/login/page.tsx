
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
import { useAuth, useFirestore } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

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
    
    try {
      // 1. Buscar el correo electrónico asociado a la cédula en Firestore
      const fullCedula = `${nationality}-${cedula}`;
      const studentsRef = collection(db, "students");
      const q = query(studentsRef, where("cedulaNumber", "==", fullCedula));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Expediente no encontrado",
          description: "La cédula ingresada no está registrada. Por favor, crea tu expediente en la página de registro.",
        });
        setLoading(false);
        return;
      }

      // 2. Obtener el correo del primer documento encontrado
      const studentData = querySnapshot.docs[0].data();
      const email = studentData.email;

      // 3. Iniciar sesión con el correo obtenido y la contraseña proporcionada
      // Firebase requiere mínimo 6 caracteres. Si el usuario pone menos, fallará.
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 4. Verificar si es administrador para redirigir correctamente
      const adminDocRef = doc(db, "roles_admin", user.uid);
      const adminDoc = await getDoc(adminDocRef);

      toast({
        title: "Acceso Exitoso",
        description: adminDoc.exists() ? "Bienvenido al Panel Administrativo UPTJAA." : "Bienvenido al portal de estudiantes.",
      });
      
      if (adminDoc.exists()) {
        router.push("/admin/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      let message = "Cédula o contraseña incorrecta.";
      
      if (error.code === 'auth/wrong-password') message = "La contraseña ingresada es incorrecta.";
      if (error.code === 'auth/invalid-credential') message = "Credenciales inválidas. Verifica tus datos.";
      if (error.code === 'auth/user-not-found') message = "No existe un usuario con estas credenciales.";
      if (error.code === 'auth/network-request-failed') message = "Error de conexión. Revisa tu internet.";
      
      toast({
        variant: "destructive",
        title: "Error de Acceso",
        description: message,
      });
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
            Ingresa tu cédula y contraseña oficial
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
                    placeholder="27123456" 
                    required 
                    className="pl-10 h-12 rounded-xl" 
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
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
              {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : "Entrar"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="text-accent font-black hover:underline uppercase tracking-tighter">
              Crea tu expediente aquí
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
