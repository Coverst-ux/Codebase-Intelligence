use std::process::Command;
use std::path::PathBuf;


#[tauri::command]
fn scan_repository(path: String) -> Result <String, String>{
  let executable_path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../backend/main.exe");
  let output = Command::new(executable_path).arg(path).output().map_err(|error| format!("Failed to execute scanner: {}", error))?;
  
  if !output.status.success(){
    return Err(String::from_utf8_lossy(&output.stderr).to_string());
  }
  Ok(String::from_utf8_lossy(&output.stdout).to_string())
}


#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default().plugin(tauri_plugin_dialog::init()).invoke_handler(tauri::generate_handler![scan_repository])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
