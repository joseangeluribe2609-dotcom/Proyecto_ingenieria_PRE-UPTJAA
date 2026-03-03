
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp, 
  MoreVertical,
  ArrowRight,
  ShieldAlert,
  UserPlus,
  Download
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isUserAdmin } from "@/lib/auth-constants";

export default function AdminDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const cedula = localStorage.getItem("userCedula");
    if (!isUserAdmin(cedula)) {
      setIsAuthorized(false);
      setTimeout(() => router.push("/dashboard"), 3000);
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  // Mock data for applicants
  const applicants = [
    { id: 1, name: "Maria Garcia", cedula: "V-27.123.456", career: "Informática", date: "2024-05-10", status: "Completado" },
    { id: 2, name: "Jose Rodriguez", cedula: "V-28.987.654", career: "Administración de Empresas", date: "2024-05-11", status: "Pendiente" },
    { id: 3, name: "Ana Martinez", cedula: "V-26.456.789", career: "Contaduría", date: "2024-05-11", status: "Completado" },
    { id: 4, name: "Luis Hernandez", cedula: "V-29.000.111", career: "Turismo", date: "2024-05-12", status: "Revisión" },
    { id: 5, name: "Elena Gomez", cedula: "V-27.333.222", career: "Administración", date: "2024-05-12", status: "Completado" },
  ];

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <ShieldAlert className="h-20 w-20 text-destructive mb-6" />
        <h1 className="text-3xl font-bold text-primary mb-2">Acceso Denegado</h1>
        <p className="text-muted-foreground mb-6">No tienes permisos para acceder al panel de admisiones.</p>
        <p className="text-sm text-muted-foreground animate-pulse">Redirigiendo al catálogo...</p>
      </div>
    );
  }

  if (isAuthorized === null) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">Panel de Admisiones</h1>
            <p className="text-muted-foreground">Control de nuevos ingresos - Periodo 2024-II</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Agregar admin
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Descargar Reporte
            </Button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { title: "Total Solicitudes", value: "1,284", icon: <Users className="h-5 w-5" />, trend: "+12% vs ayer" },
            { title: "Preinscritos Hoy", value: "48", icon: <FileText className="h-5 w-5" />, trend: "Estable" },
            { title: "Citas Programadas", value: "256", icon: <Calendar className="h-5 w-5" />, trend: "-2% vs ayer" },
            { title: "Tasa de Conversión", value: "82%", icon: <TrendingUp className="h-5 w-5" />, trend: "+5% este mes" }
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="p-2 bg-secondary rounded-lg text-primary">
                    {stat.icon}
                  </div>
                  <span className={`text-xs font-medium ${stat.trend.includes('+') ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {stat.trend}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-3xl font-bold text-primary mt-1">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Applicant Table */}
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">Últimos Aspirantes</CardTitle>
                <CardDescription>Lista actualizada en tiempo real</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary font-bold">Ver todos</Button>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Carrera</TableHead>
                  <TableHead>Estatus</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applicants.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-bold">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.cedula}</div>
                      </div>
                    </TableCell>
                    <TableCell>{item.career}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === "Completado" ? "default" : "secondary"}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card className="lg:col-span-1 border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Distribución por Carrera</CardTitle>
              <CardDescription>Top cupos solicitados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { name: "Informática", count: 450, percentage: 85 },
                { name: "Administración de Empresas", count: 320, percentage: 65 },
                { name: "Administración", count: 280, percentage: 55 },
                { name: "Contaduría", count: 180, percentage: 35 },
                { name: "Educación Inicial", count: 150, percentage: 30 },
                { name: "Turismo", count: 120, percentage: 25 }
              ].map((c, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-primary">{c.name}</span>
                    <span className="text-muted-foreground">{c.count} solicitudes</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent" 
                      style={{ width: `${c.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-4 flex items-center gap-2">
                Ver análisis detallado
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
