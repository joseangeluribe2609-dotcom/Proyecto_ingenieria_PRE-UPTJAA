
// Importa las herramientas necesarias de Firebase.
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";
import * as dotenv from "dotenv";

// Carga las variables de entorno de tu archivo .env para conectar a la base de datos correcta.
dotenv.config({ path: '.env.local' });

// Este objeto de configuración lee las variables de entorno de tu archivo .env
// Asegúrate de que tu archivo .env tenga las credenciales correctas de Firebase.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Inicializamos la app de Firebase y la base de datos Firestore.
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Aquí definimos los datos de las carreras que vamos a insertar.
const careersToSeed = [
    {
        id: 'informatica',
        name: 'Informática',
        description: 'Formación de profesionales en el desarrollo de software y gestión de sistemas.',
        longDescription: 'El Programa Nacional de Formación (PNF) en Informática está diseñado para formar profesionales integrales capaces de desarrollar, implementar y gestionar soluciones de software, administrar redes y sistemas operativos, y participar en proyectos tecnológicos innovadores. El egresado podrá desempeñarse en áreas como desarrollo web, aplicaciones móviles, seguridad informática y análisis de datos.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'informatica'
    },
    {
        id: 'administracion',
        name: 'Administración de Empresas',
        description: 'Gestión eficiente de recursos y planificación estratégica en organizaciones.',
        longDescription: 'El PNF en Administración de Empresas busca formar profesionales con una visión estratégica y gerencial, capaces de liderar organizaciones, optimizar procesos y tomar decisiones basadas en análisis financieros y de mercado. El plan de estudios incluye áreas como finanzas, marketing, recursos humanos y logística, preparando al egresado para enfrentar los retos del entorno empresarial moderno.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'administracion'
    },
    {
        id: 'contaduria',
        name: 'Contaduría',
        description: 'Formación en el registro, control y análisis de la información financiera.',
        longDescription: 'El PNF en Contaduría Pública forma expertos en el manejo de la información contable y financiera, tanto en el sector público como privado. Los egresados serán competentes para realizar auditorías, preparar estados financieros, gestionar impuestos y asesorar en la toma de decisiones económicas, siempre bajo un estricto código de ética profesional.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'contaduria'
    },
    {
        id: 'turismo',
        name: 'Turismo',
        description: 'Desarrollo y gestión de servicios turísticos y hoteleros de calidad.',
        longDescription: 'El PNF en Turismo está orientado a la formación de profesionales capaces de planificar, gestionar y promocionar destinos y servicios turísticos sostenibles. El programa abarca áreas como gestión hotelera, planificación de eventos, marketing turístico y patrimonio cultural, con un enfoque en la innovación y la calidad del servicio para potenciar el desarrollo económico local y nacional.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'turismo'
    },
    {
        id: 'educacion-inicial',
        name: 'Educación Inicial',
        description: 'Formación de docentes para la atención pedagógica integral de niños y niñas.',
        longDescription: 'El PNF en Educación Inicial forma educadores comprometidos con el desarrollo integral de los niños y niñas en sus primeros años de vida. El programa proporciona herramientas pedagógicas, psicológicas y sociales para diseñar ambientes de aprendizaje estimulantes y afectivos, promoviendo el desarrollo cognitivo, motor y emocional en la etapa más importante de la formación humana.',
        enrollmentDates: 'Del 16 al 30 de Septiembre, 2024',
        imageKey: 'educacion-inicial'
    },
];

// Esta es la función principal que se conectará a Firebase y subirá los datos.
async function seedDatabase() {
  console.log("Iniciando el proceso de siembra de datos...");
  const careersCollection = collection(db, "careers");

  // Primero, verificamos si ya existen datos para no duplicarlos.
  const existingCareers = await getDocs(careersCollection);
  if (!existingCareers.empty) {
    console.log("La base de datos ya contiene datos de carreras. No se requiere siembra.");
    return; // Si hay datos, no hacemos nada más.
  }

  console.log("La colección de carreras está vacía. Insertando nuevos datos...");
  
  // Usamos un bucle para añadir cada carrera a la base de datos.
  try {
    for (const career of careersToSeed) {
      await addDoc(careersCollection, career);
      console.log(`- Carrera '${career.name}' añadida exitosamente.`);
    }
    console.log("¡Proceso completado! Todas las carreras han sido insertadas en la base de datos.");
  } catch (error) {
    console.error("Error durante el proceso de siembra:", error);
  }
}

// Ejecutamos la función principal para que haga su trabajo.
seedDatabase();
