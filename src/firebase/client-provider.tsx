
'use client';

import React, { useMemo, useEffect, useState, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [isAuthReady, setIsAuthReady] = useState(false);
  
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []);

  useEffect(() => {
    const auth = firebaseServices.auth;
    if (!auth) return;

    // Monitor auth state
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthReady(true);
      } else {
        // If no user, sign in anonymously to satisfy security rules
        signInAnonymously(auth).catch((err) => {
          console.error("Anonymous sign-in failed:", err);
          // Still set ready to allow the app to show its own error states
          setIsAuthReady(true);
        });
      }
    });

    return () => unsubscribe();
  }, [firebaseServices.auth]);

  // Optionally show a loader while the initial auth connection is established
  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-primary font-bold animate-pulse">Conectando con el servidor de seguridad...</p>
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
