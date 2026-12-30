"""Build the catalog from public datasets. Run with Python 3 and internet access.

Existing catalog files are not needed. Original records are read from data/.
Wikimedia image attribution is fetched before an image is included.
"""
import html
import base64
import json
import re
import time
import unicodedata
import urllib.parse
import urllib.request
import urllib.error
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
CACHE = Path(tempfile.gettempdir()) / "canis-catalog-cache"
CACHE.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "CanisInfoCatalog/1.0 (dog breed catalog attribution builder)"}
FCI_GROUPS = {
    1: "Sheepdogs and Cattle Dogs", 2: "Pinscher, Schnauzer and Molossoid",
    3: "Terriers", 4: "Dachshunds", 5: "Spitz and Primitive Types",
    6: "Scenthounds", 7: "Pointing Dogs", 8: "Retrievers, Flushing Dogs and Water Dogs",
    9: "Companion and Toy Dogs", 10: "Sighthounds",
}


def request_json(url):
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=45) as response:
                return json.load(response)
        except Exception as error:
            if attempt == 5:
                raise
            delay = 65 if isinstance(error, urllib.error.HTTPError) and error.code == 429 else 2 ** attempt
            time.sleep(delay)


def cached(name, url):
    file = CACHE / (name + ".json")
    if not file.exists():
        file.write_text(json.dumps(request_json(url)), encoding="utf-8")
    return json.loads(file.read_text(encoding="utf-8"))


def key(value):
    value = unicodedata.normalize("NFKD", value or "").encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "", value.lower())


