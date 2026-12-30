import mongoose from "mongoose";

const breedSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, index: true },
  description: { type: String, required: true },
  origin: String,
  category: String,
  temperament: String,
  life_span: String,
  image_url: String,
  pin_image_url: String,
  article_url: String,
  image_credit: mongoose.Schema.Types.Mixed,
  aliases: [String],
  recognized_by: [String],
  fci_number: Number,
  height_cm: mongoose.Schema.Types.Mixed,
  weight_kg: mongoose.Schema.Types.Mixed,
  coat: mongoose.Schema.Types.Mixed,
  traits: mongoose.Schema.Types.Mixed,
  sources: [mongoose.Schema.Types.Mixed],
});

export const Breeds = mongoose.model("breeds", breedSchema);
