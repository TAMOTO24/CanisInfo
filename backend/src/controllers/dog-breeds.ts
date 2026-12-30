import * as breedService from "../services/breedsService.js";
import type { Request, Response, NextFunction } from "express";

export const getSiteOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await breedService.getSiteOverview());
  } catch (error) {
    next(error);
  }
};

export const getBreeds = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await breedService.getBreeds());
  } catch (error) {
    next(error);
  }
};

export const getBreedById = async (req: Request, res: Response, next: NextFunction) => {
  const { breedId } = req.params;

  if (!breedId) return next(new Error("There is no such breed id!"));

  if (typeof breedId !== "string") return next(new Error("Breed id must be a string!"));
  try {
    const breed = await breedService.getBreedById(breedId);
    if (!breed) return res.status(404).json({ error: "Breed not found" });
    res.json(breed);
  } catch (error) {
    next(error);
  }
};

export const createBreed = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newBreed = await breedService.createBreed(req.body);
    res.status(201).json(newBreed);
  } catch (error) {
    next(error);
  }
};
