# Portal de Admisiones UPTJAA

Este es un sistema integral para la gestión de nuevos ingresos de la Universidad Politécnica José Antonio Anzoátegui.

## Funciones Principales

### 🎓 Módulo de Estudiantes
- **Inicio y Registro:** Portal de bienvenida y creación de perfil de usuario.
- **Catálogo PNF:** Visualización de todos los Programas Nacionales de Formación.
- **Detalles Académicos:** Información sobre perfil del egresado y fechas de inscripción.
- **Formulario de Preinscripción:** Registro digital de datos y carga de documentos.

### 🛡️ Módulo de Administración
- **Dashboard Estadístico:** Métricas en tiempo real sobre la afluencia de aspirantes.
- **Gestión de Solicitudes:** Tabla de seguimiento de preinscritos con cambio de estatus.
- **Expediente Digital:** Visualización detallada de la información y documentos de cada aspirante.

---

## 🚀 Guía de Instalación para Evaluación

Siga estos pasos para ejecutar el proyecto en su máquina local y poder evaluarlo completamente.

### **1. Prerrequisitos**
Asegúrese de tener instalado **Node.js** (versión 18 o superior). Puede descargarlo desde [nodejs.org](https://nodejs.org/).

### **2. Configurar la Base de Datos (Firebase)**
La aplicación utiliza Firebase para la base de datos (Firestore) y la autenticación. Deberá crear un proyecto de prueba gratuito para conectar la aplicación.

1.  Vaya a la [Consola de Firebase](https://console.firebase.google.com/) y cree un nuevo proyecto.
2.  Dentro de su proyecto, vaya a la sección **Authentication** y habilite el proveedor de **Email/Contraseña**.
3.  Vaya a la sección **Firestore Database**, haga clic en "Crear base de datos" y láncela en **modo de prueba** (esto permite leer y escribir sin configurar reglas complejas para la evaluación).
4.  En la configuración de su proyecto (haciendo clic en el engranaje ⚙️ > Configuración del proyecto), busque y cree una **"Aplicación web"** (icono `</>`).
5.  Firebase le proporcionará un objeto de configuración `firebaseConfig`. Cópielo.

6.  **Pegue la configuración:** Abra el archivo `src/firebase/config.ts` en el código del proyecto y reemplace el objeto `firebaseConfig` existente con el que acaba de copiar.

### **3. Instalar Dependencias**
Abra una terminal en la raíz del proyecto y ejecute el siguiente comando para instalar todas las librerías necesarias:
```bash
npm install
```

### **4. Poblar la Base de Datos (Opcional pero recomendado)**
Para tener datos de ejemplo (como las carreras), puede ejecutar un script que las cargará en su Firestore.
```bash
npx ts-node scripts/seed-careers.ts
```

### **5. Ejecutar la Aplicación**
Una vez instaladas las dependencias, inicie el servidor de desarrollo:
```bash
npm run dev
```
La aplicación estará disponible en **http://localhost:9002**.

---

## Tecnologías Utilizadas
- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS.
- **UI Components:** Shadcn/UI & Lucide Icons.
- **Backend y Base de Datos:** Firebase (Authentication & Firestore).
- **APIs Internas:** Genkit para flujos de IA.
