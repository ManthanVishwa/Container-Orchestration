import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaPlayCircle,
  FaStopCircle,
  FaRedoAlt,
  FaTrash,
  FaTerminal,
  FaChartBar,
} from "react-icons/fa";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { containerAPI } from "../services/api";
import { formatBytes, formatDate } from "../utils/helpers";
import "./ContainerDetail.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function ContainerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [container, setContainer] = useState(null);
  const [logs, setLogs] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("details");
  const [cpuHistory, setCpuHistory] = useState([]);
  const [memoryHistory, setMemoryHistory] = useState([]);

  useEffect(() => {
    fetchContainerDetails();
    fetchLogs();

    const statsInterval = setInterval(fetchStats, 3000);
    return () => clearInterval(statsInterval);
  }, [id]);

  const fetchContainerDetails = async () => {
    try {
      const response = await containerAPI.getById(id);
      setContainer(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching container details:", error);
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await containerAPI.getLogs(id, 500);
      setLogs(response.data.logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await containerAPI.getStats(id);
      setStats(response.data);

      setCpuHistory((prev) => {
        const newHistory = [...prev, parseFloat(response.data.cpu.usage)];
        return newHistory.slice(-20); // Keep last 20 data points
      });

      setMemoryHistory((prev) => {
        const newHistory = [...prev, parseFloat(response.data.memory.percent)];
        return newHistory.slice(-20);
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleAction = async (action) => {
    try {
      switch (action) {
        case "start":
          await containerAPI.start(id);
          break;
        case "stop":
          await containerAPI.stop(id);
          break;
        case "restart":
          await containerAPI.restart(id);
          break;
        case "remove":
          if (
            window.confirm("Are you sure you want to remove this container?")
          ) {
            await containerAPI.remove(id, true);
            navigate("/containers");
          }
          return;
        default:
          break;
      }
      fetchContainerDetails();
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const cpuChartData = {
    labels: cpuHistory.map((_, i) => ""),
    datasets: [
      {
        label: "CPU Usage %",
        data: cpuHistory,
        borderColor: "#667eea",
        backgroundColor: "rgba(102, 126, 234, 0.1)",
        tension: 0.4,
      },
    ],
  };

  const memoryChartData = {
    labels: memoryHistory.map((_, i) => ""),
    datasets: [
      {
        label: "Memory Usage %",
        data: memoryHistory,
        borderColor: "#f5576c",
        backgroundColor: "rgba(245, 87, 108, 0.1)",
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">Loading Container Details...</div>
      </div>
    );
  }

  if (!container) {
    return (
      <div className="error-container">
        <h2>Container Not Found</h2>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/containers")}
        >
          Back to Containers
        </button>
      </div>
    );
  }

  return (
    <div className="container-detail fade-in">
      <div className="detail-header">
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/containers")}
        >
          <FaArrowLeft /> Back
        </button>
        <h1>{container.name}</h1>
        <div className="action-buttons-header">
          {container.state.running ? (
            <>
              <button
                className="btn btn-danger"
                onClick={() => handleAction("stop")}
              >
                <FaStopCircle /> Stop
              </button>
              <button
                className="btn btn-warning"
                onClick={() => handleAction("restart")}
              >
                <FaRedoAlt /> Restart
              </button>
            </>
          ) : (
            <button
              className="btn btn-success"
              onClick={() => handleAction("start")}
            >
              <FaPlayCircle /> Start
            </button>
          )}
          <button
            className="btn btn-danger"
            onClick={() => handleAction("remove")}
          >
            <FaTrash /> Remove
          </button>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "details" ? "active" : ""}`}
          onClick={() => setActiveTab("details")}
        >
          Details
        </button>
        <button
          className={`tab ${activeTab === "stats" ? "active" : ""}`}
          onClick={() => setActiveTab("stats")}
        >
          <FaChartBar /> Stats
        </button>
        <button
          className={`tab ${activeTab === "logs" ? "active" : ""}`}
          onClick={() => setActiveTab("logs")}
        >
          <FaTerminal /> Logs
        </button>
      </div>

      {activeTab === "details" && (
        <div className="card">
          <h2>Container Information</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">ID:</span>
              <code>{container.id}</code>
            </div>
            <div className="detail-item">
              <span className="detail-label">Image:</span>
              <code>{container.image}</code>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className={`status-badge status-${container.state.status}`}>
                {container.state.status}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Running:</span>
              <span>{container.state.running ? "Yes" : "No"}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Created:</span>
              <span>
                {formatDate(new Date(container.created).getTime() / 1000)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Started At:</span>
              <span>{container.state.startedAt || "N/A"}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Hostname:</span>
              <span>{container.config.hostname}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Working Dir:</span>
              <code>{container.config.workingDir || "/"}</code>
            </div>
          </div>

          {container.config.env && container.config.env.length > 0 && (
            <>
              <h3>Environment Variables</h3>
              <div className="env-list">
                {container.config.env.map((env, index) => (
                  <code key={index} className="env-item">
                    {env}
                  </code>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === "stats" && (
        <div>
          {stats ? (
            <>
              <div className="grid grid-3">
                <div className="card">
                  <h3>CPU Usage</h3>
                  <div className="stat-value-large">{stats.cpu.usage}%</div>
                </div>
                <div className="card">
                  <h3>Memory Usage</h3>
                  <div className="stat-value-large">
                    {stats.memory.percent}%
                  </div>
                  <div className="stat-subtitle">
                    {formatBytes(stats.memory.usage)} /{" "}
                    {formatBytes(stats.memory.limit)}
                  </div>
                </div>
                <div className="card">
                  <h3>Status</h3>
                  <div className="stat-value-large">
                    {container.state.running ? "🟢 Running" : "🔴 Stopped"}
                  </div>
                </div>
              </div>

              <div className="grid grid-2">
                <div className="card">
                  <h3>CPU Usage History</h3>
                  <div className="chart-container">
                    <Line data={cpuChartData} options={chartOptions} />
                  </div>
                </div>
                <div className="card">
                  <h3>Memory Usage History</h3>
                  <div className="chart-container">
                    <Line data={memoryChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="card">
              <p>Loading statistics...</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "logs" && (
        <div className="card">
          <div className="logs-header">
            <h2>Container Logs</h2>
            <button className="btn btn-primary" onClick={fetchLogs}>
              <FaRedoAlt /> Refresh
            </button>
          </div>
          <pre className="logs-container">{logs || "No logs available"}</pre>
        </div>
      )}
    </div>
  );
}

export default ContainerDetail;
