"""Valida las fuentes versionadas y prepara el contenido estático del atlas."""

import argparse
import hashlib
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / ".generado"
DEFAULT = "es"
CATALOGS = ("entidades", "relaciones", "rutas")
ID = re.compile(r"^[a-z0-9][a-z0-9-]*$")
HEADER = re.compile(r"^(#{1,4}) (.+)$")
LINK = re.compile(r"(!?)\[([^\]]+)\]\(([^)\s]+)\)")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def records(folder):
    result = {}
    for path in sorted((ROOT / "mols" / folder).rglob("*.json")):
        row = read(path)
        key = row["id"]
        require(ID.fullmatch(key) and path.stem == key and key not in result,
                f"{path}: identificador inválido, duplicado o distinto del archivo")
        result[key] = row
    require(result, f"Catálogo vacío: {folder}")
    return result


def validate(catalog, sources, map_data):
    entities, reactions, routes = (catalog[name] for name in CATALOGS)
    for name, rows in catalog.items():
        for key, row in rows.items():
            require(row["fuentes"] and set(row["fuentes"]) <= sources.keys(),
                    f"{name}/{key}: revisar fuentes")
    for key, row in entities.items():
        composition = row["composicion"]
        require(composition is None or all(re.fullmatch(r"[A-Z][a-z]?", symbol)
                and type(count) is int and count > 0 for symbol, count in composition.items()),
                f"{key}: composición inválida")
        graph = row["estructura"]
        if graph["atomos"] is not None:
            ids = {atom["id"] for atom in graph["atomos"]}
            require(len(ids) == len(graph["atomos"]) and graph["enlaces"] is not None,
                    f"{key}: grafo atómico inválido")
            for bond in graph["enlaces"]:
                require(len(set(bond["atomos"])) == 2 and set(bond["atomos"]) <= ids
                        and bond["orden"] in {1, 1.5, 2, 3}, f"{key}: enlace inválido")
        for prop in row["propiedades"]:
            require(prop["fuente"] in row["fuentes"], f"{key}: descriptor sin fuente declarada")

    for key, row in reactions.items():
        require(row["ruta"] in routes, f"{key}: ruta desconocida")
        require((row["tipo"], row["direccion"]) in {
            ("reaccion", "directa"), ("reaccion", "reversible"), ("agregado", "agrupada")
        }, f"{key}: tipo o dirección inválidos")
        for side in ("sustratos", "productos"):
            parts = row[side]
            require(parts and len({p["entidad"] for p in parts}) == len(parts),
                    f"{key}: lado vacío o con participantes duplicados")
            for participant in parts:
                require(participant["entidad"] in entities and
                        type(participant["coeficiente"]) in (int, float) and
                        participant["coeficiente"] > 0, f"{key}: participante inválido")

    poster = map_data["lamina"]
    require(poster["fuente"] in sources and set(poster) ==
            {"fuente", "anchoPx", "altoPx", "sha256"} and
            re.fullmatch(r"[a-f0-9]{64}", poster["sha256"]),
            "Mapa: guardar únicamente datos de procedencia de la lámina")
    colores = {"general", "plantas", "animales", "microbios", "regulacion"}
    anclas = {"start", "middle", "end"}
    trazado = re.compile(r"[MLHVQCZ0-9 .,-]+")
    formas = map_data["estructuras"]
    require(formas.keys() == {n["entidad"] for n in map_data["nodos"]},
            "Mapa: cada compuesto con posición requiere una estructura vectorial")
    for ident, forma in formas.items():
        require(forma["enlaces"] and forma["grupos"] and
                all(trazado.fullmatch(b["d"]) for b in forma["enlaces"]) and
                all(g["texto"] and g["ancla"] in anclas and
                    0 <= g["x"] <= 80 and 0 <= g["y"] <= 98 for g in forma["grupos"]),
                f"Mapa: estructura vectorial inválida {ident}")
    zone_ids = [zone["id"] for zone in map_data["zonas"]]
    require(len(zone_ids) == len(set(zone_ids)) and set(zone_ids) <= routes.keys(),
            "Mapa: zonas desconocidas o repetidas")
    node_ids = set()
    for node in map_data["nodos"]:
        require(node["id"] not in node_ids and node["entidad"] in entities
                and node["ruta"] in zone_ids, f"Mapa: nodo inválido {node['id']}")
        require(0 < node["x"] < map_data["ancho"] and 0 < node["y"] < map_data["alto"]
                and node["ancho"] > 0 and node["alto"] > len(node["rotulos"]) * 3.25 + 1
                and all(node["rotulos"]),
                f"Mapa: posición inválida {node['id']}")
        node_ids.add(node["id"])
    edge_ids = set()
    for edge in map_data["aristas"]:
        key = edge["id"]
        require(key not in edge_ids and key in reactions and edge["ruta"] == reactions[key]["ruta"],
                f"Mapa: arista inválida {key}")
        require(edge["ruta"] in zone_ids and edge["segmentos"] and
                all(trazado.fullmatch(s["d"]) and s["color"] in colores
                    and all(type(s[k]) is bool for k in ("inicio", "fin", "discontinuo"))
                    for s in edge["segmentos"]),
                f"Mapa: trazado inválido {key}")
        require(0 < edge["etiqueta"][0] < map_data["ancho"] and
                0 < edge["etiqueta"][1] < map_data["alto"],
                f"Mapa: punto de enfoque fuera de lámina {key}")
        require(edge["enzima"]["ancla"] in anclas and all(edge["enzima"]["lineas"]),
                f"Mapa: rótulo de enzima inválido {key}")
        intermedios = edge.get("intermediarios", [])
        require(len(set(intermedios)) == len(intermedios)
                and set(intermedios) <= formas.keys(), f"Mapa: intermediarios inválidos {key}")
        edge_ids.add(key)

    notes = map_data["anotaciones"]
    require(len({n["id"] for n in notes}) == len(notes) and all(
        n["entidad"] in entities and n["reaccion"] in edge_ids and n["color"] in colores
        and n["texto"] and 0 < n["x"] < map_data["ancho"] and 0 < n["y"] < map_data["alto"]
        for n in notes), "Mapa: anotaciones con IDs o posiciones inválidos")

    cobertura = read(ROOT / "mols" / "mapa" / "cobertura.json")
    grid = cobertura["rejilla"]
    require(cobertura["fuente"] == poster["fuente"], "Cobertura: referencia distinta de la lámina")
    esperados = {(x, y) for x in range(grid["columnas"]) for y in range(grid["filas"])}
    sectores = cobertura["sectores"]
    require(len({s["id"] for s in sectores}) == len(sectores) == len(esperados) and
            {(s["columna"], s["fila"]) for s in sectores} == esperados and
            all(s["estado"] in {"pendiente", "en-transcripcion", "cotejado"} for s in sectores),
            "Cobertura: sectores incompletos o repetidos")


