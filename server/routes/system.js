import express from "express";
import { getSystemInfo } from "../services/dockerService.js";

const router = express.Router();

// Get Docker system information
router.get("/info", async (req, res, next) => {
  try {
    const info = await getSystemInfo();
    res.json(info);
  } catch (error) {
    next(error);
  }
});

export default router;
