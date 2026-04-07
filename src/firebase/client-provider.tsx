'use client';

import React, { useMemo, useEffect, useState, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import Image from 'next/image';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [isAuthReady, setIsAuthReady] = useState(false);
  
  const firebaseServices = useMemo(() => {
    return initializeFirebase();
  }, []);

  useEffect(() => {
    const auth = firebaseServices.auth;
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthReady(true);
      } else {
        signInAnonymously(auth).catch((err) => {
          console.error("Anonymous sign-in failed:", err);
          setIsAuthReady(true);
        });
      }
    });

    return () => unsubscribe();
  }, [firebaseServices.auth]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center p-4">
        <div className="relative flex items-center justify-center mb-8">
          {/* Círculo rotativo */}
          <div className="absolute w-24 h-24 border-4 border-t-accent border-r-transparent border-b-primary border-l-transparent rounded-full animate-spin"></div>
          
          {/* Símbolo Institucional */}
          <div className="relative w-14 h-14 animate-pulse">
            <Image 
              src="https://i.postimg.cc/Pf3tX6W4/Gemini-Generated-Image-xf25esxf25esxf25.png" 
              alt="Logo UPTJAA" 
              fill 
              className="object-contain"
              priority
            />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-primary font-black uppercase tracking-widest text-sm">Sincronizando</p>
          <p className="text-accent font-bold animate-pulse text-xs uppercase tracking-tighter">Seguridad Institucional...</p>
        </div>
      </div>
    );
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
