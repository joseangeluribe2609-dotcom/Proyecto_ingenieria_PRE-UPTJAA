"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, User, Phone, IdCard, Lock, Mail, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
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
    phonePrefix: "0412",
    phone: "",
    cedula: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const logoImage = PlaceHolderImages.find(img => img.id === "university-logo");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !auth) return;
    
    // Saneamiento riguroso de datos
    const email = formData.email.trim().toLowerCase();
    const password = formData.password.trim();
    const confirmPassword = formData.confirmPassword.trim();

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Contraseñas no coinciden", description: "Asegúrate de escribir la misma clave en ambos campos." });
      return;
    }

    if (password.length < 6) {
      toast({ variant: "destructive", title: "Contraseña muy corta", description: "La clave debe tener al menos 6 caracteres por seguridad." });
      return;
    }

    setLoading(true);

    try {
      // Intento de creación de usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const fullCedula = `${nationality}-${formData.cedula}`;
      const fullPhone = `${formData.phonePrefix}${formData.phone}`;
      const isActuallyAdmin = formData.cedula === "31964109" || ADMIN_CEDULAS.includes(formData.cedula);
      
      // Guardar perfil de estudiante
      const studentRef = doc(db, "students", user.uid);
      setDocumentNonBlocking(studentRef, {
        id: user.uid,
        firstName: formData.name.trim(),
        lastName: formData.lastname.trim(),
        email: email,
        phoneNumber: fullPhone,
        cedulaNumber: fullCedula,
        registrationDateTime: new Date().toISOString()
      }, { merge: true });
      
      // Si es administrador por cédula, crear también su rol administrativo
      if (isActuallyAdmin) {
        const adminRef = doc(db, "roles_admin", user.uid);
        setDocumentNonBlocking(adminRef, {
          uid: user.uid,
          name: formData.name.trim(),
          lastname: formData.lastname.trim(),
          fullName: `${formData.name.trim()} ${formData.lastname.trim()}`,
          cedula: fullCedula,
          email: email,
          phone: fullPhone,
          role: "admin",
          isSuperior: formData.cedula === "31964109",
          createdAt: new Date().toISOString()
        }, { merge: true });

        toast({
          title: "Acceso Administrativo Habilitado",
          description: "Bienvenido. Redirigiendo directamente al panel de admisiones...",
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
      // Manejo centralizado de errores de Firebase Auth
      let title = "Error en Registro";
      let message = "Hubo un problema al crear tu cuenta. Intenta de nuevo más tarde.";
      
      if (error.code === 'auth/email-already-in-use') {
        title = "Correo ya registrado";
        message = "Este correo electrónico ya está asociado a una cuenta. ¿Deseas iniciar sesión?";
      } else if (error.code === 'auth/invalid-email') {
        title = "Correo inválido";
        message = "El formato del correo electrónico no es correcto. Verifica que no tenga espacios.";
      } else if (error.code === 'auth/weak-password') {
        title = "Contraseña débil";
        message = "La clave es demasiado sencilla. Usa al menos 6 caracteres combinados.";
      } else if (error.code === 'auth/network-request-failed') {
        title = "Error de red";
        message = "No se pudo conectar con el servidor. Revisa tu conexión a internet.";
      }
      
      toast({
        variant: "destructive",
        title: title,
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    if (id === 'phone' || id === 'cedula') {
      const numericValue = value.replace(/[^0-9]/g, '');
      const limit = id === 'phone' ? 7 : 10;
      setFormData(prev => ({ ...prev, [id]: numericValue.slice(0, limit) }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-3 flex items-center gap-2 text-primary hover:text-accent transition-colors self-start sm:self-center">
        <ArrowLeft className="h-4 w-4" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Volver al inicio</span>
      </Link>

      <Card className="w-full max-w-lg shadow-xl border-none">
        <CardHeader className="text-center space-y-1.5 p-5 pb-1">
          <div className="flex justify-center mb-1">
            <div className="relative w-20 h-20">
              <Image 
                src={logoImage?.imageUrl || ""} 
                alt="Logo Institucional" 
                fill 
                className="object-contain"
              />
            </div>
          </div>
          <CardTitle className="text-xl font-black text-primary tracking-tighter uppercase">CREAR EXPEDIENTE DIGITAL</CardTitle>
          <CardDescription className="text-xs font-medium">
            Completa tus datos para formalizar tu solicitud.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-2">
          <form onSubmit={handleRegister} className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-[10px] font-bold uppercase text-muted-foreground">Nombre</Label>
              <div className="relative">
                <Input id="name" required className="pl-8 h-9 rounded-lg text-xs" value={formData.name} onChange={handleInputChange} placeholder="Ej: Juan" />
                <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastname" className="text-[10px] font-bold uppercase text-muted-foreground">Apellido</Label>
              <div className="relative">
                <Input id="lastname" required className="pl-8 h-9 rounded-lg text-xs" value={formData.lastname} onChange={handleInputChange} placeholder="Ej: Perez" />
                <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone" className="text-[10px] font-bold uppercase text-muted-foreground">Teléfono</Label>
              <div className="flex gap-1.5">
                <Select 
                  value={formData.phonePrefix} 
                  onValueChange={(val) => setFormData(prev => ({ ...prev, phonePrefix: val }))}
                >
                  <SelectTrigger className="w-[75px] h-9 rounded-lg text-[10px]">
                    <SelectValue placeholder="0412" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0414" className="text-xs">0414</SelectItem>
                    <SelectItem value="0424" className="text-xs">0424</SelectItem>
                    <SelectItem value="0412" className="text-xs">0412</SelectItem>
                    <SelectItem value="0422" className="text-xs">0422</SelectItem>
                    <SelectItem value="0416" className="text-xs">0416</SelectItem>
                    <SelectItem value="0426" className="text-xs">0426</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Input 
                    id="phone" 
                    required 
                    className="pl-8 h-9 rounded-lg text-xs" 
                    inputMode="tel" 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                    maxLength={7}
                    placeholder="1234567"
                  />
                  <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="cedula" className="text-[10px] font-bold uppercase text-muted-foreground">Cédula</Label>
              <div className="flex gap-1.5">
                <Select value={nationality} onValueChange={setNationality}>
                  <SelectTrigger className="w-[60px] h-9 rounded-lg text-[10px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="V" className="text-xs">V</SelectItem>
                    <SelectItem value="E" className="text-xs">E</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Input 
                    id="cedula" 
                    required 
                    className="pl-8 h-9 rounded-lg text-xs" 
                    value={formData.cedula} 
                    onChange={handleInputChange} 
                    maxLength={10}
                    placeholder="Ej: 31964109"
                  />
                  <IdCard className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase text-muted-foreground">Correo Electrónico</Label>
              <div className="relative">
                <Input id="email" type="email" required className="pl-8 h-9 rounded-lg text-xs" value={formData.email} onChange={handleInputChange} placeholder="usuario@ejemplo.com" />
                <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="password" className="text-[10px] font-bold uppercase text-muted-foreground">Contraseña (Mín. 6 caracteres)</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} required className="pl-8 pr-8 h-9 rounded-lg text-xs" value={formData.password} onChange={handleInputChange} placeholder="••••••••" />
                <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-primary transition-colors">
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="confirmPassword" className="text-[10px] font-bold uppercase text-muted-foreground">Confirmar Contraseña</Label>
              <div className="relative">
                <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} required className="pl-8 pr-8 h-9 rounded-lg text-xs" value={formData.confirmPassword} onChange={handleInputChange} placeholder="Repite tu contraseña" />
                <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-primary transition-colors">
                  {showConfirmPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary sm:col-span-2 mt-1 font-black h-10 text-sm rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] transition-all" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Registrar y Acceder"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center pb-5">
          <p className="text-[10px] font-bold text-muted-foreground">
            ¿Ya tienes cuenta? <Link href="/login" className="text-accent hover:underline uppercase tracking-tighter ml-1">Inicia Sesión aquí</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
