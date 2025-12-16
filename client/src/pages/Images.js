import React, { useState, useEffect } from "react";
import { FaImages, FaSync, FaTrash } from "react-icons/fa";
import { imageAPI } from "../services/api";
import { formatBytes, formatDate } from "../utils/helpers";
import "./Images.css";

function Images() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await imageAPI.getAll();
      setImages(response.data);
    } catch (error) {
      console.error("Error fetching images:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (imageId) => {
    if (!window.confirm("Are you sure you want to remove this image?")) {
      return;
    }

    try {
      await imageAPI.remove(imageId, true);
      fetchImages();
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">Loading Images...</div>
      </div>
    );
  }

  return (
    <div className="images-page fade-in">
      <div className="page-header">
        <h1>
          <FaImages /> Docker Images
        </h1>
        <button className="btn btn-primary" onClick={fetchImages}>
          <FaSync /> Refresh
        </button>
      </div>

      <div className="card">
        {images.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🖼️</div>
            <h3>No Images Found</h3>
            <p>Pull an image to see it here</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Repository</th>
                  <th>Tag</th>
                  <th>Image ID</th>
                  <th>Size</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {images.map((image) => {
                  const repoTag = image.repoTags[0] || "<none>:<none>";
                  const [repository, tag] = repoTag.split(":");

                  return (
                    <tr key={image.id}>
                      <td>
                        <strong>{repository}</strong>
                      </td>
                      <td>
                        <span className="tag-badge">{tag}</span>
                      </td>
                      <td>
                        <code>{image.id.split(":")[1]?.substring(0, 12)}</code>
                      </td>
                      <td>{formatBytes(image.size)}</td>
                      <td>
                        <small>{formatDate(image.created)}</small>
                      </td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemove(image.id)}
                        >
                          <FaTrash /> Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Images;
