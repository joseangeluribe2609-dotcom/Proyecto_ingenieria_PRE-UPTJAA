
"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { generateCareerDescription } from "@/ai/flows/generate-career-description";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, ArrowLeft, Copy, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

export default function AdminCareersPage() {
  const [keyPoints, setKeyPoints] = useState("");
  const [generatedDescription, setGeneratedDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!keyPoints.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Por favor ingresa algunos puntos clave.",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateCareerDescription({ keyPoints });
      setGeneratedDescription(result.description);
      toast({
        title: "Descripción Generada",
        description: "La IA ha redactado una descripción atractiva.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo generar la descripción. Intenta de nuevo.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedDescription);
    toast({
      title: "Copiado",
      description: "La descripción ha sido copiada al portapapeles.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Volver al panel
        </Link>

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-accent" />
            Generador de Contenido Académico (IA)
          </h1>
          <p className="text-muted-foreground mt-2">
            Herramienta para redactar descripciones atractivas para las carreras de la UPTJAA basándose en puntos clave.
          </p>
        </header>

        <div className="grid gap-8">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle>1. Puntos Clave de la Carrera</CardTitle>
              <CardDescription>
                Ingresa las características, beneficios o perfil del egresado que quieres resaltar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Ej: Carrera enfocada en ciberseguridad, alta demanda laboral, laboratorios modernos, pasantías en empresas top..."
                className="min-h-[150px] resize-none"
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
              />
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleGenerate} 
                className="bg-primary flex items-center gap-2 w-full sm:w-auto"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generar Descripción Atractiva
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>

          {generatedDescription && (
            <Card className="border-accent/30 shadow-lg bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-accent font-bold">2. Resultado Sugerido</CardTitle>
                  <CardDescription>Redactado por nuestra IA institucional</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={copyToClipboard} title="Copiar">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-6 bg-secondary/30 rounded-xl border border-dashed border-accent/20 text-lg leading-relaxed text-primary/90 italic">
                  "{generatedDescription}"
                </div>
              </CardContent>
              <CardFooter className="flex gap-4">
                <Button variant="outline" className="flex-1 gap-2">
                  <Save className="h-4 w-4" />
                  Guardar en Catálogo
                </Button>
                <Button onClick={() => setGeneratedDescription("")} variant="ghost" className="text-destructive">
                  Descartar
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
