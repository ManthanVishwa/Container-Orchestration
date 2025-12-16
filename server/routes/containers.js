import express from "express";
import {
  getAllContainers,
  getContainerById,
  startContainer,
  stopContainer,
  restartContainer,
  removeContainer,
  getContainerLogs,
  getContainerStats,
} from "../services/dockerService.js";
import { broadcast } from "../services/wsService.js";

const router = express.Router();

// Get all containers
router.get("/", async (req, res, next) => {
  try {
    const includeAll = req.query.all !== "false";
    const containers = await getAllContainers(includeAll);
    res.json(containers);
  } catch (error) {
    next(error);
  }
});

// Get container by ID
router.get("/:id", async (req, res, next) => {
  try {
    const container = await getContainerById(req.params.id);
    res.json(container);
  } catch (error) {
    next(error);
  }
});

// Start container
router.post("/:id/start", async (req, res, next) => {
  try {
    const result = await startContainer(req.params.id);
    broadcast({
      type: "containerAction",
      action: "start",
      containerId: req.params.id,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Stop container
router.post("/:id/stop", async (req, res, next) => {
  try {
    const result = await stopContainer(req.params.id);
    broadcast({
      type: "containerAction",
      action: "stop",
      containerId: req.params.id,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Restart container
router.post("/:id/restart", async (req, res, next) => {
  try {
    const result = await restartContainer(req.params.id);
    broadcast({
      type: "containerAction",
      action: "restart",
      containerId: req.params.id,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Remove container
router.delete("/:id", async (req, res, next) => {
  try {
    const force = req.query.force === "true";
    const result = await removeContainer(req.params.id, force);
    broadcast({
      type: "containerAction",
      action: "remove",
      containerId: req.params.id,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get container logs
router.get("/:id/logs", async (req, res, next) => {
  try {
    const tail = parseInt(req.query.tail) || 100;
    const logs = await getContainerLogs(req.params.id, tail);
    res.json({ logs });
  } catch (error) {
    next(error);
  }
});

// Get container stats
router.get("/:id/stats", async (req, res, next) => {
  try {
    const stats = await getContainerStats(req.params.id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

export default router;
