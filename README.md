<div align="center">
  <img src="./assets/icon.jpg" alt="TDAPP Logo" width="96" height="96" style="border-radius: 22px;" />
  <h1>TDAPP</h1>
  <p><strong>Claridad mental, sin fricción.</strong></p>
  <p>
    Gestor de tareas, notas rápidas por voz y recordatorios <strong>Local-First</strong> para Android e iOS, construido con Expo SDK 58, React Native, NativeWind y SQLite.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react" alt="React Native" />
    <img src="https://img.shields.io/badge/NativeWind-v4-38BDF8?style=flat-square&logo=tailwindcss" alt="NativeWind" />
    <img src="https://img.shields.io/badge/SQLite-Drizzle%20ORM-003B57?style=flat-square&logo=sqlite" alt="SQLite" />
    <img src="https://img.shields.io/badge/Local--First-100%25%20Offline-10B981?style=flat-square" alt="Local-First" />
  </p>
</div>

---

## Live Preview

> **Capturas reales de la app (Dummy Data)**

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="./assets/showcase/welcome.png" width="160" alt="Bienvenida" /><br />
        <sub><strong>Bienvenida</strong></sub>
      </td>
      <td align="center">
        <img src="./assets/showcase/hoy.png" width="160" alt="Hoy" /><br />
        <sub><strong>Hoy</strong></sub>
      </td>
      <td align="center">
        <img src="./assets/showcase/listas.png" width="160" alt="Listas" /><br />
        <sub><strong>Listas</strong></sub>
      </td>
      <td align="center">
        <img src="./assets/showcase/temas.png" width="160" alt="Temas" /><br />
        <sub><strong>Temas</strong></sub>
      </td>
    </tr>
  </table>
</div>

> **Widgets nativos de Android**

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="./assets/widgets/enfoque_hoy.png" width="260" alt="Enfoque Hoy 4x2" /><br />
        <sub><strong>Enfoque Hoy (4x2)</strong></sub>
      </td>
      <td align="center">
        <img src="./assets/widgets/nota_rapida.png" width="140" alt="Nota Rápida 2x2" /><br />
        <sub><strong>Nota Rápida (2x2)</strong></sub>
      </td>
      <td align="center">
        <img src="./assets/widgets/proximos.png" width="140" alt="Próximos 2x2" /><br />
        <sub><strong>Próximos (2x2)</strong></sub>
      </td>
    </tr>
  </table>
</div>

Puedes ejecutar el **Live Preview interactivo** en tu navegador o teléfono con:

```bash
bun run web      # Live Preview en navegador
bun run start    # Live Preview en dispositivo físico (--dev-client)
```

---

## Características principales

- **Enfoque diario (`Hoy`, `Rápidas`, `Próximos`, `Listas`):** Navegación fluida con gestos *swipe* horizontales entre categorías, fijado de tareas (*Pin*) y limpieza rápida de completadas.
- **Captura por voz continua:** Dictado nativo en español (`expo-speech-recognition`) con animación en vivo, limpieza automática de texto y guardado conjunto del audio (`audioUri`).
- **Notas enriquecidas:** Adjunta imágenes de galería o cámara (`expo-image-picker`), links clickables, notas de voz reproducibles (`expo-audio`) y subtareas editables.
- **Calendario mensual animado:** Vista mensual con *swipe* entre meses y puntos de color por prioridad.
- **Recordatorios locales:** Notificaciones programadas 1 hora antes y el día de vencimiento con sonido personalizado (`tdapp_noti.mp3`).
- **6 Temas + Constructor personalizado:** *Clásico*, *Grafito*, *Índigo Nocturno*, *Claro Agrupado*, *Tonal Suave*, *Obsidian Puro* y un creador de tema propio persistido en MMKV.
- **Widgets nativos de Android (`react-native-android-widget`):** 4 widgets interactivos en la pantalla de inicio con acceso directo a captura por voz, creación de tareas, detalle y filtro por listas.

---

## Stack Técnico

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | Expo SDK 58 + Expo Router |
| **UI & Estilos** | React Native 0.88 + NativeWind v4 + Reanimated |
| **Estado & Preferencias** | Zustand + React Native MMKV |
| **Base de Datos Local** | `expo-sqlite` + Drizzle ORM (`device_id` único por dispositivo) |
| **Hardware & Nativo** | `expo-notifications`, `expo-speech-recognition`, `expo-audio`, `expo-image-picker`, `expo-share-intent` |

---

## Instalación y Desarrollo

```bash
# 1. Instalar dependencias
bun install

# 2. Generar migraciones SQLite (si modificas src/db/schema.ts)
bun run db:generate

# 3. Verificación de tipos y lint
bun run typecheck
bun run lint
```

### Probar en Android por USB (ADB)

> **Importante:** Antes de iniciar Metro para probar en un dispositivo físico, ejecuta `adb reverse tcp:8081 tcp:8081` para evitar errores de conexión entre el teléfono y el servidor local.

```bash
adb reverse tcp:8081 tcp:8081
bun run start
```

---

## Descargar APK

Descarga el APK oficial listo para instalar en Android desde la sección de [GitHub Releases](https://github.com/CHW1534/TDAPP/releases/latest).

---

## Build de la App

```bash
# Compilar e instalar APK nativo en dispositivo conectado
bun run android

# Build en la nube con EAS
bunx eas-cli build --profile development --platform android
bunx eas-cli build --profile production --platform all
```
