import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaDocker, FaTachometerAlt, FaBoxes, FaImages } from "react-icons/fa";
import "./Navbar.css";

function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <FaDocker className="navbar-icon" />
          <span>Container Dashboard</span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/dashboard"
            className={`navbar-link ${isActive("/dashboard") ? "active" : ""}`}
          >
            <FaTachometerAlt />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/containers"
            className={`navbar-link ${isActive("/containers") ? "active" : ""}`}
          >
            <FaBoxes />
            <span>Containers</span>
          </Link>
          <Link
            to="/images"
            className={`navbar-link ${isActive("/images") ? "active" : ""}`}
          >
            <FaImages />
            <span>Images</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
