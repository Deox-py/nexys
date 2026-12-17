#!/usr/bin/env python3
"""Regresiones del validador de NExys V14 Etapa 1.

Muta copias en memoria del JSON real (nunca el original) y exige:
  - original intacto            -> validador exit 0
  - lección sin título PT       -> exit != 0   (antes, Etapa 0: exit 0)
  - correct=999 en quiz         -> exit != 0   (antes, Etapa 0: exit 0)
  - enLecciones con 1 preg. menos -> exit != 0 (antes, Etapa 0: exit 0)
más casos extra de las mismas reglas. Si el validador de la Etapa 0 está
presente se ejecuta también para mostrar el antes/después en vivo; si no,
se usa el antes documentado (exit 0 en los 3 casos).

Uso:
  python3 regresiones_validador.py [ruta/al/export.json]
  (default: busca el JSON junto al repo recovery/muse/ o en ~/workspace)
Exit 0 solo si el original pasa y toda mutación falla.
"""
import copy
import json
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
VALIDADOR = AQUI.parent / "validador" / "validar_exportacion.py"
# Rutas candidatas: funciona desde el workspace local y desde el repo
# (recovery/muse/etapa1/tests/), sin depender de ~/workspace.
def _primero_existente(candidatos):
    for c in candidatos:
        if c.is_file():
            return c
    return candidatos[0]

VALIDADOR_ETAPA0 = _primero_existente([
    AQUI.parent.parent / "nexys-v14-etapa0" / "validar_exportacion.py",
    AQUI.parent.parent / "etapa0" / "validar_exportacion.py",
    AQUI.parent.parent.parent / "etapa0" / "validar_exportacion.py",
])
_NOMBRE_JSON = "nexys-contenido-academico-2026-12-17.json"


def _candidatos_json():
    """Rutas del JSON académico en el layout real del repositorio
    (recovery/muse/etapa1/tests/ -> recovery/muse/...) y en el workspace.
    Etapa 1.2 (P1-02): incluye academic-content/exportacion-auditoria/,
    que la detección anterior omitía."""
    candidatos = []
    # Sube por los ancestros buscando el layout recovery/muse/ completo.
    for ancestro in [AQUI, *AQUI.parents]:
        candidatos += [
            ancestro / "academic-content" / "exportacion-auditoria" / _NOMBRE_JSON,
            ancestro / "recovery" / "muse" / "academic-content"
            / "exportacion-auditoria" / _NOMBRE_JSON,
            ancestro / "etapa0" / _NOMBRE_JSON,
            ancestro / _NOMBRE_JSON,
        ]
    candidatos += [
        AQUI.parent.parent / "nexys-v14-etapa0" / _NOMBRE_JSON,
        Path.home() / "workspace" / "your_files" / _NOMBRE_JSON,
        Path.home() / "workspace" / "nexys-v14-etapa0" / _NOMBRE_JSON,
    ]
    # Sin duplicados, conservando el orden de preferencia.
    vistos, unicos = set(), []
    for c in candidatos:
        if str(c) not in vistos:
            vistos.add(str(c))
            unicos.append(c)
    return unicos


DEFAULT_JSON = _primero_existente(_candidatos_json())


def correr(validador, data):
    """Escribe data en un temporal y devuelve (exit_code, salida)."""
    with tempfile.NamedTemporaryFile(
            "w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
        path = f.name
    try:
        r = subprocess.run([sys.executable, str(validador), path],
                           capture_output=True, text=True, timeout=120)
        return r.returncode, r.stdout + r.stderr
    finally:
        Path(path).unlink(missing_ok=True)


def mutaciones(original):
    """(nombre, datos mutados, debe_pasar, antes_documentado_exit)"""
    casos = [("original intacto", copy.deepcopy(original), True, 0)]

    d = copy.deepcopy(original)
    del d["lecciones"][0]["title"]["pt"]
    casos.append(("lección sin título PT (title.pt borrado)", d, False, 0))

    d = copy.deepcopy(original)
    d["lecciones"][0]["quiz"][0]["correct"] = 999
    casos.append(("correct=999 en lecciones[0].quiz[0]", d, False, 0))

    d = copy.deepcopy(original)
    d["preguntas"]["enLecciones"][0]["preguntas"].pop()
    casos.append(("enLecciones[0] con una pregunta menos", d, False, 0))

    # --- Extra: mismas reglas, otros puntos de entrada ---
    d = copy.deepcopy(original)
    d["fichas"]["tarjetas"][0]["front"]["es"] = "   "
    casos.append(("[extra] ficha con front.es vacío", d, False, None))

    d = copy.deepcopy(original)
    d["preguntas"]["generales"][0]["correct"] = -1
    casos.append(("[extra] correct=-1 en preguntas.generales[0]", d, False, None))

    d = copy.deepcopy(original)
    d["preguntas"]["enLecciones"][1]["preguntas"][0]["explanation"]["es"] += " (alterado)"
    casos.append(("[extra] enLecciones mismo conteo, contenido distinto",
                  d, False, None))

    d = copy.deepcopy(original)
    d["preguntas"]["enLecciones"][1]["leccion"] = \
        d["preguntas"]["enLecciones"][0]["leccion"]
    casos.append(("[extra] enLecciones lección duplicada y otra ausente",
                  d, False, None))

    return casos


def main():
    ruta = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_JSON
    if not VALIDADOR.is_file():
        print(f"ERROR: no existe el validador {VALIDADOR}")
        return 2
    try:
        original = json.loads(ruta.read_text(encoding="utf-8"))
    except Exception as e:
        print(f"ERROR: JSON ilegible en {ruta}: {e}")
        return 2
    print(f"JSON real: {ruta}")
    print(f"Validador Etapa 1: {VALIDADOR}")
    hay_etapa0 = VALIDADOR_ETAPA0.is_file()
    print(f"Validador Etapa 0 (antes): "
          f"{VALIDADOR_ETAPA0 if hay_etapa0 else 'no presente, uso lo documentado'}")
    print()
    print(f"{'caso':<58} {'esperado':<10} {'antes':<8} {'después':<8} veredicto")
    print("-" * 100)
    fallos = 0
    for nombre, data, debe_pasar, antes_doc in mutaciones(original):
        rc, salida = correr(VALIDADOR, data)
        if hay_etapa0:
            rc_antes, _ = correr(VALIDADOR_ETAPA0, data)
            antes = f"exit {rc_antes}"
        elif antes_doc is not None:
            antes = f"exit {antes_doc}*"
        else:
            antes = "n/d"
        ok = (rc == 0) == debe_pasar
        fallos += 0 if ok else 1
        print(f"{nombre:<58} {'exit 0' if debe_pasar else 'exit !=0':<10} "
              f"{antes:<8} {'exit ' + str(rc):<8} {'OK' if ok else 'REGRESIÓN'}")
        if not ok:
            print("  salida del validador:\n  " +
                  "\n  ".join(salida.strip().splitlines()[-15:]))
        elif not debe_pasar:
            errores = [l for l in salida.splitlines() if l.startswith("ERROR:")]
            for e in errores[:3]:
                print(f"    {e}")
    print("-" * 100)
    if not hay_etapa0:
        print("* antes documentado al abrir la Etapa 1 (demostrado contra "
              "el validador de la Etapa 0).")
    print("REGRESIONES:", "OK" if fallos == 0 else f"FALLO ({fallos} casos)")
    return 0 if fallos == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
