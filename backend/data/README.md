# Breed catalog

`breeds.json` is the import catalog. `../../CanisInfo.breeds.json` is an
Extended JSON export of the configured MongoDB collection. Original string
IDs remain strings and MongoDB ObjectIds are exported as `{"$oid": "..."}`.
`original-breeds.json` preserves the initial eight records.

## Data sources

- [Dog API](https://dogapi.dog/) supplies structured measurements, life spans,
  traits and photo attribution where available.
- [dog-breeds](https://github.com/chrisvogt/dog-breeds) supplies additional
  breed names and origins from Wikidata and Wikipedia.
- [FCI nomenclature](https://www.fci.be/en/nomenclature/) and the
  [2023 examination table](https://www.fci.be/medias/EXP-JUG-DIR-SOL-RAM-TAB-G01-G10-20231218-17290.pdf)
  provide group references for matched entries.
- Photographs retain their individual author, source and license in
  `image_credit`. Existing illustrated artwork is stored in `pins/` and
  embedded in the catalog as `pin_image_url`.

The catalog includes breeds and varieties from multiple registries. It is
not an exhaustive or official registry. Some entries have no verified photo,
measurements or temperament data. Missing values are left empty.

## Import and export

From `backend/`, configure `DBSTRING` in `.env`, then run

```sh
npm run import:breeds -- --dry-run
npm run import:breeds
npm run export:breeds
```

To import an exported or edited JSON file, use

```sh
npm run import:breeds -- --file ../CanisInfo.breeds.json --dry-run
npm run import:breeds -- --file ../CanisInfo.breeds.json --insert-only
```

The importer matches existing IDs and names before inserting. It accepts
MongoDB Extended JSON IDs. The `--insert-only` option leaves matched records
unchanged and adds missing ones. Stop any Compass import before running it.

The default import adds new entries and fills missing fields on matches.
It updates existing uncredited image links together with their attribution.
Use `--merge` to replace existing nonempty catalog fields deliberately.
No records are deleted. Export writes to the repository root.

To rebuild the import catalog from the public sources, run
`python3 scripts/build-catalog.py` from `backend/`. This requires internet
access and may take time while Wikimedia applies its request limits.
