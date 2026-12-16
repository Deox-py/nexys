// Evita que se abra una ventana de consola extra en Windows en modo release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    nexys_lib::run()
}
