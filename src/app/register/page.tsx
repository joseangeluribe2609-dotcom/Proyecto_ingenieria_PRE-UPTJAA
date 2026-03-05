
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

    // Firebase requiere mínimo 6 caracteres. Informamos al usuario.
    if (formData.password.length < 6) {
      toast({
        variant: "destructive",
        title: "Seguridad Requerida",
        description: "Por seguridad de Firebase, la contraseña debe tener al menos 6 caracteres (ej: 319640).",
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

      // 3. Si es una cédula administrativa (V-31964109), otorgar rol de admin automáticamente
      if (ADMIN_CEDULAS.includes(formData.cedula)) {
        const adminRef = doc(db, "roles_admin", user.uid);
        setDocumentNonBlocking(adminRef, {
          uid: user.uid,
          name: `${formData.name} ${formData.lastname}`,
          cedula: fullCedula,
          email: formData.email,
          role: "admin",
          createdAt: new Date().toISOString()
        }, { merge: true });
        
        toast({
          title: "¡Bienvenido, Administrador!",
          description: "Tu cuenta oficial ha sido creada con privilegios de gestión.",
        });
        router.push("/admin/dashboard");
      } else {
        toast({
          title: "¡Registro Exitoso!",
          description: "Tu expediente digital ha sido creado correctamente.",
        });
        router.push("/dashboard");
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      let message = "No se pudo completar el registro.";
      if (error.code === 'auth/email-already-in-use') message = "Este correo electrónico ya está en uso.";
      if (error.code === 'auth/invalid-email') message = "El formato del correo es inválido.";
      if (error.code === 'auth/weak-password') message = "La contraseña debe tener al menos 6 caracteres.";
      
      toast({
        variant: "destructive",
        title: "Error en el Proceso",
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
            Completa tus datos reales para el registro oficial en la base de datos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="name">Nombre</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-accent cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Escribe tu primer nombre tal como aparece en tu cédula</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="relative">
                <Input 
                  id="name" 
                  placeholder="Ej: Juan" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="lastname">Apellido</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-accent cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Escribe tu primer apellido tal como aparece en tu cédula</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="relative">
                <Input 
                  id="lastname" 
                  placeholder="Ej: Perez" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.lastname}
                  onChange={handleInputChange}
                />
                <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono de Contacto</Label>
              <div className="relative">
                <Input 
                  id="phone" 
                  placeholder="04120000000" 
                  required 
                  className="pl-10 h-12 rounded-xl" 
                  inputMode="tel"
                  pattern="[0-9]*"
                  maxLength={11}
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                <Phone className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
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
                    value={formData.cedula}
                    onChange={handleInputChange}
                  />
                  <IdCard className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">Correo Institucional / Personal</Label>
              <div className="relative">
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="estudiante@correo.com" 
                  required 
                  className="pl-10 h-12 rounded-xl"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="password">Crear Contraseña (Min. 6 caracteres)</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  className="pl-10 pr-10 h-12 rounded-xl"
                  value={formData.password}
                  onChange={handleInputChange}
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
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="confirmPassword">Repetir Contraseña</Label>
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
                  className="absolute right-3 top-3.5 text-muted-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary sm:col-span-2 mt-4 font-black h-16 text-xl rounded-2xl shadow-xl hover:scale-[1.01] transition-all" disabled={loading}>
              {loading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : "Finalizar Registro Oficial"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center pb-8">
          <p className="text-sm font-bold text-muted-foreground">
            ¿Ya tienes un expediente?{" "}
            <Link href="/login" className="text-accent hover:underline uppercase tracking-tighter">
              Inicia Sesión aquí
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
