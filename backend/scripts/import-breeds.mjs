import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Breeds } from "../src/model/breeds.ts";

const merge = process.argv.includes("--merge");
const dryRun = process.argv.includes("--dry-run");
const insertOnly = process.argv.includes("--insert-only");
const refreshDescriptions = process.argv.includes("--refresh-descriptions");
const fileIndex = process.argv.indexOf("--file");
if (fileIndex !== -1 && (!process.argv[fileIndex + 1] || process.argv[fileIndex + 1].startsWith("--"))) {
  throw new Error("Provide a JSON path after --file.");
}
const file = fileIndex === -1 ? new URL("../data/breeds.json", import.meta.url) : resolve(process.argv[fileIndex + 1]);
const catalog = mongoose.mongo.BSON.EJSON.parse(await readFile(file, "utf8"));
if (!Array.isArray(catalog)) throw new Error("The import file must contain a JSON array of breeds.");
const idKey = (id) => id == null ? null : `${typeof id === "string" ? "string" : "object"}:${String(id)}`;
const normalize = (value) => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]/g, "");

if (!process.env.DBSTRING) throw new Error("Set DBSTRING in backend/.env before importing.");

try {
  await mongoose.connect(process.env.DBSTRING, { serverSelectionTimeoutMS: 15000 });
  const existing = await Breeds.find().lean();
  const byId = new Map(existing.map((breed) => [idKey(breed._id), breed]));
  const byName = new Map(existing.flatMap((breed) =>
    [breed.name, breed.slug].filter(Boolean).map((name) => [normalize(name), breed])));
  const byAlias = new Map();
  for (const breed of existing) {
    for (const alias of breed.aliases || []) {
      const key = normalize(alias);
      if (!key) continue;
      if (byAlias.has(key) && byAlias.get(key)?._id?.toString() !== breed._id.toString()) byAlias.set(key, null);
      else if (!byAlias.has(key)) byAlias.set(key, breed);
    }
  }
  const claimed = new Set();
  const seenIds = new Set();
  const seenNames = new Set();
  const operations = [];
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  for (const row of catalog) {
    if (!row || typeof row.name !== "string" || !normalize(row.name)) {
      throw new Error("Every breed must have a nonempty name.");
    }
    const rowId = idKey(row._id);
    const rowName = normalize(row.name);
    if ((rowId && seenIds.has(rowId)) || seenNames.has(rowName)) { skipped++; continue; }
    if (rowId) seenIds.add(rowId);
    seenNames.add(rowName);
    const match = (rowId && byId.get(rowId)) || byName.get(rowName) ||
      (row.slug && byName.get(normalize(row.slug))) ||
      (!rowId && (row.aliases || []).map((name) => byAlias.get(normalize(name))).find(Boolean));
    if (match && claimed.has(idKey(match._id))) { skipped++; continue; }
    const { _id, ...fields } = row;
    if (match) {
      claimed.add(idKey(match._id));
      if (insertOnly) { updated++; continue; }
      const changes = merge
        ? Object.fromEntries(Object.entries(fields).filter(([, value]) => value != null))
        : Object.fromEntries(Object.entries(fields).filter(([field, value]) =>
          value != null && (match[field] == null || match[field] === "" ||
            (Array.isArray(match[field]) && !match[field].length))));
      if (fields.image_url && fields.image_credit && !match.image_credit) {
        changes.image_url = fields.image_url;
        changes.image_credit = fields.image_credit;
      }
      if (match.image_url?.startsWith("https://images.dogapi.dog/") && fields.image_url && fields.image_credit) {
        changes.image_url = fields.image_url;
        changes.image_credit = fields.image_credit;
      }
      if (fileIndex === -1 && _id && fields.fci_number && fields.category) changes.category = fields.category;
      if (fileIndex === -1 && fields.slug && match.slug !== fields.slug) changes.slug = fields.slug;
      if (refreshDescriptions && !_id && match.description?.startsWith(`${fields.name} is a dog breed `)) {
        changes.description = fields.description;
      }
      if (Object.keys(changes).length) {
        operations.push({ updateOne: { filter: { _id: match._id }, update: { $set: changes } } });
      }
      updated++;
    } else {
      // An ID-based upsert remains safe if another import inserts this row
      // after the initial read.
      operations.push(_id
        ? { updateOne: { filter: { _id }, update: { $setOnInsert: fields }, upsert: true } }
        : { insertOne: { document: fields } });
      inserted++;
    }
  }
  if (dryRun) {
    console.log(`Dry run. New: ${inserted}; matched: ${updated}; skipped duplicates: ${skipped}; writes planned: ${operations.length}.`);
    process.exitCode = 0;
  } else {
    // The original export uses string IDs. The native collection preserves their BSON type.
    const result = operations.length ? await Breeds.collection.bulkWrite(operations, { ordered: false }) : null;
    console.log(`Catalog import finished. Inserted: ${(result?.insertedCount || 0) + (result?.upsertedCount || 0)}; modified: ${result?.modifiedCount || 0}; matched: ${updated}; skipped duplicates: ${skipped}.`);
  }
} finally {
  await mongoose.disconnect();
}
