#!/usr/bin/env python3
"""Validador real del JSON de Auditoría de NExys (Etapa 0, V14).

Falla (exit != 0) si falta cualquier entidad esperada, hay IDs duplicados
o referencias cruzadas rotas. Tolerante a nombres de clave ES/EN y a
estructuras anidadas (secciones/preguntas dentro de lecciones).

Uso:
  python3 validar_exportacion.py <exportacion.json>
  python3 validar_exportacion.py --selftest
"""
import json, sys, tempfile, os
from collections import Counter

ALIASES = {
    "lessons":      ["lessons", "lecciones", "academia"],
    "sections":     ["sections", "secciones"],
    "questions":    ["questions", "preguntas", "quiz", "evaluacion"],
    "cards":        ["cards", "fichas", "tarjetas", "tarjetitas"],
    "terms":        ["terms", "terminos", "glossary", "glosario"],
    "modules":      ["modules", "modulos"],
    "dominar_cases":["dominar", "casos_dominar", "mastery_cases"],
    "workshift":    ["workshift", "turnos", "incidentes_workshift"],
    "customer_lab": ["customer_lab", "customerlab", "escenarios_cliente"],
    "noc_live":     ["noc_live", "noclive", "variantes_noc"],
    "routes":       ["routes", "rutas"],
    "competencies": ["competencies", "competencias", "habilidades"],
    "progress":     ["progress", "progreso", "estado_usuario"],
}
# Mínimos esperados según el exportador de Auditoría (2026-12-17).
EXPECTED_MIN = {
    "lessons": 41, "sections": 117, "questions": 197,  # 189 lección + 8 generales
    "cards": 163, "terms": 142, "modules": 12,
    "dominar_cases": 24, "customer_lab": 10, "noc_live": 3,
}
ID_KEYS = ["id", "uid", "slug", "identificador", "codigo"]
REF_RULES = [  # (campo referencia, colección destino)
    (["lesson_id", "leccion_id", "lessonId"], "lessons"),
    (["module_id", "modulo_id", "moduleId"], "modules"),
    (["competency_id", "competencia_id", "competencyId"], "competencies"),
    (["route_id", "ruta_id", "routeId"], "routes"),
]
PROGRESS_FIELDS = {"xp", "completed", "completada", "score", "puntuacion", "last_seen"}

def norm(k): return str(k).strip().lower().replace("-", "_").replace(" ", "_")

