import express from "express";
import { getAllImages, removeImage } from "../services/dockerService.js";

const router = express.Router();

// Get all images
router.get("/", async (req, res, next) => {
  try {
    const images = await getAllImages();
    res.json(images);
  } catch (error) {
    next(error);
  }
});

// Remove image
router.delete("/:id", async (req, res, next) => {
  try {
    const force = req.query.force === "true";
    const result = await removeImage(req.params.id, force);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
