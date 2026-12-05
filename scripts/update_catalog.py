"""Comprueba las páginas de los juegos y genera el catálogo del portal."""

import json
import re
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urljoin
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/games.source.json"
OUTPUT = ROOT / "games.json"
OWNER = "dperezcabrera"


class PageTitle(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_title = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.parts.append(data)


def check_page(url):
    request = Request(url, headers={"User-Agent": "portal-game-catalog/1.0"})
    with urlopen(request, timeout=20) as response:
        if response.status != 200 or response.headers.get_content_type() != "text/html":
            raise ValueError(f"respuesta inesperada ({response.status}, {response.headers.get_content_type()})")
        parser = PageTitle()
        parser.feed(response.read().decode(response.headers.get_content_charset() or "utf-8"))
        parser.close()
    title = " ".join("".join(parser.parts).split())
    if not title:
        raise ValueError("falta el título HTML")
    return title


def read_descriptor(url, entry):
    try:
        with urlopen(url + "game.json", timeout=20) as response:
            descriptor = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        if error.code != 404:
            raise
        descriptor = entry

    fields = ("title", "category", "description")
    if not isinstance(descriptor, dict) or any(
        not isinstance(descriptor.get(field), str) or not descriptor[field].strip() for field in fields
    ):
        raise ValueError(f"la ficha requiere {', '.join(fields)}")
    return descriptor


def build_catalog():
    entries = json.loads(SOURCE.read_text(encoding="utf-8"))
    if not isinstance(entries, list):
        raise ValueError("la selección debe ser una lista")
    seen = set()
    games = []
    for position, entry in enumerate(entries, start=1):
        if not isinstance(entry, dict) or not isinstance(entry.get("repository"), str):
            raise ValueError(f"ficha {position}: falta el nombre del repositorio")
        repo = entry["repository"]
        if not re.fullmatch(r"[a-zA-Z0-9_-][a-zA-Z0-9._-]*", repo) or repo.lower() in seen:
            raise ValueError(f"repositorio no válido o repetido: {repo}")
        seen.add(repo.lower())
        url = f"https://{OWNER}.github.io/{repo}/"
        try:
            page_title = check_page(url)
            descriptor = read_descriptor(url, entry)
        except (OSError, ValueError) as error:
            raise ValueError(f"{url}: {error}") from error
        game = {
            "id": repo.lower(),
            "title": descriptor["title"],
            "description": descriptor["description"],
            "category": descriptor["category"],
            "url": url,
            "repository": f"https://github.com/{OWNER}/{repo}",
            "pageTitle": page_title,
        }
        for field in ("cover", "video"):
            remote_media = descriptor.get(field) if descriptor is not entry else None
            if isinstance(remote_media, str) and remote_media.strip():
                game[field] = urljoin(url, remote_media)
            elif entry.get(field):
                game[field] = entry[field]
        tags = descriptor.get("tags", entry.get("tags"))
        if tags is not None:
            if not isinstance(tags, list) or any(
                not isinstance(tag, str) or not tag.strip() for tag in tags
            ):
                raise ValueError(f"{url}: tags debe ser una lista de etiquetas de texto")
            game["tags"] = list(dict.fromkeys(tag.strip() for tag in tags))
        author = descriptor.get("author", entry.get("author"))
        if author is not None:
            if not isinstance(author, str) or not author.strip():
                raise ValueError(f"{url}: author debe ser un nombre de autor")
            game["author"] = author.strip()
        games.append(game)
    return {"games": games}


def main():
    catalog = build_catalog()
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=ROOT, delete=False) as output:
        temporary = Path(output.name)
    try:
        temporary.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        temporary.chmod(0o644)
        temporary.replace(OUTPUT)
    finally:
        temporary.unlink(missing_ok=True)
    print(f"{OUTPUT.name}: {len(catalog['games'])} juegos verificados")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit(f"Catálogo sin actualizar: {error}")
