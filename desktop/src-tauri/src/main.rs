#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_sql::{Migration, MigrationKind};
fn main() {
 let migrations = vec![Migration { version: 1, description: "local study data", sql: "CREATE TABLE packs(id TEXT PRIMARY KEY, body TEXT NOT NULL); CREATE TABLE attempts(id INTEGER PRIMARY KEY AUTOINCREMENT, pack_id TEXT NOT NULL, question_id TEXT NOT NULL, correct INTEGER NOT NULL, at INTEGER NOT NULL); CREATE TABLE preferences(key TEXT PRIMARY KEY, body TEXT NOT NULL);", kind: MigrationKind::Up }];
 tauri::Builder::default().plugin(tauri_plugin_sql::Builder::default().add_migrations("sqlite:mba-os.db", migrations).build()).run(tauri::generate_context!()).expect("desktop startup failed");
}