def collect(obj, found):
    """Recorre el JSON y acumula listas por alias de clave, a cualquier profundidad."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            nk = norm(k)
            for entity, aliases in ALIASES.items():
                if nk in aliases and isinstance(v, list):
                    found[entity].extend([x for x in v if isinstance(x, dict)])
            collect(v, found)
    elif isinstance(obj, list):
        for item in obj:
            collect(item, found)

def get_id(item):
    for k in ID_KEYS:
        if isinstance(item, dict) and item.get(k) not in (None, ""):
            return str(item[k])
    return None


def real_structure_counts(data):
    """Conteos exactos del formato real nexys-contenido-completo v1.
    Devuelve None si no es ese formato. Cada conteo se calcula desde las
    entidades, nunca desde el bloque `conteos` declarado."""
    if not str(data.get("formato","")).startswith("nexys-contenido"):
        return None
    esc=data.get("escenarios",{}); rutas=data.get("rutas",{})
    lecciones=data.get("lecciones",[])
    cd=esc.get("casosDominar",{})
    dominar=sum(len(v) for v in cd.values()) if isinstance(cd,dict) else len(cd)
    return {
        "lessons": len(lecciones),
        "sections": sum(len(l.get("sections",[])) for l in lecciones),
        "questions": sum(len(l.get("quiz",[])) for l in lecciones) + len(data.get("preguntas",{}).get("generales",[])),
        "cards": len(data.get("fichas",{}).get("tarjetas",[])),
        "terms": len(data.get("glosario",[])),
        "modules": len(rutas.get("caminoANoc",[])),
        "dominar_cases": dominar,
        "customer_lab": len(esc.get("customerLab",{}).get("scenarios",[])),
        "noc_live": len(esc.get("customerLab",{}).get("nocVariants",[])),
        "workshift": len(esc.get("workShift",[])),
        "workshift_incidents": sum(len(t.get("incidents",[])) for t in esc.get("workShift",[])),
        "routes": len(rutas.get("rutasAprendizaje",[])),
        "competencies": len(rutas.get("habilidades",[])),
        "progress": 0 if data.get("progreso") is None else 1,
    }

def real_structure_errors(data):
    errors=[]
    if data.get("progreso") is not None:
        errors.append("progreso personal incluido en el archivo de contenido (debe viajar separado)")
    lids=[l.get("id") for l in data.get("lecciones",[])]
    if len(set(lids))!=len(lids): errors.append("lecciones: IDs duplicados")
    cards=[c.get("id") for c in data.get("fichas",{}).get("tarjetas",[])]
    if len(set(cards))!=len(cards): errors.append("fichas: IDs duplicados")
    if set(cards)!=set(data.get("fichas",{}).get("detalle",{})):
        errors.append("fichas: tarjetas y detalle no coinciden por ID")
    lidset=set(lids); rutas=data.get("rutas",{})
    for m in rutas.get("caminoANoc",[]):
        for ref in m.get("lessonIds",[]):
            if ref not in lidset: errors.append(f"caminoANoc: referencia rota lessonId={ref}")
    for g in data.get("preguntas",{}).get("enLecciones",[]):
        if g.get("leccion") not in lidset:
            errors.append(f"preguntas.enLecciones: referencia rota leccion={g.get('leccion')}")
    declared=data.get("conteos",{})
    checks={"lecciones":"lessons","seccionesDeLeccion":"sections","fichasConocimiento":"cards",
            "terminosGlosario":"terms","modulosCaminoANoc":"modules","casosDominar":"dominar_cases",
            "escenariosCustomerLab":"customer_lab","variantesNocLive":"noc_live"}
    counts=real_structure_counts(data) or {}
    for dk,ek in checks.items():
        if dk in declared and declared[dk]!=counts.get(ek):
            errors.append(f"conteos.{dk}={declared[dk]} no coincide con entidades={counts.get(ek)}")
    return errors

def validate(data):
    errors, warnings, report = [], [], {}
    if not isinstance(data, dict):
        return ["La raíz del JSON no es un objeto"], warnings, report
    found = {e: [] for e in ALIASES}
    collect(data, found)
    # Deduplicar por identidad de objeto (una lista puede alcanzarse dos veces)
    for e in found:
        seen, uniq = set(), []
        for it in found[e]:
            if id(it) not in seen:
                seen.add(id(it)); uniq.append(it)
        found[e] = uniq
    ids = {}
    for entity, items in found.items():
        report[entity] = len(items)
        item_ids = [get_id(i) for i in items]
        ids[entity] = {i for i in item_ids if i}
        dup = [i for i, c in Counter(x for x in item_ids if x).items() if c > 1]
        if dup:
            errors.append(f"{entity}: IDs duplicados: {dup[:10]}")
        missing = sum(1 for i in item_ids if not i)
        if items and missing:
            warnings.append(f"{entity}: {missing}/{len(items)} sin ID estable (asignar según IDENTIFICADORES.md)")
    real=real_structure_counts(data)
    if real is not None:
        report.update(real)
        errors.extend(real_structure_errors(data))
    for entity, minimum in EXPECTED_MIN.items():
        if report.get(entity, 0) < minimum:
            errors.append(f"{entity}: {report.get(entity,0)} encontrados, mínimo esperado {minimum}")
    # Referencias cruzadas
    for entity, items in found.items():
        for item in items:
            for ref_keys, target in REF_RULES:
                for rk in ref_keys:
                    if rk in item and item[rk] not in (None, "") and ids.get(target):
                        if str(item[rk]) not in ids[target]:
                            errors.append(f"{entity}: referencia rota {rk}={item[rk]} (no existe en {target})")
    # Separación progreso/contenido
    for entity in ("lessons", "questions", "cards"):
        mixed = sum(1 for i in found[entity] if PROGRESS_FIELDS & {norm(k) for k in i})
        if mixed:
            warnings.append(f"{entity}: {mixed} entidades mezclan campos de progreso con contenido")
    if report.get("progress", 0) == 0 and not any(norm(k) in ALIASES["progress"] for k in data):
        warnings.append("Sin bloque de progreso detectable: verificar que el progreso viaje separado del contenido")
    return errors, warnings, report

def run(path):
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        print(f"ERROR: JSON ilegible: {e}"); return 1
    errors, warnings, report = validate(data)
    print("== Conteos por entidad ==")
    for e in sorted(report):
        exp = EXPECTED_MIN.get(e)
        print(f"  {e}: {report[e]}" + (f" (mínimo {exp})" if exp else ""))
    for w in warnings: print(f"AVISO: {w}")
    for e in errors: print(f"ERROR: {e}")
    print("RESULTADO:", "OK" if not errors else f"FALLO ({len(errors)} errores)")
    return 0 if not errors else 1

def synthetic(valid=True):
    lessons = [{"id": f"les-{i:03d}", "titulo": f"Lección {i}",
                "secciones": [{"id": f"sec-{i:03d}-{j}"} for j in range(3)],
                "preguntas": [{"id": f"q-{i:03d}-{j}", "leccion_id": f"les-{i:03d}"} for j in range(4)]}
               for i in range(41)]
    # 41*3=123 secciones >=117 ; 41*4=164 preguntas + 33 generales = 197
    data = {
        "lecciones": lessons,
        "preguntas_generales": [],
        "preguntas": [{"id": f"q-gen-{i}"} for i in range(33)],
        "fichas": [{"id": f"card-{i:03d}", "competencia_id": "comp-001"} for i in range(163)],
        "glosario": [{"id": f"term-{i:03d}"} for i in range(142)],
        "modulos": [{"id": f"mod-{i:02d}"} for i in range(12)],
        "dominar": [{"id": f"case-dom-{i:02d}"} for i in range(24)],
        "customer_lab": [{"id": f"case-cust-{i:02d}"} for i in range(10)],
        "noc_live": [{"id": f"case-noc-{i}"} for i in range(3)],
        "competencias": [{"id": "comp-001"}],
        "progreso": [{"xp": 100}],
    }
    if not valid:
        data["lecciones"] = lessons[:10]                 # faltan entidades
        data["fichas"][0]["id"] = data["fichas"][1]["id"]  # ID duplicado
        data["fichas"][2]["competencia_id"] = "comp-inexistente"  # referencia rota
    return data

def selftest():
    ok = True
    for name, data, expect_pass in [("válido", synthetic(True), True),
                                    ("corrupto", synthetic(False), False)]:
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump(data, f); path = f.name
        print(f"\n--- Caso sintético {name} (debe {'pasar' if expect_pass else 'fallar'}) ---")
        rc = run(path); os.unlink(path)
        passed = (rc == 0) == expect_pass
        print(f"selftest {name}: {'OK' if passed else 'FALLO DEL VALIDADOR'}")
        ok &= passed
    print("\nSELFTEST:", "OK" if ok else "FALLO")
    return 0 if ok else 1

if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--selftest":
        sys.exit(selftest())
    if len(sys.argv) != 2:
        print(__doc__); sys.exit(2)
    sys.exit(run(sys.argv[1]))
