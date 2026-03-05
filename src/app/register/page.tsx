
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, User, Phone, IdCard, Lock, Mail, Info, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc } from "firebase/firestore";
import { ADMIN_CEDULAS } from "@/lib/auth-constants";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [nationality, setNationality] = useState("V");
  const [formData, setFormData] = useState({
    name: "",
    lastname: "",
    phone: "",
    cedula: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error de validación",
        description: "Las contraseñas no coinciden.",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        variant: "destructive",
        title: "Contraseña muy corta",
        description: "La contraseña debe tener al menos 6 caracteres.",
      });
      return;
    }

    setLoading(true);

    try {
      // 1. Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Guardar datos adicionales en Firestore
      const studentRef = doc(db, "students", user.uid);
      const fullCedula = `${nationality}-${formData.cedula}`;
      
      setDocumentNonBlocking(studentRef, {
        id: user.uid,
        firstName: formData.name,
        lastName: formData.lastname,
        email: formData.email,
        phoneNumber: formData.phone,
        cedulaNumber: fullCedula,
        registrationDateTime: new Date().toISOString()
      }, { merge: true });

      // 3. Verificar si es una cédula de administrador para asignar el rol
      let isActuallyAdmin = false;
      if (ADMIN_CEDULAS.includes(formData.cedula)) {
        isActuallyAdmin = true;
        const adminRef = doc(db, "roles_admin", user.uid);
        setDocumentNonBlocking(adminRef, {
          uid: user.uid,
          name: `${formData.name} ${formData.lastname}`,
          cedula: fullCedula,
          email: formData.email,
          role: "admin",
          isSuperior: formData.cedula === "31964109",
          createdAt: new Date().toISOString()
        }, { merge: true });
      }

      toast({
        title: isActuallyAdmin ? "¡Acceso Administrativo Superior!" : "¡Expediente Creado!",
        description: isActuallyAdmin 
          ? "Bienvenido, Jose Fermin. Accediendo directamente al panel de control." 
          : "Te has registrado correctamente en el sistema.",
      });

      // Redirección inmediata según el rol
      if (isActuallyAdmin) {
        router.push("/admin/dashboard");
      } else {
        router.push("/dashboard");
      }
      
    } catch (error: any) {
      console.error("Registration error:", error);
      let message = "Hubo un problema al crear tu cuenta.";
      if (error.code === 'auth/email-already-in-use') message = "Este correo ya está en uso. Por favor, intenta iniciar sesión.";
      
      toast({
        variant: "destructive",
        title: "Error en Registro",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 flex items-center gap-2 text-primary hover:text-accent transition-colors self-start sm:self-center">
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </Link>

      <Card className="w-full max-w-2xl shadow-xl border-none">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="relative w-40 h-40">
              <Image 
                src={logoImage?.imageUrl || ""} 
                alt="Logo Institucional" 
                fill 
                className="object-contain"
              />
            </div>
          </div>
          <CardTitle className="text-4xl font-black text-primary tracking-tighter uppercase">CREAR EXPEDIENTE DIGITAL</CardTitle>
          <CardDescription className="text-lg font-medium">
            Completa tus datos para formalizar tu solicitud.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <div className="relative">
                <Input 
                  id="name" 
                  placeholder="Ej: Jose" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastname">Apellido</Label>
              <div className="relative">
                <Input 
                  id="lastname" 
                  placeholder="Ej: Fermin" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.lastname}
                  onChange={handleInputChange}
                />
                <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <div className="relative">
                <Input 
                  id="phone" 
                  placeholder="Ej: 04248842202" 
                  required 
                  className="pl-10 h-12 rounded-xl" 
                  inputMode="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                <Phone className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cedula">Cédula</Label>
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
                    value={formData.cedula}
                    onChange={handleInputChange}
                  />
                  <IdCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <div className="relative">
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="joseangeluribe2609@gmail.com" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="password">Contraseña (Mínimo 6 caracteres)</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  placeholder="Clave: 262600"
                  className="pl-10 pr-10 h-12 rounded-xl"
                  value={formData.password}
                  onChange={handleInputChange}
                />
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-muted-foreground hover:text-primary"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
              <div className="relative">
                <Input 
                  id="confirmPassword" 
                  type={showConfirmPassword ? "text" : "password"} 
                  required 
                  className="pl-10 pr-10 h-12 rounded-xl"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                />
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3.5 text-muted-foreground hover:text-primary"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary sm:col-span-2 mt-4 font-black h-16 text-xl rounded-2xl shadow-xl transition-all" disabled={loading}>
              {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : "Registrar y Acceder al Panel"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center pb-8">
          <p className="text-sm font-bold text-muted-foreground">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-accent hover:underline uppercase tracking-tighter">
              Inicia Sesión aquí
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
