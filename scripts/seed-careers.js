"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
// Importa las herramientas necesarias de Firebase.
var app_1 = require("firebase/app");
var firestore_1 = require("firebase/firestore");
var dotenv = require("dotenv");
// Carga las variables de entorno de tu archivo .env para conectar a la base de datos correcta.
dotenv.config({ path: '.env.local' });
// Este objeto de configuración lee las variables de entorno de tu archivo .env
// Asegúrate de que tu archivo .env tenga las credenciales correctas de Firebase.
var firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
// Inicializamos la app de Firebase y la base de datos Firestore.
var app = (0, app_1.initializeApp)(firebaseConfig);
var db = (0, firestore_1.getFirestore)(app);
// Aquí definimos los datos de las carreras que vamos a insertar.
var careersToSeed = [
    {
        id: 'informatica',
        name: 'Informática',
        description: 'Formación de profesionales en el desarrollo de software y gestión de sistemas.',
        longDescription: 'El Programa Nacional de Formación (PNF) en Informática está diseñado para formar profesionales integrales capaces de desarrollar, implementar y gestionar soluciones de software, administrar redes y sistemas operativos, y participar en proyectos tecnológicos innovadores. El egresado podrá desempeñarse en áreas como desarrollo web, aplicaciones móviles, seguridad informática y análisis de datos.',
        enrollmentDates: 'Del 1 al 15 de Octubre, 2024',
        imageKey: 'informatica'
    },
    {
        id: 'administracion',
        name: 'Administración de Empresas',
        description: 'Gestión eficiente de recursos y planificación estratégica en organizaciones.',
        longDescription: 'El PNF en Administración de Empresas busca formar profesionales con una visión estratégica y gerencial, capaces de liderar organizaciones, optimizar procesos y tomar decisiones basadas en análisis financieros y de mercado. El plan de estudios incluye áreas como finanzas, marketing, recursos humanos y logística, preparando al egresado para enfrentar los retos del entorno empresarial moderno.',
        enrollmentDates: 'Del 1 al 15 de Octubre, 2024',
        imageKey: 'administracion'
    },
    {
        id: 'contaduria',
        name: 'Contaduría',
        description: 'Formación en el registro, control y análisis de la información financiera.',
        longDescription: 'El PNF en Contaduría Pública forma expertos en el manejo de la información contable y financiera, tanto en el sector público como privado. Los egresados serán competentes para realizar auditorías, preparar estados financieros, gestionar impuestos y asesorar en la toma de decisiones económicas, siempre bajo un estricto código de ética profesional.',
        enrollmentDates: 'Del 1 al 15 de Octubre, 2024',
        imageKey: 'contaduria'
    },
    {
        id: 'turismo',
        name: 'Turismo',
        description: 'Desarrollo y gestión de servicios turísticos y hoteleros de calidad.',
        longDescription: 'El PNF en Turismo está orientado a la formación de profesionales capaces de planificar, gestionar y promocionar destinos y servicios turísticos sostenibles. El programa abarca áreas como gestión hotelera, planificación de eventos, marketing turístico y patrimonio cultural, con un enfoque en la innovación y la calidad del servicio para potenciar el desarrollo económico local y nacional.',
        enrollmentDates: 'Del 1 al 15 de Octubre, 2024',
        imageKey: 'turismo'
    },
    {
        id: 'educacion-inicial',
        name: 'Educación Inicial',
        description: 'Formación de docentes para la atención pedagógica integral de niños y niñas.',
        longDescription: 'El PNF en Educación Inicial forma educadores comprometidos con el desarrollo integral de los niños y niñas en sus primeros años de vida. El programa proporciona herramientas pedagógicas, psicológicas y sociales para diseñar ambientes de aprendizaje estimulantes y afectivos, promoviendo el desarrollo cognitivo, motor y emocional en la etapa más importante de la formación humana.',
        enrollmentDates: 'Del 1 al 15 de Octubre, 2024',
        imageKey: 'educacion-inicial'
    },
];
// Esta es la función principal que se conectará a Firebase y subirá los datos.
function seedDatabase() {
    return __awaiter(this, void 0, void 0, function () {
        var careersCollection, existingCareers, _i, careersToSeed_1, career, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Iniciando el proceso de siembra de datos...");
                    careersCollection = (0, firestore_1.collection)(db, "careers");
                    return [4 /*yield*/, (0, firestore_1.getDocs)(careersCollection)];
                case 1:
                    existingCareers = _a.sent();
                    if (!existingCareers.empty) {
                        console.log("La base de datos ya contiene datos de carreras. No se requiere siembra.");
                        return [2 /*return*/]; // Si hay datos, no hacemos nada más.
                    }
                    console.log("La colección de carreras está vacía. Insertando nuevos datos...");
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 7, , 8]);
                    _i = 0, careersToSeed_1 = careersToSeed;
                    _a.label = 3;
                case 3:
                    if (!(_i < careersToSeed_1.length)) return [3 /*break*/, 6];
                    career = careersToSeed_1[_i];
                    return [4 /*yield*/, (0, firestore_1.addDoc)(careersCollection, career)];
                case 4:
                    _a.sent();
                    console.log("- Carrera '".concat(career.name, "' a\u00F1adida exitosamente."));
                    _a.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6:
                    console.log("¡Proceso completado! Todas las carreras han sido insertadas en la base de datos.");
                    return [3 /*break*/, 8];
                case 7:
                    error_1 = _a.sent();
                    console.error("Error durante el proceso de siembra:", error_1);
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    });
}
// Ejecutamos la función principal para que haga su trabajo.
seedDatabase();
