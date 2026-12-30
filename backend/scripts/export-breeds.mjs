import "dotenv/config";
import mongoose from "mongoose";
import { writeFile } from "node:fs/promises";
import { Breeds } from "../src/model/breeds.ts";

if (!process.env.DBSTRING) throw new Error("Set DBSTRING in backend/.env before exporting.");

try {
  await mongoose.connect(process.env.DBSTRING, { serverSelectionTimeoutMS: 15000 });
  const breeds = await Breeds.find().sort({ name: 1 }).lean();
  const output = breeds.map(({ __v, ...breed }) => ({
    ...breed,
    _id: typeof breed._id === "string" ? breed._id : { $oid: String(breed._id) },
  }));
  await writeFile(new URL("../../CanisInfo.breeds.json", import.meta.url), JSON.stringify(output, null, 2) + "\n");
  console.log(`Exported ${output.length} breeds to CanisInfo.breeds.json.`);
} finally {
  await mongoose.disconnect();
}