def safe_url(url, image):
    if image:
        return url.startswith("medios/") and ".." not in url.split("/")
    parts = urlsplit(url)
    return (parts.scheme == "https" and bool(parts.netloc)) or bool(
        re.fullmatch(r"#(?:mapa|enciclopedia)/(?:entidades|relaciones|rutas)/[a-z0-9-]+", url)
    )


def inline(text):
    result = []
    cursor = 0
    for match in LINK.finditer(text):
        type_mark, label, url = match.groups()
        result.append(html.escape(text[cursor:match.start()]))
        require(safe_url(url, bool(type_mark)), f"URL de artículo no admitida: {url}")
        label, url = html.escape(label), html.escape(url, quote=True)
        if type_mark:
            result.append(f'<img src="data/{url}" alt="{label}" loading="lazy">')
        else:
            result.append(f'<a href="{url}">{label}</a>')
        cursor = match.end()
    result.append(html.escape(text[cursor:]))
    return "".join(result)


def render(path):
    blocks = re.split(r"\n\s*\n", path.read_text(encoding="utf-8").strip())
    headings = []
    output = []
    title = None
    for block in blocks:
        header = HEADER.fullmatch(block)
        if header:
            depth, label = len(header[1]), header[2]
            if depth == 1:
                require(title is None and not output, f"{path}: debe empezar por un único H1")
                title = label
                continue
            anchor = f"seccion-{len(headings) + 1}"
            headings.append({"id": anchor, "texto": label, "nivel": depth})
            output.append(f'<h{depth} id="{anchor}">{inline(label)}</h{depth}>')
        elif all(line.startswith("- ") for line in block.splitlines()):
            output.append("<ul>" + "".join(
                f"<li>{inline(line[2:])}</li>" for line in block.splitlines()) + "</ul>")
        else:
            output.append(f"<p>{inline(' '.join(block.splitlines()))}</p>")
    require(title and headings, f"{path}: necesita título y al menos una sección")
    return {"titulo": title, "indice": headings, "html": "\n".join(output)}


