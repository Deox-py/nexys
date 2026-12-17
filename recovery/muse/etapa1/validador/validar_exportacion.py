#!/usr/bin/env python3
"""Validador real del JSON de Auditoría de NExys (Etapa 1, V14).

Falla (exit != 0) si falta cualquier entidad esperada, hay IDs duplicados
o referencias cruzadas rotas. Tolerante a nombres de clave ES/EN y a
estructuras anidadas (secciones/preguntas dentro de lecciones).

Etapa 1 añade, sin debilitar ninguna regla de la Etapa 0:
  1. Pares ES/PT obligatorios: todo dict {es,pt} (o {es,pt,en}) del JSON
     debe tener es y pt no vacíos, y en las entidades principales del
     formato real el campo bilingüe debe existir (title/tagline/
     diagramTitle de lección, title/intuition/real/fail/body/keys de
     sección, label de nodo, message/description de paso, q/options/
     explanation de pregunta, front/back de ficha y title/concepto/
     practica/error de su detalle, def de glosario). Los strings solo-ES
     legítimos (nodes[].sub, glosario[].term/cat, fichas[].tag) no se
     exigen bilingües.
  2. Toda pregunta con options+correct (quiz, generales, enLecciones y
     cualquier otra del JSON): options lista de mínimo 2 y correct int
     (no bool) en [0, len(options)). Un correct int sin options también
     falla. Options sin correct es legítimo en escenarios puntuados por
     opción (score/ok/feedback) y no se exige.
  3. Correspondencia lecciones[].quiz <-> preguntas.enLecciones: cada
     lección exactamente una vez, mismo conteo y contenido idéntico
     pregunta a pregunta (identidad profunda).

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

# --- Etapa 1: pares ES/PT, correct/options y correspondencia quiz<->enLecciones ---
def _looks_bilingual(value):
    """Dict de idiomas aunque le falte uno (p. ej. {es} tras borrar pt):
    también debe fallar, no pasar desapercibido."""
    return isinstance(value, dict) and set(value) <= {"es", "pt", "en"} \
        and bool(set(value) & {"es", "pt"})

def _nonempty_lang(value):
    """Valor válido de un idioma: texto no vacío, o lista no vacía de textos
    no vacíos (pasos/pantalla) o de objetos con textos no vacíos
    (customerLab.phrases: [{label, text}])."""
    if isinstance(value, str):
        return bool(value.strip())
    if isinstance(value, list):
        if not value:
            return False
        for item in value:
            if isinstance(item, str):
                if not item.strip():
                    return False
            elif isinstance(item, dict):
                if not item or not all(isinstance(v, str) and v.strip()
                                       for v in item.values()):
                    return False
            else:
                return False
        return True
    return False

def check_bilingual(value, path, errors):
    """Exige un par {es,pt} (o {es,pt,en}) presente y con es/pt no vacíos."""
    if value is None:
        errors.append(f"{path}: falta el par bilingüe {{es,pt}} obligatorio")
        return
    if not _looks_bilingual(value):
        errors.append(f"{path}: debe ser par bilingüe {{es,pt}}, "
                      f"encontrado {type(value).__name__}")
        return
    for lang in ("es", "pt"):
        if not _nonempty_lang(value.get(lang)):
            errors.append(f"{path}.{lang}: falta o está vacío "
                          f"(par ES/PT obligatorio)")

def _cap(errors, limit=50):
    if len(errors) <= limit:
        return errors
    return errors[:limit] + [f"... y {len(errors) - limit} errores más de "
                             f"la misma categoría (total {len(errors)})"]

def global_structure_errors(data):
    """Reglas genéricas a cualquier profundidad y formato: todo dict
    bilingüe completo y toda pregunta con options+correct válida.
    Solo se validan dicts ya bilingües: los strings solo-ES legítimos
    (nodes[].sub, glosario[].term) quedan fuera por construcción."""
    errors = []
    def walk(obj, path):
        if isinstance(obj, dict):
            if _looks_bilingual(obj):
                check_bilingual(obj, path or "<raíz>", errors)
            if "options" in obj and "correct" in obj:
                opts, cor = obj["options"], obj["correct"]
                if not isinstance(opts, list) or len(opts) < 2:
                    errors.append(f"{path}.options: mínimo 2 opciones, "
                                  f"encontrado {opts!r:.80}")
                elif not isinstance(cor, int) or isinstance(cor, bool) \
                        or not 0 <= cor < len(opts):
                    errors.append(f"{path}.correct={cor!r} no es un int en "
                                  f"[0, {len(opts)})")
            elif isinstance(obj.get("correct"), int) \
                    and not isinstance(obj.get("correct"), bool):
                errors.append(f"{path}.correct={obj['correct']!r} sin "
                              f"options: pregunta incompleta")
            for k, v in obj.items():
                walk(v, f"{path}.{k}" if path else str(k))
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                walk(v, f"{path}[{i}]")
    walk(data, "")
    return errors

def _check_question(q, path, errors):
    """Pregunta de quiz/generales/enLecciones: q, options (mínimo 2, cada
    una bilingüe), correct presente y explanation bilingüe. El tipo/rango
    de correct lo exige además global_structure_errors."""
    if not isinstance(q, dict):
        errors.append(f"{path}: la pregunta no es un objeto")
        return
    check_bilingual(q.get("q"), f"{path}.q", errors)
    check_bilingual(q.get("explanation"), f"{path}.explanation", errors)
    opts = q.get("options")
    if not isinstance(opts, list) or len(opts) < 2:
        errors.append(f"{path}.options: mínimo 2 opciones bilingües")
    else:
        for i, op in enumerate(opts):
            check_bilingual(op, f"{path}.options[{i}]", errors)
    if "correct" not in q:
        errors.append(f"{path}.correct: falta el índice de respuesta correcta")

def main_entity_errors(data):
    """Campos bilingües obligatorios en las entidades principales del
    formato real (verificado contra el original: son dict {es,pt} en el
    100% de las instancias). Atrapa también el campo borrado entero, que
    el recorrido global no puede ver."""
    errors = []
    for li, lec in enumerate(data.get("lecciones") or []):
        if not isinstance(lec, dict):
            continue
        base = f"lecciones[{li}]"
        for field in ("title", "tagline", "diagramTitle"):
            check_bilingual(lec.get(field), f"{base}.{field}", errors)
        for si, sec in enumerate(lec.get("sections") or []):
            if not isinstance(sec, dict):
                continue
            for field in ("title", "intuition", "real", "fail"):
                check_bilingual(sec.get(field),
                                f"{base}.sections[{si}].{field}", errors)
            for field in ("body", "keys"):
                items = sec.get(field)
                if not isinstance(items, list) or not items:
                    errors.append(f"{base}.sections[{si}].{field}: lista "
                                  f"bilingüe no vacía requerida")
                else:
                    for ii, it in enumerate(items):
                        check_bilingual(
                            it, f"{base}.sections[{si}].{field}[{ii}]", errors)
        for ni, node in enumerate(lec.get("nodes") or []):
            if isinstance(node, dict):
                # nodes[].sub es string solo-ES legítimo: no se exige par.
                check_bilingual(node.get("label"),
                                f"{base}.nodes[{ni}].label", errors)
        for ti, step in enumerate(lec.get("steps") or []):
            if isinstance(step, dict):
                for field in ("message", "description"):
                    check_bilingual(step.get(field),
                                    f"{base}.steps[{ti}].{field}", errors)
        for qi, q in enumerate(lec.get("quiz") or []):
            _check_question(q, f"{base}.quiz[{qi}]", errors)
    preguntas = data.get("preguntas") or {}
    for qi, q in enumerate(preguntas.get("generales") or []):
        _check_question(q, f"preguntas.generales[{qi}]", errors)
    for gi, grupo in enumerate(preguntas.get("enLecciones") or []):
        if isinstance(grupo, dict):
            for qi, q in enumerate(grupo.get("preguntas") or []):
                _check_question(
                    q, f"preguntas.enLecciones[{gi}].preguntas[{qi}]", errors)
    fichas = data.get("fichas") or {}
    for ci, card in enumerate(fichas.get("tarjetas") or []):
        if isinstance(card, dict):
            for field in ("front", "back"):
                check_bilingual(card.get(field),
                                f"fichas.tarjetas[{ci}].{field}", errors)
    detalle = fichas.get("detalle") or {}
    if isinstance(detalle, dict):
        for cid, det in detalle.items():
            if isinstance(det, dict):
                for field in ("title", "concepto", "practica", "error"):
                    check_bilingual(det.get(field),
                                    f"fichas.detalle.{cid}.{field}", errors)
    for ti, term in enumerate(data.get("glosario") or []):
        if isinstance(term, dict):
            # glosario[].term/cat son strings solo-ES legítimos.
            check_bilingual(term.get("def"), f"glosario[{ti}].def", errors)
    return errors

def quiz_correspondence_errors(data):
    """lecciones[].quiz y preguntas.enLecciones deben ser la misma copia:
    cada lección una sola vez, mismo conteo e identidad profunda."""
    errors = []
    lecciones = [l for l in (data.get("lecciones") or [])
                 if isinstance(l, dict)]
    en = (data.get("preguntas") or {}).get("enLecciones") or []
    quiz_por_id = {l.get("id"): (l.get("quiz") or []) for l in lecciones}
    vistos = Counter(g.get("leccion") for g in en if isinstance(g, dict))
    for lid, quiz in quiz_por_id.items():
        if vistos.get(lid, 0) == 0:
            errors.append(f"preguntas.enLecciones: falta la lección {lid!r} "
                          f"({len(quiz)} preguntas de quiz sin correspondencia)")
        elif vistos[lid] > 1:
            errors.append(f"preguntas.enLecciones: lección {lid!r} aparece "
                          f"{vistos[lid]} veces (debe ser exactamente una)")
    for gi, grupo in enumerate(en):
        if not isinstance(grupo, dict):
            errors.append(f"preguntas.enLecciones[{gi}]: no es un objeto")
            continue
        lid = grupo.get("leccion")
        if lid not in quiz_por_id:
            continue  # referencia rota: ya la reporta real_structure_errors
        preguntas, quiz = grupo.get("preguntas"), quiz_por_id[lid]
        if not isinstance(preguntas, list):
            errors.append(f"preguntas.enLecciones[{gi}] ({lid}): "
                          f"'preguntas' no es una lista")
            continue
        if len(preguntas) != len(quiz):
            errors.append(f"correspondencia quiz<->enLecciones ({lid}): "
                          f"{len(quiz)} preguntas en lecciones[].quiz vs "
                          f"{len(preguntas)} en preguntas.enLecciones")
            continue
        for qi, (a, b) in enumerate(zip(quiz, preguntas)):
            if a != b:
                errors.append(f"correspondencia quiz<->enLecciones ({lid}) "
                              f"pregunta[{qi}]: contenido distinto entre "
                              f"lecciones[].quiz y preguntas.enLecciones")
                break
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
    errors.extend(_cap(global_structure_errors(data)))
    real=real_structure_counts(data)
    if real is not None:
        report.update(real)
        errors.extend(real_structure_errors(data))
        errors.extend(_cap(main_entity_errors(data)))
        errors.extend(quiz_correspondence_errors(data))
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
    errors = list(dict.fromkeys(errors))  # sin duplicados, orden estable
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
    bil = synthetic(True)
    bil["lecciones"][0]["titulo"] = {"es": "Lección", "pt": ""}  # par ES/PT vacío
    cor = synthetic(True)
    cor["preguntas"][0].update({"options": [{"es": "a", "pt": "a"},
                                            {"es": "b", "pt": "b"}],
                                "correct": 999})  # correct fuera de rango
    for name, data, expect_pass in [("válido", synthetic(True), True),
                                    ("corrupto", synthetic(False), False),
                                    ("par ES/PT vacío", bil, False),
                                    ("correct fuera de rango", cor, False)]:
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
