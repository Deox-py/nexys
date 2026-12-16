//! NExys - backend Rust (Tauri 2).
//!
//! Responsabilidades del lado nativo (intencionalmente pequenas para
//! mantener bajo el consumo de RAM):
//! - Crear la ventana con el webview del sistema (WebView2 en Windows,
//!   WebView de Android en el telefono). No se empaqueta un navegador.
//! - Guardar/cargar el progreso del estudiante en un archivo JSON dentro
//!   del directorio de datos de la aplicacion.
//! - Exportar una copia del progreso y reportar informacion de la app.
//!
//! Toda la logica de aprendizaje vive en el frontend vanilla
//! (frontend/index.html + styles.css + app.js), sin frameworks.

use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const PROGRESS_FILE: &str = "nexys-progress.json";
const EXPORT_FILE: &str = "nexys-progress-export.json";

#[derive(Serialize)]
struct AppInfo {
    name: String,
    version: String,
    platform: String,
    data_dir: String,
}

/// Devuelve (y crea si no existe) el directorio de datos de la app.
/// En Windows: %APPDATA%\com.maick.nexys
/// En Android: almacenamiento interno privado de la app.
fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("No se pudo obtener el directorio de datos: {e}"))?;
    fs::create_dir_all(&dir)
        .map_err(|e| format!("No se pudo crear el directorio de datos: {e}"))?;
    Ok(dir)
}

fn progress_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(data_dir(app)?.join(PROGRESS_FILE))
}

/// Informacion basica de la aplicacion para la pantalla de Ajustes.
#[tauri::command]
fn get_app_info(app: AppHandle) -> Result<AppInfo, String> {
    let dir = data_dir(&app)?;
    Ok(AppInfo {
        name: "NExys".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        platform: std::env::consts::OS.to_string(),
        data_dir: dir.to_string_lossy().to_string(),
    })
}

/// Guarda el progreso (JSON serializado por el frontend) en disco.
/// Escritura atomica simple: primero a un temporal y luego renombrar,
/// para no corromper el archivo si la app se cierra a mitad de guardado.
#[tauri::command]
fn save_progress(app: AppHandle, state: String) -> Result<(), String> {
    // Validamos que sea JSON valido antes de tocar el disco.
    let _: serde_json::Value =
        serde_json::from_str(&state).map_err(|e| format!("Progreso no es JSON valido: {e}"))?;

    let path = progress_path(&app)?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, &state).map_err(|e| format!("No se pudo escribir el progreso: {e}"))?;
    fs::rename(&tmp, &path).map_err(|e| format!("No se pudo confirmar el progreso: {e}"))?;
    Ok(())
}

/// Carga el progreso guardado. Devuelve None si aun no existe archivo
/// (primer arranque) para que el frontend use sus valores por defecto.
#[tauri::command]
fn load_progress(app: AppHandle) -> Result<Option<String>, String> {
    let path = progress_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let contents =
        fs::read_to_string(&path).map_err(|e| format!("No se pudo leer el progreso: {e}"))?;
    Ok(Some(contents))
}

/// Exporta una copia legible del progreso y devuelve la ruta del archivo.
/// Util para respaldar o mover el progreso entre dispositivos manualmente.
#[tauri::command]
fn export_progress(app: AppHandle, state: String) -> Result<String, String> {
    let value: serde_json::Value =
        serde_json::from_str(&state).map_err(|e| format!("Progreso no es JSON valido: {e}"))?;
    let pretty = serde_json::to_string_pretty(&value)
        .map_err(|e| format!("No se pudo formatear el progreso: {e}"))?;
    let path = data_dir(&app)?.join(EXPORT_FILE);
    fs::write(&path, pretty).map_err(|e| format!("No se pudo exportar el progreso: {e}"))?;
    Ok(path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_app_info,
            save_progress,
            load_progress,
            export_progress
        ])
        .run(tauri::generate_context!())
        .expect("error al iniciar NExys");
}
