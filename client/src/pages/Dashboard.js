import React, { useState, useEffect } from "react";
import {
  FaServer,
  FaPlayCircle,
  FaStopCircle,
  FaChartLine,
  FaExclamationTriangle,
} from "react-icons/fa";
import { systemAPI } from "../services/api";
import { useWebSocket } from "../hooks/useWebSocket";
import { formatBytes } from "../utils/helpers";
import StatCard from "../components/StatCard";
import ContainerList from "../components/ContainerList";
import "./Dashboard.css";

function Dashboard() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { connected, wsService } = useWebSocket();

  useEffect(() => {
    fetchSystemInfo();

    // Subscribe to WebSocket updates
    const unsubscribe = wsService.subscribe("containers", (data) => {
      setContainers(data.data || []);
      if (data.systemInfo) {
        setSystemInfo(data.systemInfo);
      }
    });

    return () => unsubscribe();
  }, [wsService]);

  const fetchSystemInfo = async () => {
    try {
      setLoading(true);
      const response = await systemAPI.getInfo();
      setSystemInfo(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">Loading Dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle
          style={{ fontSize: "3rem", marginBottom: "20px" }}
        />
        <h2>Error Loading Dashboard</h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={fetchSystemInfo}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <div className="connection-status">
          <div
            className={`status-indicator ${
              connected ? "connected" : "disconnected"
            }`}
          ></div>
          <span>{connected ? "Connected" : "Disconnected"}</span>
        </div>
      </div>

      <div className="stats-grid grid grid-4">
        <StatCard
          title="Total Containers"
          value={systemInfo?.containers || 0}
          icon={<FaServer />}
          color="#667eea"
        />
        <StatCard
          title="Running"
          value={systemInfo?.containersRunning || 0}
          icon={<FaPlayCircle />}
          color="#38ef7d"
        />
        <StatCard
          title="Stopped"
          value={systemInfo?.containersStopped || 0}
          icon={<FaStopCircle />}
          color="#f5576c"
        />
        <StatCard
          title="Images"
          value={systemInfo?.images || 0}
          icon={<FaChartLine />}
          color="#f093fb"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <FaServer />
            System Information
          </h2>
        </div>
        <div className="system-info-grid">
          <div className="info-item">
            <span className="info-label">Docker Version:</span>
            <span className="info-value">{systemInfo?.serverVersion}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Operating System:</span>
            <span className="info-value">{systemInfo?.operatingSystem}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Architecture:</span>
            <span className="info-value">{systemInfo?.architecture}</span>
          </div>
          <div className="info-item">
            <span className="info-label">CPUs:</span>
            <span className="info-value">{systemInfo?.cpus}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Memory:</span>
            <span className="info-value">
              {formatBytes(systemInfo?.memTotal || 0)}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Docker Root Dir:</span>
            <span className="info-value">{systemInfo?.dockerRootDir}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Containers</h2>
        </div>
        <ContainerList containers={containers.slice(0, 5)} compact />
      </div>
    </div>
  );
}

export default Dashboard;
