import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlayCircle,
  FaStopCircle,
  FaRedoAlt,
  FaTrash,
  FaEye,
} from "react-icons/fa";
import { containerAPI } from "../services/api";
import { getRelativeTime, formatPorts, truncate } from "../utils/helpers";
import "./ContainerList.css";

function ContainerList({ containers, compact = false, onActionComplete }) {
  const navigate = useNavigate();

  const handleAction = async (e, action, containerId) => {
    e.stopPropagation();

    if (
      action === "remove" &&
      !window.confirm("Are you sure you want to remove this container?")
    ) {
      return;
    }

    try {
      switch (action) {
        case "start":
          await containerAPI.start(containerId);
          break;
        case "stop":
          await containerAPI.stop(containerId);
          break;
        case "restart":
          await containerAPI.restart(containerId);
          break;
        case "remove":
          await containerAPI.remove(containerId, true);
          break;
        default:
          break;
      }

      if (onActionComplete) {
        onActionComplete();
      }
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const handleViewDetails = (containerId) => {
    navigate(`/containers/${containerId}`);
  };

  if (!containers || containers.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📦</div>
        <h3>No Containers Found</h3>
        <p>Start a container to see it here</p>
      </div>
    );
  }

  return (
    <div className="container-list">
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Image</th>
              {!compact && <th>Status</th>}
              <th>State</th>
              {!compact && <th>Ports</th>}
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {containers.map((container) => (
              <tr
                key={container.id}
                onClick={() => handleViewDetails(container.id)}
                className="clickable-row"
              >
                <td>
                  <strong>{container.name}</strong>
                </td>
                <td>
                  <code>{truncate(container.image, 30)}</code>
                </td>
                {!compact && <td>{container.status}</td>}
                <td>
                  <span
                    className={`status-badge status-${container.state.toLowerCase()}`}
                  >
                    {container.state}
                  </span>
                </td>
                {!compact && (
                  <td>
                    <small>{formatPorts(container.ports)}</small>
                  </td>
                )}
                <td>
                  <small>{getRelativeTime(container.created)}</small>
                </td>
                <td>
                  <div
                    className="action-buttons"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="action-btn view"
                      onClick={() => handleViewDetails(container.id)}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    {container.state === "running" ? (
                      <>
                        <button
                          className="action-btn stop"
                          onClick={(e) => handleAction(e, "stop", container.id)}
                          title="Stop Container"
                        >
                          <FaStopCircle />
                        </button>
                        <button
                          className="action-btn restart"
                          onClick={(e) =>
                            handleAction(e, "restart", container.id)
                          }
                          title="Restart Container"
                        >
                          <FaRedoAlt />
                        </button>
                      </>
                    ) : (
                      <button
                        className="action-btn start"
                        onClick={(e) => handleAction(e, "start", container.id)}
                        title="Start Container"
                      >
                        <FaPlayCircle />
                      </button>
                    )}
                    <button
                      className="action-btn remove"
                      onClick={(e) => handleAction(e, "remove", container.id)}
                      title="Remove Container"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ContainerList;
