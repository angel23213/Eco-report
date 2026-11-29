# Eco Reporte Comunitario

## Objetivo

Desarrollar una aplicación móvil para realizar reportes de daños en la infraestructura pública de forma rápida y sencilla mediante Flutter como framework de desarrollo móvil, Android Studio como entorno de desarrollo, SQLite para el almacenamiento local y MongoDB Atlas como manejador de la base de datos central.

## Integrantes

- Chavarria Angeles Brandon
- Vargas Lazcano Ángel Francisco
- Del Castillo Escamilla Alexander

## Herramientas y versiones utilizadas

### Entorno y herramientas
- **Node.js:** `v24.21.0`
- **npm:** `12.2.1`
- **Expo CLI (`npx expo`):** `58.1.20`
- **Base de datos central:** MongoDB Atlas
- **Entornos y herramientas:** Visual Studio Code, Android Studio, Git / GitHub, Cámara y GPS del dispositivo móvil

### Aplicación móvil (`eco-report`)
- **expo:** `~58.0.24`
- **expo-router:** `~58.0.31`
- **react:** `19.3.0`
- **react-native:** `0.88.1`
- **expo-sqlite:** `~58.0.18`
- **expo-location:** `~58.0.21`
- **expo-image-picker:** `~58.0.10`
- **@react-native-async-storage/async-storage:** `2.2.0`
- **@react-native-community/netinfo:** `12.0.1`
- **typescript:** `~6.0.3`

### Backend (`eco-report-backend`)
- **express:** `^5.3.0`
- **mongoose:** `^9.11.4`
- **jsonwebtoken:** `^9.0.3`
- **bcrypt:** `^6.0.0`
- **multer:** `^2.5.0`
- **cors:** `^2.8.6`
- **dotenv:** `^18.0.9`
- **tsx:** `^4.23.15`
- **typescript:** `^7.0.2`

## Instrucciones de instalación y ejecución

### 1. Requisitos previos
- Tener instalados **Node.js** (`v24.21.0`), **npm** (`12.2.1`) y **Expo CLI** (`58.1.20`).
- Contar con un clúster configurado en **MongoDB Atlas** y un dispositivo físico o emulador **Android** con permisos de cámara y ubicación GPS.
- Si vas a probar en un teléfono físico, asegúrate de que el celular y la computadora estén en la misma red local (Wi-Fi) y conoce la dirección IPv4 de tu equipo.

### 2. Clonar el repositorio
Descarga el código fuente del proyecto y sitúate en la carpeta principal:

```bash
git clone <https://github.com/angel23213/Eco-report.git>
cd <CARPETA_DEL_PROYECTO>
```
### 3. Instalación y ejecución del backend (`eco-report-backend`)

1. Accede al directorio del servidor e instala las dependencias definidas en `package.json`:

```bash
cd eco-report-backend
npm install
```

2. Crea un archivo .env dentro de eco-report-backend con las variables necesarias para tu entorno (puerto del servidor, cadena de conexión a MongoDB Atlas y clave secreta para JWT):

```bash
PORT=3000
MONGODB_URI=<TU_URI_DE_MONGODB_ATLAS>
JWT_SECRET=<TU_CLAVE_SECRETA_JWT>
```

3. Ejecuta el servidor en modo desarrollo:
   
```bash
npm run dev
```

4. Para compilar TypeScript y ejecutar la versión compilada:
   
```bash
npm run build
npm start
```

### 4. Instalación y ejecución de la aplicación móvil (eco-report)

1. Abre otra terminal, entra al directorio de la aplicación móvil e instala sus dependencias:

```bash
cd eco-report
npm install
```

2. Crea un archivo .env dentro de eco-report apuntando a la dirección de tu backend (usa la IPv4 de tu PC en red local para dispositivo físico, o http://10.0.2.2:3000 si usas emulador Android):

```bash
EXPO_PUBLIC_API_URL=http://<TU_IP_LOCAL>:3000
```

3. Inicia el servidor de desarrollo de Expo limpiando la caché para que tome las variables del .env
   
```bash
npx expo start -c
```

4. Abre la aplicación en tu dispositivo o emulador según corresponda
   Escanea el código QR desde la app de Expo o un development build, o ejecuta
   
```bash
npm run android
```
