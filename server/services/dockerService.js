import Docker from "dockerode";

// Initialize Docker client
const docker = new Docker({
  socketPath: process.env.DOCKER_SOCKET_PATH || "/var/run/docker.sock",
});

/**
 * Get all containers (running and stopped)
 */
async function getAllContainers(includeAll = true) {
  try {
    const containers = await docker.listContainers({ all: includeAll });
    return containers.map(formatContainerInfo);
  } catch (error) {
    throw new Error(`Failed to list containers: ${error.message}`);
  }
}

/**
 * Get container by ID
 */
async function getContainerById(id) {
  try {
    const container = docker.getContainer(id);
    const info = await container.inspect();
    return formatDetailedContainerInfo(info);
  } catch (error) {
    throw new Error(`Failed to get container: ${error.message}`);
  }
}

/**
 * Start a container
 */
async function startContainer(id) {
  try {
    const container = docker.getContainer(id);
    await container.start();
    return { success: true, message: "Container started successfully" };
  } catch (error) {
    if (error.statusCode === 304) {
      return { success: true, message: "Container already started" };
    }
    throw new Error(`Failed to start container: ${error.message}`);
  }
}

/**
 * Stop a container
 */
async function stopContainer(id) {
  try {
    const container = docker.getContainer(id);
    await container.stop();
    return { success: true, message: "Container stopped successfully" };
  } catch (error) {
    if (error.statusCode === 304) {
      return { success: true, message: "Container already stopped" };
    }
    throw new Error(`Failed to stop container: ${error.message}`);
  }
}

/**
 * Restart a container
 */
async function restartContainer(id) {
  try {
    const container = docker.getContainer(id);
    await container.restart();
    return { success: true, message: "Container restarted successfully" };
  } catch (error) {
    throw new Error(`Failed to restart container: ${error.message}`);
  }
}

/**
 * Remove a container
 */
async function removeContainer(id, force = false) {
  try {
    const container = docker.getContainer(id);
    await container.remove({ force });
    return { success: true, message: "Container removed successfully" };
  } catch (error) {
    throw new Error(`Failed to remove container: ${error.message}`);
  }
}

/**
 * Get container logs
 */
async function getContainerLogs(id, tail = 100) {
  try {
    const container = docker.getContainer(id);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail: tail,
      timestamps: true,
    });
    return logs.toString("utf8");
  } catch (error) {
    throw new Error(`Failed to get container logs: ${error.message}`);
  }
}

/**
 * Get container stats
 */
async function getContainerStats(id) {
  try {
    const container = docker.getContainer(id);
    const stats = await container.stats({ stream: false });
    return formatContainerStats(stats);
  } catch (error) {
    throw new Error(`Failed to get container stats: ${error.message}`);
  }
}

/**
 * Get all images
 */
async function getAllImages() {
  try {
    const images = await docker.listImages({ all: true });
    return images.map(formatImageInfo);
  } catch (error) {
    throw new Error(`Failed to list images: ${error.message}`);
  }
}

/**
 * Remove an image
 */
async function removeImage(id, force = false) {
  try {
    const image = docker.getImage(id);
    await image.remove({ force });
    return { success: true, message: "Image removed successfully" };
  } catch (error) {
    throw new Error(`Failed to remove image: ${error.message}`);
  }
}

/**
 * Get Docker system information
 */
async function getSystemInfo() {
  try {
    const info = await docker.info();
    const version = await docker.version();
    return {
      containers: info.Containers,
      containersRunning: info.ContainersRunning,
      containersPaused: info.ContainersPaused,
      containersStopped: info.ContainersStopped,
      images: info.Images,
      serverVersion: version.Version,
      architecture: info.Architecture,
      operatingSystem: info.OperatingSystem,
      memTotal: info.MemTotal,
      cpus: info.NCPU,
      dockerRootDir: info.DockerRootDir,
    };
  } catch (error) {
    throw new Error(`Failed to get system info: ${error.message}`);
  }
}

// Helper functions for formatting data

function formatContainerInfo(container) {
  return {
    id: container.Id,
    name: container.Names[0].replace("/", ""),
    image: container.Image,
    imageId: container.ImageID,
    command: container.Command,
    created: container.Created,
    state: container.State,
    status: container.Status,
    ports: container.Ports.map((p) => ({
      privatePort: p.PrivatePort,
      publicPort: p.PublicPort,
      type: p.Type,
    })),
    labels: container.Labels || {},
  };
}

function formatDetailedContainerInfo(info) {
  return {
    id: info.Id,
    name: info.Name.replace("/", ""),
    image: info.Config.Image,
    created: info.Created,
    state: {
      status: info.State.Status,
      running: info.State.Running,
      paused: info.State.Paused,
      restarting: info.State.Restarting,
      exitCode: info.State.ExitCode,
      startedAt: info.State.StartedAt,
      finishedAt: info.State.FinishedAt,
    },
    config: {
      hostname: info.Config.Hostname,
      env: info.Config.Env,
      cmd: info.Config.Cmd,
      workingDir: info.Config.WorkingDir,
    },
    network: info.NetworkSettings,
    mounts: info.Mounts,
  };
}

function formatContainerStats(stats) {
  const cpuDelta =
    stats.cpu_stats.cpu_usage.total_usage -
    stats.precpu_stats.cpu_usage.total_usage;
  const systemDelta =
    stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
  const cpuPercent =
    (cpuDelta / systemDelta) * stats.cpu_stats.online_cpus * 100;

  const memoryUsage = stats.memory_stats.usage || 0;
  const memoryLimit = stats.memory_stats.limit || 1;
  const memoryPercent = (memoryUsage / memoryLimit) * 100;

  return {
    cpu: {
      usage: cpuPercent.toFixed(2),
      systemUsage: stats.cpu_stats.system_cpu_usage,
    },
    memory: {
      usage: memoryUsage,
      limit: memoryLimit,
      percent: memoryPercent.toFixed(2),
    },
    network: stats.networks || {},
    blockIO: stats.blkio_stats || {},
  };
}

function formatImageInfo(image) {
  return {
    id: image.Id,
    repoTags: image.RepoTags || ["<none>"],
    repoDigests: image.RepoDigests || [],
    size: image.Size,
    created: image.Created,
    containers: image.Containers,
  };
}

export {
  docker,
  getAllContainers,
  getContainerById,
  startContainer,
  stopContainer,
  restartContainer,
  removeContainer,
  getContainerLogs,
  getContainerStats,
  getAllImages,
  removeImage,
  getSystemInfo,
};
