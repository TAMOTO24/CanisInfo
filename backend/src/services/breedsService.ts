import { Breeds } from "../model/breeds.js";
import mongoose from "mongoose";

interface Breed {
  name: string;
  description: string;
  origin: string;
  temperament: string;
  life_span: string;
  image_url: string;
  category: string;
}

export const getBreeds = async () => {
  return await Breeds.find();
};

export const getBreedById = async (breedId:string) => {
  const stringId = await Breeds.collection.findOne({ _id: breedId as any });
  if (stringId) return stringId;
  return mongoose.isValidObjectId(breedId) ? await Breeds.findById(breedId).lean() : null;
};

export const getSiteOverview = async () => {
  const [breedCount, categories, origins, featuredBreeds, goldenPin] = await Promise.all([
    Breeds.countDocuments(),
    Breeds.distinct("category", { category: { $nin: [null, ""] } }),
    Breeds.distinct("origin", { origin: { $nin: [null, ""] } }),
    Breeds.find().sort({ name: 1 }).limit(8).lean(),
    Breeds.findOne({ name: "Golden Retriever", pin_image_url: { $nin: [null, ""] } }).lean(),
  ]);
  return { breedCount, categoryCount: categories.length, originCount: origins.length, featuredBreeds,
    featuredPin: goldenPin || featuredBreeds.find((breed) => breed.pin_image_url) || null };
};

export const createBreed = async (obj:Breed) => {
  const newbreed = new Breeds(obj);

  await newbreed.save();

  return newbreed;
};
