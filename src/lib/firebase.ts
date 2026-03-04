/**
 * Este archivo ha sido desactivado para evitar conflictos de inicialización.
 * Por favor, utiliza los hooks oficiales desde '@/firebase' o el contexto de FirebaseProvider.
 * Para compatibilidad, exportamos las instancias centralizadas.
 */
'use client';

import { initializeFirebase } from '@/firebase';

const services = initializeFirebase();

export const app = services.firebaseApp;
export const db = services.firestore;
export const auth = services.auth;
export const storage = services.storage;

export default services;
