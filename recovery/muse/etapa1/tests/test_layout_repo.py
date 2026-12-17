#!/usr/bin/env python3
"""P1-02 Etapa 1.2: regresiones desde el layout real del repositorio.

Construye en un directorio limpio:
  recovery/muse/etapa1/{tests,validador}/
  recovery/muse/academic-content/exportacion-auditoria/<json>
y ejecuta tests/regresiones_validador.py sin argumentos desde otro cwd.
Debe encontrar el JSON en academic-content/exportacion-auditoria/ (la ruta
que la detección anterior omitía) y terminar REGRESIONES: OK.
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ETAPA = Path(__file__).resolve().parent.parent
NOMBRE = "nexys-contenido-academico-2026-12-17.json"
FUENTES_JSON = [
    Path.home() / "workspace" / "your_files" / NOMBRE,
    ETAPA.parent / "nexys-v14-etapa0" / NOMBRE,
    ETAPA.parent.parent / "academic-content" / "exportacion-auditoria" / NOMBRE,
]


def main():
    fuente = next((f for f in FUENTES_JSON if f.is_file()), None)
    if fuente is None:
        print("FALLO: no se encontró el JSON académico fuente")
        return 1
    with tempfile.TemporaryDirectory() as tmp:
        muse = Path(tmp) / "recovery" / "muse"
        etapa1 = muse / "etapa1"
        (etapa1 / "tests").mkdir(parents=True)
        (etapa1 / "validador").mkdir(parents=True)
        destino_json = muse / "academic-content" / "exportacion-auditoria"
        destino_json.mkdir(parents=True)
        shutil.copy(ETAPA / "tests" / "regresiones_validador.py",
                    etapa1 / "tests" / "regresiones_validador.py")
        shutil.copy(ETAPA / "validador" / "validar_exportacion.py",
                    etapa1 / "validador" / "validar_exportacion.py")
        shutil.copy(fuente, destino_json / NOMBRE)
        r = subprocess.run(
            [sys.executable, str(etapa1 / "tests" / "regresiones_validador.py")],
            capture_output=True, text=True, timeout=300, cwd=tmp)
        salida = r.stdout + r.stderr
        print(salida)
        ruta_ok = "academic-content/exportacion-auditoria" in salida.replace("\\", "/")
        ok = r.returncode == 0 and ruta_ok and "REGRESIONES: OK" in salida
        print("LAYOUT REPO:", "OK" if ok else "FALLO",
              f"(exit={r.returncode}, ruta academic-content={'sí' if ruta_ok else 'no'})")
        return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
