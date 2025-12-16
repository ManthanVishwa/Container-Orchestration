/**
 * Format bytes to human readable format
 */
export function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString();
}

/**
 * Get relative time (e.g., "2 hours ago")
 */
export function getRelativeTime(timestamp) {
  const now = Date.now();
  const time = new Date(timestamp * 1000).getTime();
  const diff = now - time;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  return `${seconds} second${seconds !== 1 ? "s" : ""} ago`;
}

/**
 * Get status color
 */
export function getStatusColor(status) {
  const statusLower = status.toLowerCase();
  if (statusLower === "running") return "#28a745";
  if (statusLower === "exited") return "#dc3545";
  if (statusLower === "paused") return "#ffc107";
  if (statusLower === "created") return "#17a2b8";
  return "#6c757d";
}

/**
 * Format container name (remove leading slash)
 */
export function formatContainerName(name) {
  return name.startsWith("/") ? name.substring(1) : name;
}

/**
 * Truncate string
 */
export function truncate(str, length = 12) {
  if (!str) return "";
  return str.length > length ? str.substring(0, length) + "..." : str;
}

/**
 * Parse port mappings
 */
export function formatPorts(ports) {
  if (!ports || ports.length === 0) return "None";

  return (
    ports
      .filter((p) => p.publicPort)
      .map((p) => `${p.publicPort}:${p.privatePort}/${p.type}`)
      .join(", ") || "None"
  );
}
