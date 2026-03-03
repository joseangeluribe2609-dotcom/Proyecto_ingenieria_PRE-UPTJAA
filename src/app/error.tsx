
'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCcw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background text-center">
      <div className="bg-destructive/10 p-6 rounded-full mb-6">
        <AlertCircle className="h-12 w-12 text-destructive" />
      </div>
      <h1 className="text-3xl font-bold text-primary mb-2">¡Ups! Algo salió mal</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        Ha ocurrido un error interno en el servidor. Hemos sido notificados y estamos trabajando para solucionarlo.
      </p>
      <div className="flex gap-4">
        <Button 
          onClick={() => reset()} 
          className="bg-primary flex items-center gap-2"
        >
          <RefreshCcw className="h-4 w-4" />
          Intentar de nuevo
        </Button>
        <Button 
          variant="outline" 
          onClick={() => window.location.href = '/'}
        >
          Ir al inicio
        </Button>
      </div>
      {process.env.NODE_ENV === 'development' && (
        <pre className="mt-8 p-4 bg-muted rounded-lg text-left text-xs max-w-2xl overflow-auto border">
          {error.message}
          {error.stack}
        </pre>
      )}
    </div>
  );
}
