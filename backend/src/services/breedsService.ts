import { Breeds } from "../model/breeds.js";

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
  return await Breeds.findById(breedId);
};

export const getSiteOverview = async () => {
  const [breedCount, categories, origins, featuredBreeds] = await Promise.all([
    Breeds.countDocuments(),
    Breeds.distinct("category", { category: { $nin: [null, ""] } }),
    Breeds.distinct("origin", { origin: { $nin: [null, ""] } }),
    Breeds.find().sort({ name: 1 }).limit(8).lean(),
  ]);
  return { breedCount, categoryCount: categories.length, originCount: origins.length, featuredBreeds };
};

export const createBreed = async (obj:Breed) => {
  const newbreed = new Breeds(obj);

  await newbreed.save();

  return newbreed;
};
