# TDAPP

Aplicación de tareas **Local-First** construida con **React Native**, **Expo (SDK 54)**, **NativeWind v4**, **Drizzle ORM + expo-sqlite**, **MMKV** y **Zustand**.

## Requisitos previos

- **Bun** (`>= 1.4`)
- **Expo Go** o **Development Build** (requerido para módulos nativos como `react-native-mmkv` y `expo-sqlite`)

## Instalación

```bash
bun install
```

## Base de datos local (Drizzle + SQLite)

Generar migraciones SQL tras modificar `src/db/schema.ts`:

```bash
bun run db:generate
```

## Desarrollo

> **Importante (Android por USB):** Antes de iniciar Metro para probar en un dispositivo físico, ejecuta `adb reverse tcp:8081 tcp:8081` para evitar errores de conexión entre el teléfono y el servidor local.

```bash
# Redirigir puerto de Metro por USB (requerido en dispositivo físico)
adb reverse tcp:8081 tcp:8081

# Iniciar Metro bundler (Development Build)
bun x expo start --dev-client

# Verificación de tipos y lint
bun run typecheck
bun run lint
```

## Build de la App

Dado que el proyecto incluye módulos nativos (`react-native-mmkv`, `expo-sqlite`, `react-native-reanimated`), se recomienda generar un **Development Build** o build de producción:

### Build local (Android / iOS)
```bash
# Android (requiere Android SDK / emulador o dispositivo conectado)
bun run android

# iOS (requiere macOS + Xcode)
bun run ios
```

### Build en la nube con EAS (recomendado si tienes poca RAM local)
```bash
bunx eas-cli login
bunx eas-cli build:configure

# Development build para probar en teléfono físico
bunx eas-cli build --profile development --platform android

# Producción (APK / AAB / IPA)
bunx eas-cli build --profile production --platform all
```
