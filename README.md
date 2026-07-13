# Portal de Admisiones UPTJAA

Este es un sistema integral para la gestión de nuevos ingresos de la Universidad Politécnica José Antonio Anzoátegui.

## 🚀 Guía de Instalación para Evaluación

Siga estos pasos para ejecutar el proyecto en su máquina local y poder evaluarlo completamente.

### **1. Prerrequisitos**
Asegúrese de tener instalado **Node.js** (versión 18 o superior). Puede descargarlo desde [nodejs.org](https://nodejs.org/).

### **2. Configurar la Base de Datos (Firebase)**
La aplicación utiliza Firebase para la base de datos (Firestore) y la autenticación. Deberá crear un proyecto de prueba gratuito para conectar la aplicación.

1.  Vaya a la [Consola de Firebase](https://console.firebase.google.com/) y cree un nuevo proyecto.
2.  Dentro de su proyecto, vaya a la sección **Authentication** y habilite el proveedor de **Email/Contraseña**.
3.  Vaya a la sección **Firestore Database**, haga clic en "Crear base de datos" y láncela en **modo de prueba**.
4.  En la configuración de su proyecto, busque y cree una **"Aplicación web"** (icono `</>`).
5.  Firebase le proporcionará un objeto de configuración `firebaseConfig`. Cópielo.
6.  **Pegue la configuración:** Abra el archivo `src/firebase/config.ts` en el código del proyecto y reemplace el objeto existente con el que acaba de copiar.

### **3. Instalar Dependencias**
Abra una terminal en la raíz del proyecto y ejecute:
```bash
npm install
```

### **4. Poblar la Base de Datos**
Para tener datos de ejemplo (como las carreras), ejecute:
```bash
npx ts-node scripts/seed-careers.ts
```

### **5. Ejecutar la Aplicación**
Inicie el servidor de desarrollo:
```bash
npm run dev
```
La aplicación estará disponible en **http://localhost:9002**.

---

## 📦 Cómo subir este proyecto a GitHub

Si deseas guardar este proyecto en tu propia cuenta de GitHub para entregarlo o respaldarlo, sigue estos pasos:

1.  **Crear un repositorio en GitHub:**
    - Ve a [github.com](https://github.com/) e inicia sesión.
    - Haz clic en el botón **"New"** para crear un repositorio.
    - Ponle un nombre (ej: `admisiones-uptjaa`) y déjalo como **Public** o **Private**.
    - **IMPORTANTE:** No marques las casillas de "Add a README", "Add .gitignore" o "Choose a license", ya que el proyecto ya los tiene.

2.  **Inicializar Git en tu computadora:**
    Abre una terminal en la carpeta del proyecto y ejecuta estos comandos uno por uno:
    ```bash
    git init
    git add .
    git commit -m "Primer commit: Sistema de Admisiones UPTJAA"
    ```

3.  **Vincular con GitHub y Subir:**
    Copia el enlace de tu repositorio de GitHub (el que termina en `.git`) y ejecútalo así:
    ```bash
    git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
    git branch -M main
    git push -u origin main
    ```

---

## Tecnologías Utilizadas
- **Frontend:** Next.js 15, React 19, Tailwind CSS.
- **UI Components:** Shadcn/UI & Lucide Icons.
- **Backend:** Firebase (Authentication & Firestore).
- **AI:** Genkit para flujos inteligentes.