def write(relative, data):
    path = OUTPUT / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n",
                    encoding="utf-8", newline="\n")


def compile_project(check):
    meta = read(ROOT / "package.json")
    sources = read(ROOT / "mols" / "fuentes.json")
    catalog = {name: records(name) for name in CATALOGS}
    atlas = read(ROOT / "mols" / "mapa" / "atlas.json")
    atlas["estructuras"] = read(ROOT / "mols" / "mapa" / "estructuras.json")
    validate(catalog, sources, atlas)

    locales = {}
    for folder in sorted((ROOT / "i18n").iterdir()):
        if not (folder / "interfaz.json").is_file():
            continue
        ui = read(folder / "interfaz.json")
        names = read(folder / "atlas.json") if (folder / "atlas.json").is_file() else {}
        locales[folder.name] = (ui, names)
    base_ui, base_names = locales[DEFAULT]
    require(set(base_names) == set(CATALOGS), "Faltan categorías en la traducción de referencia")
    for name in CATALOGS:
        require(catalog[name].keys() == base_names[name].keys(),
                f"{DEFAULT}/{name}: faltan o sobran traducciones")
    dataset = {"version": meta["version"], "fuentes": sources, **catalog, "mapa": atlas}
    built = {"atlas.json": dataset}
    for locale, (labels, labels_by_kind) in locales.items():
        require(labels.keys() <= base_ui.keys(), f"{locale}: claves de interfaz desconocidas")
        merged = {}
        published = {}
        for name in CATALOGS:
            local_names = labels_by_kind.get(name, {})
            require(local_names.keys() <= catalog[name].keys(), f"{locale}/{name}: IDs desconocidos")
            merged[name] = {key: value | local_names.get(key, {})
                            for key, value in base_names[name].items()}
            published[name] = []
            for path in sorted((ROOT / "enciclopedia" / locale / name).glob("*.md")):
                require(path.stem in catalog[name], f"{path}: no hay ficha asociada")
                article = render(path)
                published[name].append(path.stem)
                built[f"articulos/{locale}/{name}/{path.stem}.json"] = article
        built[f"i18n/{locale}.json"] = {"interfaz": base_ui | labels, "atlas": merged,
                                         "publicados": published}
    built["idiomas.json"] = {"porDefecto": DEFAULT, "disponibles": list(locales)}

    if not check:
        if OUTPUT.exists():
            shutil.rmtree(OUTPUT)
        media = ROOT / "enciclopedia" / "medios"
        digest = hashlib.sha256(Path(__file__).read_bytes())
        digest.update(json.dumps(built, sort_keys=True, ensure_ascii=False).encode())
        for image in sorted(path for path in media.rglob("*") if path.is_file()):
            digest.update(image.relative_to(media).as_posix().encode())
            digest.update(hashlib.sha256(image.read_bytes()).digest())
        revision = digest.hexdigest()[:16]
        for path, data in built.items():
            if path.startswith("articulos/"):
                data["html"] = data["html"].replace(
                    'src="data/medios/', f'src="data/{revision}/medios/')
            write(f"{revision}/{path}", data)
        if media.is_dir():
            shutil.copytree(media, OUTPUT / revision / "medios")
        write("version.json", {"revision": revision})
    print(" | ".join(f"{len(catalog[name])} {name}" for name in CATALOGS)
          + f" | {len(atlas['nodos'])} nodos | {len(atlas['aristas'])} trazados"
          + f" | {sum(path.startswith('articulos/') for path in built)} artículos")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Valida sin escribir archivos.")
    compile_project(parser.parse_args().check)