def slug(value):
    value = re.sub(r"[\u0300-\u036f]", "", unicodedata.normalize("NFKD", value))
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def plain(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()


def commons_credits(entries):
    titles = sorted({urllib.parse.unquote(e["imageURL"].split("/Special:FilePath/")[-1]).replace("_", " ")
                     for e in entries if "/Special:FilePath/" in (e.get("imageURL") or "")})
    result = {}
    for offset in range(0, len(titles), 30):
        batch = titles[offset:offset + 30]
        params = urllib.parse.urlencode({
            "action": "query", "format": "json", "formatversion": "2", "redirects": "1",
            "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": "800",
            "titles": "|".join("File:" + title for title in batch),
        })
        data = cached("commons-" + str(offset), "https://commons.wikimedia.org/w/api.php?" + params)
        query = data.get("query", {})
        file_key = lambda value: key(re.sub(r"^File:", "", value, flags=re.I))
        redirects = {file_key(x["from"]): file_key(x["to"]) for x in query.get("normalized", []) + query.get("redirects", [])}
        pages = {}
        for page in query.get("pages", []):
            infos = page.get("imageinfo", [])
            if not infos:
                continue
            info = infos[0]
            meta = info.get("extmetadata", {})
            get = lambda field: plain(meta.get(field, {}).get("value", ""))
            license_name, license_url, author = get("LicenseShortName"), get("LicenseUrl"), get("Artist")
            # Include only images with a recognizable open license and attribution.
            if not author or not (re.search(r"^(CC BY(?:-SA)?(?:\s|$)|CC0|Public domain|GFDL)", license_name, re.I)):
                continue
            if "GFDL" in license_name.upper():
                continue
            pages[key(page["title"].removeprefix("File:"))] = {
                "url": info.get("thumburl") or info.get("url"),
                "author": author, "license": license_name, "license_url": license_url,
                "source_url": info.get("descriptionurl"),
            }
        for title in batch:
            k = file_key(title)
            for _ in range(4):
                if k not in redirects:
                    break
                k = redirects[k]
            if k in pages:
                result[key(title)] = pages[k]
        time.sleep(0.2)
    return result


def main():
    extra = cached("extra", "https://raw.githubusercontent.com/chrisvogt/dog-breeds/main/dog-breeds.json")
    groups = cached("groups", "https://dogapi.dog/api/v2/groups?page%5Bsize%5D=100")
    group_by_id = {r["id"]: group["attributes"]["name"] for group in groups["data"]
                   for r in group["relationships"]["breeds"]["data"]}
    records = []
    for page in range(1, 4):
        records.extend(cached("dogapi-" + str(page),
            "https://dogapi.dog/api/v2/breeds?page%5Bnumber%5D=" + str(page) + "&page%5Bsize%5D=100")["data"])
    aliases = {}
    for record in records:
        a = record["attributes"]
        for name in [a["name"], *(a.get("other_names") or [])]:
            aliases.setdefault(key(name), record)
    fci = {}
    fci_rows = json.loads((DATA / "fci-groups.json").read_text())
    for row in fci_rows:
        name = re.sub(r"\s*\(\d+\)", "", row["name"]).strip()
        alternate = re.findall(r"\(([^)]+)\)", name)
        for candidate in [re.sub(r"\s*\([^)]+\)", "", name), *alternate]:
            fci[key(candidate)] = row
    original = json.loads((DATA / "original-breeds.json").read_text())
    original_by_name = {key(r["name"]): r for r in original}
    manual = {"germanshepherd": "germanshepherddog", "husky": "siberianhusky",
              "englishbulldog": "bulldog", "jackrussellterrier": "russellterrier"}
    credits = commons_credits(extra)
    output = {}
    for item in [*original, *extra, *[{"name": r["attributes"]["name"]} for r in records]]:
        name = item["name"]
        k = key(name)
        canonical = manual.get(k, k)
        record = aliases.get(canonical) or aliases.get(k)
        if record:
            canonical = key(record["attributes"]["name"])
        # Merge known aliases into the original name when present.
        existing = next((ok for ok in original_by_name if manual.get(ok, ok) == canonical), None)
        if existing:
            canonical = existing
            name = original_by_name[existing]["name"]
        if canonical in output:
            continue
        a = record["attributes"] if record else {}
        old = original_by_name.get(canonical, {})
        fci_row = fci.get(k) or fci.get(key(a.get("name"))) or fci.get(canonical)
        group = fci_row["group"] if fci_row else None
        category = FCI_GROUPS.get(group) or (group_by_id.get(record["id"]) if record else None) or "Other breeds"
        origin = old.get("origin") or (a.get("origin") or {}).get("country") or item.get("origin") or "Unknown"
        if not isinstance(origin, str):
            origin = "Unknown"
        life = a.get("life") or {}
        traits = a.get("traits") or {}
        photos = a.get("images") or []
        credit = None
        if photos:
            photo = next((p for p in photos if p.get("attribution", {}).get("author")
                          and p.get("attribution", {}).get("source_url")
                          and re.match(r"^(CC BY(?:-SA)?(?:\s|$)|CC0|Public domain)",
                                       p.get("attribution", {}).get("license") or "", re.I)), None)
            if photo:
                attr = photo["attribution"]
                credit = {"url": photo.get("large") or photo.get("medium") or photo.get("url"),
                          "author": attr.get("author"), "license": attr.get("license"),
                          "license_url": attr.get("license_url"), "source_url": attr.get("source_url")}
                # Wikimedia serves CORS-enabled images for the interactive viewer.
                source = credit.get("source_url") or ""
                if source.startswith("https://commons.wikimedia.org/wiki/File:"):
                    filename = urllib.parse.unquote(source.split("/File:", 1)[1])
                    credit["url"] = ("https://commons.wikimedia.org/wiki/Special:FilePath/"
                                     + urllib.parse.quote(filename, safe="()_.,-") + "?width=960")
        if not credit and item.get("imageURL"):
            filename = urllib.parse.unquote(item["imageURL"].split("/Special:FilePath/")[-1]).replace("_", " ")
            credit = credits.get(key(filename))
        description = old.get("description") or (
            f"{name} is a dog breed associated with {origin}." if origin != "Unknown"
            else f"{name} is a dog breed in the CanisInfo catalog.")
        if not old and group:
            description += f" It belongs to the FCI {category.lower()} group."
        if not old:
            temperament = [t.lower() for t in (traits.get("temperament") or [])[:4]]
            if temperament:
                description += " The catalog describes its temperament as " + ", ".join(temperament) + "."
            coat = a.get("coat") or {}
            if coat.get("length") and coat.get("type"):
                description += f" Its coat is described as {coat['length']} and {coat['type']}."
        row = {
            **({"_id": old["_id"]} if old.get("_id") else {}),
            "name": name, "slug": slug(name), "description": description,
            "article_url": next((s["url"] for s in a.get("sources", [])
                                 if s.get("url", "").startswith("https://en.wikipedia.org/wiki/")),
                                "https://en.wikipedia.org/w/index.php?search="
                                + urllib.parse.quote(name + " dog breed")),
            "origin": origin, "category": category,
            "temperament": old.get("temperament") or ", ".join(t.title() for t in (traits.get("temperament") or [])[:5]) or None,
            "life_span": old.get("life_span") or (f'{life["min"]}-{life["max"]} years' if life.get("min") and life.get("max") else None),
            "image_url": credit.get("url") if credit else None,
            "image_credit": {k: v for k, v in credit.items() if k != "url"} if credit else None,
            "aliases": a.get("other_names") or [],
            "recognized_by": a.get("recognized_by") or (["FCI"] if group else []),
            "fci_number": fci_row["number"] if fci_row else None,
            "height_cm": {"male": a.get("male_height"), "female": a.get("female_height")} if a else None,
            "weight_kg": {"male": a.get("male_weight"), "female": a.get("female_weight")} if a else None,
            "coat": a.get("coat") or None,
            "traits": {k: v for k, v in traits.items() if k != "temperament"} or None,
            "sources": [{"title": "Breed names and origins", "url": "https://github.com/chrisvogt/dog-breeds"}]
                       + ([{"title": "Dog API", "url": "https://dogapi.dog/"}] if record else [])
                       + ([{"title": "FCI nomenclature", "url": "https://www.fci.be/en/nomenclature/"}] if group else []),
        }
        for extension, mime in [("webp", "image/webp"), ("svg", "image/svg+xml")]:
            pin = DATA / "pins" / (row["slug"] + "." + extension)
            if pin.exists():
                row["pin_image_url"] = "data:" + mime + ";base64," + base64.b64encode(pin.read_bytes()).decode()
                break
        output[canonical] = row
    rows = sorted(output.values(), key=lambda r: r["name"].casefold())
    (DATA / "breeds.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(rows)} breeds, {sum(bool(r['image_url']) for r in rows)} with attributed photos")


if __name__ == "__main__":
    main()
