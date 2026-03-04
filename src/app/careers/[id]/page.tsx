
"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { careers } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  FileCheck, 
  ShieldCheck, 
  AlertCircle,
  CheckCircle2,
  Upload,
  Mail,
  IdCard,
  Info,
  MapPin,
  UserCircle
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, subYears } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function CareerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const career = careers.find(c => c.id === id);
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Cálculo del año máximo permitido (ajustado a 15 años para incluir 2009 y 2010)
  const currentYear = new Date().getFullYear();
  const maxAllowedYear = currentYear - 15;

  if (!career) return <div>Carrera no encontrada</div>;

  const careerImg = PlaceHolderImages.find(img => img.id === career.imageKey);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date) {
      toast({
        variant: "destructive",
        title: "Dato Requerido",
        description: "Por favor, selecciona tu fecha de nacimiento.",
      });
      return;
    }

    const selectedYear = date.getFullYear();
    if (selectedYear < 1950) {
      toast({
        variant: "destructive",
        title: "Fecha Inválida",
        description: "El año de nacimiento debe ser a partir de 1950.",
      });
      return;
    }
    
    if (selectedYear > maxAllowedYear) {
      toast({
        variant: "destructive",
        title: "Edad No Permitida",
        description: `Debes tener al menos 15 años para preinscribirte. El año máximo permitido es ${maxAllowedYear}.`,
      });
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setIsSubmitted(true);
      toast({
        title: "Preinscripción Exitosa",
        description: "Tus datos han sido registrados correctamente.",
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Career Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg">
              <Image
                src={careerImg?.imageUrl || "https://picsum.photos/seed/career-detail/1200/800"}
                alt={career.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
                data-ai-hint={career.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                <h1 className="text-4xl font-bold text-white">{career.name}</h1>
              </div>
            </div>

            <section className="bg-card p-8 rounded-2xl shadow-sm space-y-4">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <FileCheck className="h-6 w-6 text-accent" />
                Descripción del Programa
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {career.longDescription}
              </p>
            </section>

            <section className="bg-secondary p-8 rounded-2xl border border-accent/20 space-y-4">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <CalendarIcon className="h-6 w-6 text-accent" />
                Inscripciones Presenciales
              </h2>
              <p className="text-primary/80">
                Las jornadas de formalización de inscripción se llevarán a cabo en la sede principal (Sede de San José de Guanipa):
              </p>
              <div className="flex items-center gap-3 bg-white p-4 rounded-xl font-bold text-primary shadow-sm inline-block">
                <AlertCircle className="h-5 w-5 text-accent" />
                {career.enrollmentDates}
              </div>
              <p className="text-sm text-muted-foreground">
                * Es obligatorio haber completado este formulario de preinscripción digital antes de asistir a la sede.
              </p>
            </section>
          </div>

          {/* Enrollment Form */}
          <div className="lg:col-span-1">
            {!isSubmitted ? (
              <Card className="shadow-xl border-none">
                <CardHeader className="bg-primary text-white rounded-t-xl">
                  <CardTitle className="text-xl">Formulario de Preinscripción</CardTitle>
                  <CardDescription className="text-white/80">
                    Completa todos los campos para reservar tu cupo.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-4">
                    {/* Datos Personales */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="fullname">Nombre y Apellido Completo</Label>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-accent cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Poner el nombre completo sin alias ni sobre nombre</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Input name="fullname" id="fullname" placeholder="Ej: Juan Antonio Pérez" required />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="id-number">Cédula</Label>
                          <div className="relative">
                            <Input 
                              name="id-number"
                              id="id-number" 
                              placeholder="27123456" 
                              required 
                              className="pl-9"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={14}
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault();
                                }
                                if (e.currentTarget.value.length >= 14) {
                                  e.preventDefault();
                                }
                              }}
                            />
                            <IdCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sex">Sexo</Label>
                          <Select name="sex" required>
                            <SelectTrigger id="sex">
                              <SelectValue placeholder="Seleccione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="masculino">Masculino</SelectItem>
                              <SelectItem value="femenino">Femenino</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Fecha de Nacimiento</Label>
                        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full justify-start text-left font-normal h-12",
                                !date && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {date ? format(date, "PPP", { locale: es }) : <span>Seleccione una fecha</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 flex flex-col" align="start">
                            <Calendar
                              mode="single"
                              selected={date}
                              onSelect={setDate}
                              initialFocus
                              locale={es}
                              captionLayout="dropdown"
                              fromYear={1950}
                              toYear={maxAllowedYear}
                              disabled={(date) =>
                                date > subYears(new Date(), 15) || date < new Date("1900-01-01")
                              }
                            />
                            <div className="p-2 border-t flex justify-end bg-muted/20">
                              <Button 
                                type="button"
                                size="sm" 
                                className="bg-primary text-white font-bold px-6" 
                                onClick={() => setIsCalendarOpen(false)}
                              >
                                OK
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Correo electrónico</Label>
                        <div className="relative">
                          <Input name="email" id="email" type="email" placeholder="ejemplo@correo.com" required className="pl-9" />
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Teléfono</Label>
                        <Input 
                          name="phone"
                          id="phone" 
                          placeholder="04247654321" 
                          required 
                          inputMode="tel"
                          pattern="[0-9]*"
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="address">Dirección de Habitación</Label>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-accent cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>poner el lugar de residencia actual</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Textarea 
                          name="address"
                          id="address" 
                          placeholder="Ingrese su dirección completa (Sector, Calle, Casa/Apto)..." 
                          className="min-h-[100px] resize-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Documentos */}
                    <div className="space-y-4 pt-4 border-t">
                      <div className="space-y-2">
                        <Label>Notas Certificadas (Imagen JPG/PNG)</Label>
                        <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-4 text-center hover:border-accent transition-colors cursor-pointer bg-muted/5 group">
                          <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2 group-hover:text-accent" />
                          <span className="text-xs text-muted-foreground block">Subir imagen de notas</span>
                          <Input type="file" className="hidden" accept="image/*" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Certificado OPSU (PDF/JPG)</Label>
                        <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-4 text-center hover:border-accent transition-colors cursor-pointer bg-muted/5 group">
                          <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2 group-hover:text-accent" />
                          <span className="text-xs text-muted-foreground block">Subir certificado OPSU</span>
                          <Input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                        </div>
                      </div>
                    </div>
                  </form>
                </CardContent>
                <CardFooter>
                  <Button 
                    form="enrollment-form" 
                    type="submit" 
                    className="w-full h-12 bg-accent hover:bg-accent/90 text-primary font-bold text-lg"
                    disabled={loading}
                  >
                    {loading ? "Procesando..." : "Finalizar Preinscripción"}
                  </Button>
                </CardFooter>
              </Card>
            ) : (
              <div className="sticky top-24 space-y-6">
                <Alert className="bg-green-50 border-green-200 py-8">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                  <AlertTitle className="text-2xl font-bold text-green-800">¡Registro Completado!</AlertTitle>
                  <AlertDescription className="text-green-700 text-lg">
                    Has quedado preinscrito exitosamente en <strong>{career.name}</strong>. Por favor, descarga tu comprobante y preséntalo el día de la inscripción presencial.
                  </AlertDescription>
                </Alert>
                <Button className="w-full h-12" variant="outline" onClick={() => setIsSubmitted(false)}>
                  Modificar datos
                </Button>
                <Link href="/dashboard" className="block">
                  <Button className="w-full h-12 bg-primary">Ver otras carreras</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
