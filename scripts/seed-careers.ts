
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";
import * as dotenv from "dotenv";

dotenv.config({ path: '.env.local' });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const careersToSeed = [
    {
        id: 'informatica',
        name: 'Informática',
        description: 'Formación de profesionales en el desarrollo de software y gestión de sistemas.',
        longDescription: 'El Programa Nacional de Formación (PNF) en Informática está diseñado para formar profesionales integrales capaces de desarrollar, implementar y gestionar soluciones de software, administrar redes y sistemas operativos, y participar en proyectos tecnológicos innovadores.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'informatica'
    },
    {
        id: 'administracion',
        name: 'Administración',
        description: 'Gestión eficiente de recursos y planificación estratégica en organizaciones.',
        longDescription: 'El PNF en Administración busca formar profesionales con una visión estratégica y gerencial, capaces de liderar organizaciones, optimizar procesos y tomar decisiones basadas en análisis financieros y de mercado.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'administracion'
    },
    {
        id: 'administracion-empresas',
        name: 'Administración de Empresas',
        description: 'Liderazgo y gestión avanzada en entornos corporativos competitivos.',
        longDescription: 'Este PNF especializa a los profesionales en la alta gerencia corporativa, enfocándose en la rentabilidad, la expansión de negocios y la dirección estratégica de grandes organizaciones.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'administracion-empresas'
    },
    {
        id: 'contaduria',
        name: 'Contaduría',
        description: 'Formación en el registro, control y análisis de la información financiera.',
        longDescription: 'El PNF en Contaduría Pública forma expertos en el manejo de la información contable y financiera, tanto en el sector público como privado.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'contaduria'
    },
    {
        id: 'turismo',
        name: 'Turismo',
        description: 'Desarrollo y gestión de servicios turísticos y hoteleros de calidad.',
        longDescription: 'El PNF en Turismo está orientado a la formación de profesionales capaces de planificar, gestionar y promocionar destinos y servicios turísticos sostenibles.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'turismo'
    },
    {
        id: 'educacion-inicial',
        name: 'Educación Inicial',
        description: 'Formación de docentes para la atención pedagógica integral de niños y niñas.',
        longDescription: 'El PNF en Educación Inicial forma educadores comprometidos con el desarrollo integral de los niños y niñas en sus primeros años de vida.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'educacion-inicial'
    },
];

async function seedDatabase() {
  console.log("Iniciando el proceso de siembra de datos...");
  const careersCollection = collection(db, "careers");
  const existingCareers = await getDocs(careersCollection);
  if (!existingCareers.empty) {
    console.log("La base de datos ya contiene datos de carreras.");
    return;
  }
  try {
    for (const career of careersToSeed) {
      await addDoc(careersCollection, career);
      console.log(`- Carrera '${career.name}' añadida.`);
    }
    console.log("¡Proceso completado!");
  } catch (error) {
    console.error("Error durante el proceso de siembra:", error);
  }
}

seedDatabase();
