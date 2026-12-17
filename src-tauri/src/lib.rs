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

// Keep sync_all and lock acquisition off the UI thread. The JS invoke contract
// is unchanged, including null on first launch and the original file name.
async fn disk<T: Send + 'static>(
    job: impl FnOnce() -> std::io::Result<T> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(job)
        .await
        .map_err(|e| e.to_string())?
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn save_progress(app: AppHandle, state: String) -> Result<(), String> {
    let dir = data_dir(&app)?;
    disk(move || storage::save(&dir, &state)).await
}

#[tauri::command]
async fn load_progress(app: AppHandle) -> Result<Option<String>, String> {
    let dir = data_dir(&app)?;
    disk(move || storage::load(&dir)).await
}

#[tauri::command]
async fn export_progress(app: AppHandle, state: String) -> Result<String, String> {
    let dir = data_dir(&app)?;
    let path = disk(move || storage::export(&dir, &state)).await?;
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

// Persistence design (SQLite-ready, JSON today):
// The snapshot is a single versioned JSON document (schema + revision),
// written atomically with two rotating backups and a file lock. This is
// deliberately SQLite-ready: `revision()` is the migration gate, and a
// future rusqlite layer can store (revision, schema, payload) rows and
// replay the same validation without changing the JS invoke contract.
// rusqlite/bundled is NOT added yet: it cannot be compile-verified in this
// stage and risks the Android build; JSON backup/restore is verified.
mod storage {
    use serde_json::Value;
    use std::fs::{self, File, OpenOptions};
    use std::io::{self, Error, ErrorKind, Read, Write};
    use std::path::{Path, PathBuf};
    use std::time::{SystemTime, UNIX_EPOCH};

    const LIVE: &str = "nexys-progress.json";
    const PENDING: &str = "nexys-progress.json.tmp";
    const BACKUP: &str = "nexys-progress.json.bak";
    const OLDER: &str = "nexys-progress.json.bak.2";
    const MAX_UNITS: usize = 2_000_000;
    const MAX_BYTES: usize = MAX_UNITS * 3;
    const MAX_SAFE: u64 = 9_007_199_254_740_991;

    // The frontend checks individual cards, lab and exam data. Here we also
    // accept v1 snapshots without a revision, so old data can be backed up.
    fn revision(raw: &str) -> io::Result<u64> {
        let invalid = || Error::new(ErrorKind::InvalidData, "Invalid progress snapshot");
        if raw.len() > MAX_BYTES
            || (raw.len() > MAX_UNITS && raw.encode_utf16().count() > MAX_UNITS)
        {
            return Err(invalid());
        }
        let v: Value = serde_json::from_str(raw).map_err(|_| invalid())?;
        if v["xp"].as_u64().is_none_or(|xp| xp >= MAX_SAFE)
            || ["done", "cards", "labs", "errors", "portfolio"]
                .iter()
                .any(|key| v.get(*key).is_some_and(|field| !field.is_object()))
            || v.get("lang")
                .is_some_and(|l| !matches!(l.as_str(), Some("es" | "pt" | "en")))
            || v.get("results").is_some_and(|r| !r.is_array())
        {
            return Err(invalid());
        }
        if v.get("schema")
            .is_some_and(|s| !matches!(s.as_u64(), Some(1 | 2)))
        {
            return Err(Error::new(
                ErrorKind::Unsupported,
                "Unknown progress version",
            ));
        }
        match v.get("revision") {
            Some(r) => r.as_u64().filter(|n| *n < MAX_SAFE).ok_or_else(invalid),
            None => Ok(0),
        }
    }

    fn read(path: &Path) -> io::Result<Option<(u64, String)>> {
        let file = match File::open(path) {
            Err(e) if e.kind() == ErrorKind::NotFound => return Ok(None),
            other => other?,
        };
        let mut raw = String::new();
        file.take(MAX_BYTES as u64 + 1).read_to_string(&mut raw)?;
        Ok(Some((revision(&raw)?, raw)))
    }

    pub fn load(dir: &Path) -> io::Result<Option<String>> {
        let mut best: Option<(u64, String)> = None;
        let mut failure = None;
        // A complete pending write may be newer than the primary after a crash.
        for file in [LIVE, PENDING, BACKUP, OLDER] {
            if file == BACKUP && best.is_some() {
                break;
            }
            match read(&dir.join(file)) {
                Ok(Some(candidate)) if best.as_ref().is_none_or(|b| candidate.0 > b.0) => {
                    best = Some(candidate);
                }
                Err(e) => failure = Some(e),
                _ => {}
            }
        }
        match (best, failure) {
            (Some((_, raw)), _) => Ok(Some(raw)),
            (None, Some(e)) => Err(e),
            _ => Ok(None),
        }
    }

    fn write_synced(path: &Path, raw: &str) -> io::Result<()> {
        let mut f = File::create(path)?;
        f.write_all(raw.as_bytes())?;
        f.sync_all()
    }

    fn valid_copy(path: &Path) -> io::Result<Option<(u64, String)>> {
        match read(path) {
            // Corruption is recoverable. I/O failures and unsupported formats
            // must stop rotation instead of silently overwriting a snapshot.
            Err(e) if e.kind() == ErrorKind::InvalidData => Ok(None),
            other => other,
        }
    }

    pub fn save(dir: &Path, state: &str) -> io::Result<()> {
        let next = revision(state)?;
        // One writer at a time, even with a second desktop instance.
        let lock = OpenOptions::new()
            .write(true)
            .create(true)
            .truncate(false)
            .open(dir.join("nexys-progress.lock"))?;
        lock.lock()?;
        let live = dir.join(LIVE);
        let tmp = dir.join(PENDING);
        let backup = dir.join(BACKUP);
        let current = valid_copy(&live)?;
        let pending = valid_copy(&tmp)?;
        if current
            .iter()
            .chain(pending.iter())
            .any(|(rev, _)| *rev > next)
        {
            return Err(Error::new(ErrorKind::InvalidInput, "Stale revision"));
        }
        // Preserve the newest good state. Never rotate invalid bytes into a
        // known-good backup. The primary stays in place until the last rename.
        if let Some((_, old)) = current.into_iter().chain(pending).max_by_key(|(r, _)| *r) {
            let stage = dir.join("nexys-progress.json.bak.tmp");
            write_synced(&stage, &old)?;
            if valid_copy(&backup)?.is_some() {
                fs::rename(&backup, dir.join(OLDER))?;
            }
            fs::rename(&stage, &backup)?;
        }
        write_synced(&tmp, state)?;
        fs::rename(&tmp, &live)?;
        #[cfg(unix)]
        File::open(dir)?.sync_all()?;
        Ok(())
    }

    pub fn export(dir: &Path, state: &str) -> io::Result<PathBuf> {
        revision(state)?;
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis();
        for count in 0..1000 {
            let path = dir.join(format!("nexys-progress-export-{stamp}-{count}.json"));
            let mut f = match OpenOptions::new().write(true).create_new(true).open(&path) {
                Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
                other => other?,
            };
            // Preserve the accepted byte representation for reimport.
            if let Err(e) = f.write_all(state.as_bytes()).and_then(|_| f.sync_all()) {
                drop(f);
                let _ = fs::remove_file(&path);
                return Err(e);
            }
            return Ok(path);
        }
        Err(Error::new(
            ErrorKind::AlreadyExists,
            "Export name collision",
        ))
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        const V1: &str = r#"{"xp":85}"#;
        const V2: &str = r#"{"schema":2,"revision":1,"xp":110}"#;
        const V3: &str = r#"{"schema":2,"revision":2,"xp":150}"#;

        fn isolated(name: &str, test: impl FnOnce(&Path)) {
            let stamp = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos();
            let dir =
                std::env::temp_dir().join(format!("nexys-{name}-{}-{stamp}", std::process::id()));
            fs::create_dir(&dir).unwrap();
            test(&dir);
            for file in fs::read_dir(&dir).unwrap() {
                fs::remove_file(file.unwrap().path()).unwrap();
            }
            fs::remove_dir(dir).unwrap();
        }

        #[test]
        fn fallback_after_missing_or_corrupt_files() {
            isolated("fallback", |dir| {
                assert_eq!(load(dir).unwrap(), None);
                for data in [V1, V2, V3] {
                    save(dir, data).unwrap();
                    assert_eq!(load(dir).unwrap().as_deref(), Some(data));
                }
                fs::write(dir.join(LIVE), "{").unwrap();
                assert_eq!(load(dir).unwrap().as_deref(), Some(V2));
                fs::remove_file(dir.join(LIVE)).unwrap();
                fs::write(dir.join(BACKUP), "[]").unwrap();
                assert_eq!(load(dir).unwrap().as_deref(), Some(V1));
                fs::write(dir.join(OLDER), "null").unwrap();
                assert!(load(dir).is_err());
            });
        }

        #[test]
        fn interruption_and_rotation() {
            isolated("interrupted", |dir| {
                save(dir, V1).unwrap();
                fs::write(dir.join(PENDING), "{").unwrap();
                assert_eq!(load(dir).unwrap().as_deref(), Some(V1));
                fs::write(dir.join(PENDING), V2).unwrap();
                assert_eq!(load(dir).unwrap().as_deref(), Some(V2));
                assert!(save(dir, V1).is_err());
                save(dir, V3).unwrap();
                assert_eq!(fs::read_to_string(dir.join(BACKUP)).unwrap(), V2);
                fs::write(dir.join(LIVE), "bad").unwrap();
                save(dir, V3).unwrap();
                assert_eq!(fs::read_to_string(dir.join(BACKUP)).unwrap(), V2);
            });
        }

        #[test]
        fn validation_and_unique_exports() {
            isolated("exports", |dir| {
                save(dir, V1).unwrap();
                for data in [
                    "{}",
                    "null",
                    "[]",
                    r#"{"xp":-1}"#,
                    r#"{"xp":1,"schema":99}"#,
                ] {
                    assert!(save(dir, data).is_err());
                    assert!(export(dir, data).is_err());
                }
                assert_eq!(load(dir).unwrap().as_deref(), Some(V1));
                let first = export(dir, V1).unwrap();
                let second = export(dir, V2).unwrap();
                assert_ne!(first, second);
                assert_eq!(fs::read_to_string(first).unwrap(), V1);
                assert_eq!(fs::read_to_string(second).unwrap(), V2);
            });
        }
    }
}
