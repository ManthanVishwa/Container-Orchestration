import React, { useState, useEffect } from "react";
import { FaBoxes, FaSync } from "react-icons/fa";
import { containerAPI } from "../services/api";
import { useWebSocket } from "../hooks/useWebSocket";
import ContainerList from "../components/ContainerList";
import "./Containers.css";

function Containers() {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, running, stopped
  const { wsService } = useWebSocket();

  useEffect(() => {
    fetchContainers();

    const unsubscribe = wsService.subscribe("containers", (data) => {
      setContainers(data.data || []);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [wsService]);

  const fetchContainers = async () => {
    try {
      setLoading(true);
      const response = await containerAPI.getAll(true);
      setContainers(response.data);
    } catch (error) {
      console.error("Error fetching containers:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContainers = containers.filter((container) => {
    if (filter === "running") return container.state === "running";
    if (filter === "stopped") return container.state !== "running";
    return true;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">Loading Containers...</div>
      </div>
    );
  }

  return (
    <div className="containers-page fade-in">
      <div className="page-header">
        <h1>
          <FaBoxes /> Containers
        </h1>
        <button className="btn btn-primary" onClick={fetchContainers}>
          <FaSync /> Refresh
        </button>
      </div>

      <div className="filters-bar">
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All ({containers.length})
        </button>
        <button
          className={`filter-btn ${filter === "running" ? "active" : ""}`}
          onClick={() => setFilter("running")}
        >
          Running ({containers.filter((c) => c.state === "running").length})
        </button>
        <button
          className={`filter-btn ${filter === "stopped" ? "active" : ""}`}
          onClick={() => setFilter("stopped")}
        >
          Stopped ({containers.filter((c) => c.state !== "running").length})
        </button>
      </div>

      <div className="card">
        <ContainerList
          containers={filteredContainers}
          onActionComplete={fetchContainers}
        />
      </div>
    </div>
  );
}

export default Containers;
