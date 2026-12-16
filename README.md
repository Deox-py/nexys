# NExys — versión nativa Rust/Tauri (Windows + Android)

Plataforma interactiva de aprendizaje tecnológico: ciberseguridad, redes,
Service Desk y Linux. Se aprende experimentando: diagramas por pasos,
terminal simulada, escenarios de diagnóstico con pistas progresivas y
evaluaciones con retroalimentación inmediata. Interfaz en español y
portugués, modo oscuro violeta/azul/turquesa.

Esta es la **versión descargable e instalable** de NExys. Está construida
con [Tauri 2](https://tauri.app): el backend es Rust y la interfaz usa el
webview del sistema (WebView2 en Windows, WebView de Android en el
teléfono). No se empaqueta un navegador completo, por eso el consumo de
RAM y el tamaño del instalador son mucho menores que con Electron.
El frontend es HTML/CSS/JS vanilla, sin frameworks ni paso de compilación.

---

## Cómo obtener los instaladores (GitHub Actions, gratis)

No necesitas instalar Rust ni Android Studio: GitHub compila por ti.

1. Crea una cuenta en [github.com](https://github.com) si aún no tienes.
2. Crea un repositorio nuevo, por ejemplo `nexys` (público = minutos de
   Actions gratis; en repos privados hay una cuota gratuita mensual).
3. Sube **todo el contenido de esta carpeta** al repositorio (arrastrando
   los archivos en la web de GitHub o con `git push`). Importante: la
   carpeta `.github/` debe quedar en la raíz del repo.
4. Ve a la pestaña **Actions** del repositorio. El workflow
   **«Build NExys»** se ejecuta solo al subir a `main`; también puedes
   lanzarlo a mano con **Run workflow**.
5. Cuando los jobs terminen en verde, entra en la ejecución y descarga
   los artefactos de la parte inferior:
   - `nexys-windows` → instalador `.exe` (NSIS) y `.msi`.
   - `nexys-android` → archivo `.apk`.
6. Instala:
   - **Windows:** ejecuta el `.exe`. Como no está firmado con un
     certificado comercial, SmartScreen puede mostrar un aviso:
     *Más información → Ejecutar de todas formas*.
   - **Android:** copia el `.apk` al teléfono y ábrelo. Android pedirá
     permitir la instalación desde esa fuente («orígenes desconocidos»);
     actívalo solo para esa app. El APK va firmado en modo debug,
     suficiente para uso personal; para publicar en Play Store hace
     falta un keystore propio y una compilación *release* firmada.

> El progreso se guarda **localmente en cada dispositivo** (archivo JSON
> en la carpeta de datos de la app). No hay sincronización entre PC y
> celular en esta versión; en Ajustes puedes exportar el progreso como
> JSON para respaldarlo o moverlo manualmente.

---

## Compilar localmente (opcional)

### Requisitos generales

- [Rust](https://rustup.rs) (estable) y, solo para usar la CLI de Tauri
  vía npm, [Node.js](https://nodejs.org) 20+. Alternativa sin Node:
  `cargo install tauri-cli --version "^2"`.
- `npm install` una vez, para descargar la CLI (`@tauri-apps/cli`).

### Windows

Requisitos extra: Microsoft C++ Build Tools y WebView2 (ya viene en
Windows 11). Luego:

```powershell
npm install
npx tauri build
# Instaladores en src-tauri\target\release\bundle\
```

Para desarrollar con recarga en vivo: `npx tauri dev`.

### Android

Requisitos extra: Android Studio (o SDK + NDK), JDK 17 y los targets de
Rust para Android:

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm install
npx tauri android init      # genera src-tauri/gen/android (una sola vez)
npx tauri android build --apk --debug
# APK en src-tauri/gen/android/app/build/outputs/apk/
```

### Solo probar la interfaz en el navegador

Abre `frontend/index.html` con doble clic. Todo funciona igual; el
progreso se guarda en `localStorage` en lugar del archivo nativo.

---

## Estructura del proyecto

```
nexys-tauri/
├── frontend/                  Interfaz (vanilla, sin build)
│   ├── index.html
│   ├── styles.css             Identidad visual oscura violeta/azul/turquesa
│   └── app.js                 Panel, rutas, lección, terminal, SRS, glosario…
├── src-tauri/                 Backend Rust
│   ├── Cargo.toml
│   ├── build.rs
│   ├── tauri.conf.json        Ventana, identificador com.maick.nexys, bundle
│   ├── capabilities/          Permisos mínimos (core:default)
│   ├── icons/                 PNG + ICO generados
│   └── src/
│       ├── main.rs            Punto de entrada de escritorio
│       └── lib.rs             Comandos: get_app_info, save/load/export_progress
├── tools/generate_icons.py    Regenera los iconos (pip install pillow)
├── .github/workflows/build.yml  CI: check + Windows + Android
└── package.json               Solo la CLI de Tauri como devDependency
```

### Qué incluye la app hoy

- Panel con XP, nivel, minutos de estudio y tarjetas pendientes.
- 4 rutas: Service Desk, Networking, Linux y Cybersecurity (temarios).
- Lección completa de redes: IP, DNS, DHCP y puerta de enlace, con
  diagrama DNS por pasos y tabla comparativa DNS vs DHCP.
- Laboratorio con terminal simulada (`help`, `ping`, `ipconfig`,
  `nslookup`, `tracert`, `arp`, `clear`) y escenario Ticket #1042
  (falla DHCP/APIPA) con pistas progresivas.
- Evaluación de 8 preguntas con retroalimentación inmediata.
- Repaso con repetición espaciada (intervalos crecientes).
- Glosario técnico buscable ES/PT y cambio de idioma ES/PT.
- Persistencia automática del progreso (archivo JSON vía Rust en la app
  nativa; `localStorage` en el navegador).

### Cómo seguir desarrollándolo

- **Nueva lección:** añade su vista en `frontend/app.js` siguiendo el
  patrón de `viewLesson()` (intuición → diagrama → ejemplo → práctica →
  evaluación) y enlázala desde `ROUTES`.
- **Más tarjetas/glosario:** amplía los arreglos `FLASHCARDS` y `GLOSSARY`.
- **Nuevos comandos nativos:** crea la función `#[tauri::command]` en
  `src-tauri/src/lib.rs`, regístrala en `generate_handler!` y llámala
  desde JS con `tauriInvoke("nombre", { ... })`.
- **Icono nuevo:** edita `tools/generate_icons.py` y ejecútalo.
- **Versión:** actualiza `version` en `package.json`,
  `src-tauri/Cargo.toml` y `src-tauri/tauri.conf.json`.

---

## Limitaciones honestas

- **La compilación Rust/Android no fue verificada en la máquina donde se
  creó este proyecto** (no tenía cargo, JDK ni Android SDK). Sí se
  verificó: sintaxis de todo el JavaScript (`node --check`), validez de
  los JSON de configuración y coherencia de rutas entre
  `tauri.conf.json` y la estructura real. La primera ejecución del
  workflow en GitHub Actions es la prueba real de compilación; si un job
  falla, el log de Actions indica el paso exacto.
- El APK se compila en modo **debug** (firmado con clave de depuración):
  instalable y funcional para uso personal, no apto para Play Store.
- El instalador de Windows no lleva firma comercial: SmartScreen
  mostrará el aviso habitual de editor desconocido.
- Sin sincronización entre dispositivos y sin modo multiusuario: el
  progreso vive en cada equipo.
- El contenido educativo de esta versión nativa es el núcleo inicial
  (lección de redes completa + laboratorio + repaso + glosario); la
  versión web de NExys en Muse tiene más lecciones. La arquitectura
  está pensada para ir portando contenido lección a lección.
