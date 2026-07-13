# Portal de Admisiones UPTJAA

Este es un sistema integral para la gestión de nuevos ingresos de la Universidad Politécnica José Antonio Anzoátegui.

## 🚀 Guía para descargar y subir a GitHub

Si estás viendo este proyecto en **Firebase Studio** y quieres pasarlo a tu propio **GitHub**, sigue estos pasos:

### **1. Descargar el Proyecto**
1. En la interfaz de Firebase Studio, busca el icono de **"Download Project"** (generalmente una flecha hacia abajo o en el menú de archivos).
2. Descarga el archivo `.zip` y extráelo en una carpeta en tu computadora.

### **2. Configurar el Entorno Local**
1. Abre la carpeta extraída con **VS Code** o tu editor preferido.
2. Crea un archivo llamado `.env.local` en la raíz y copia los valores del archivo `src/firebase/config.ts` siguiendo el formato de `.env.example`.
3. Instala las dependencias:
   ```bash
   npm install
   ```

### **3. Vincular con tu Repositorio de GitHub**
Abre una terminal dentro de la carpeta del proyecto en tu PC y ejecuta estos comandos:

1. **Inicializar el repositorio:**
   ```bash
   git init
   ```
2. **Añadir los archivos (el .gitignore protegerá tus claves):**
   ```bash
   git add .
   ```
3. **Primer commit:**
   ```bash
   git commit -m "Proyecto inicial: Portal de Admisiones UPTJAA"
   ```
4. **Vincular con tu GitHub:**
   *(Reemplaza el enlace con el de tu repositorio vacío)*
   ```bash
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   ```
5. **Subir el código:**
   ```bash
   git branch -M main
   git push -u origin main
   ```

---

## 🛠️ Tecnologías Utilizadas
- **Frontend:** Next.js 15 (App Router).
- **UI:** Tailwind CSS + Shadcn/UI.
- **Backend:** Firebase Firestore & Auth.
- **AI:** Google Genkit.

## 📄 Notas de Seguridad
El archivo `.gitignore` ya está configurado para **NO subir** tu carpeta `node_modules` ni archivos `.env`. Esto es vital para mantener tu proyecto seguro y ligero en GitHub.
