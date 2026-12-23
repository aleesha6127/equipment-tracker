import { useState, useEffect } from "react";
import { io } from "socket.io-client";

import {
  Boxes,
  CircleCheck,
  Wrench,
  Power,
  Plus,
  Pencil,
  Trash2,
  Search,
  Waves,
  LogOut
} from "lucide-react";

import EquipmentForm from "./components/EquipmentForm";

import {
  getEquipment,
  addEquipment,
  updateEquipment,
  deleteEquipment
} from "./services/equipmentService";

import "./App.css";

function Dashboard({ token, onLogout }) {
  const [equipment, setEquipment] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [refresh, setRefresh] = useState(0);

  // Get equipment from database through the API
  useEffect(() => {
    let active = true;

    async function fetchEquipment() {
      try {
        const response = await getEquipment();

        if (active) {
          setEquipment(response.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError("Unable to load equipment");
        }
        console.log(err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchEquipment();

    return () => {
      active = false;
    };
  }, [refresh]);

  // Socket connection
  useEffect(() => {
    const socket = io("http://localhost:5000", {
      transports: ["websocket"],
      auth: { token }
    });

    socket.on("connect", () => {
      setIsLive(true);
      setRefresh(value => value + 1);
    });

    socket.on("equipmentChanged", () => {
      setRefresh(value => value + 1);
    });

    socket.on("disconnect", (reason) => {
      setIsLive(false);

      if (reason === "io server disconnect") {
        onLogout();
      }
    });

    socket.on("connect_error", (err) => {
      setIsLive(false);

      if (err.message === "Unauthorized") {
        onLogout();
      }
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [token, onLogout]);

  function handleAdd() {
    setSelectedEquipment(null);
    setShowForm(true);
  }

  function handleEdit(item) {
    setSelectedEquipment(item);
    setShowForm(true);
  }

  async function handleSave(data) {
    if (selectedEquipment) {
      await updateEquipment(selectedEquipment._id, data);
    } else {
      await addEquipment(data);
    }

    setShowForm(false);
    setSelectedEquipment(null);
    setRefresh(value => value + 1);
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Do you want to delete this equipment?"
    );

    if (confirmDelete) {
      try {
        await deleteEquipment(id);
        setRefresh(value => value + 1);
      } catch (err) {
        alert("Unable to delete equipment");
        console.log(err);
      }
    }
  }

  // Equipment statistics
  const total = equipment.length;

  const operational = equipment.filter(
    item => item.status === "Operational"
  ).length;

  const maintenance = equipment.filter(
    item => item.status === "Maintenance"
  ).length;

  const offline = equipment.filter(
    item => item.status === "Offline"
  ).length;

  // Search and filter
  const filteredEquipment = equipment.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.type.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app">

      <header className="header">
        <div className="brand">
          <Waves size={32} />

          <div>
            <h2>Equipment Tracker</h2>
            <p>Marine Equipment Management</p>
          </div>
        </div>

        <div className="header-actions">
          <div
            className={`live-indicator ${
              isLive ? "live" : "disconnected"
            }`}
            role="status"
          >
            <span className="connection-dot"></span>
            {isLive ? "Live Connected" : "Disconnected"}
          </div>

          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard">

        <div className="dashboard-header">
          <div>
            <h1>Equipment Dashboard</h1>
            <p>Monitor and manage your equipment.</p>
          </div>

          <button className="add-btn" onClick={handleAdd}>
            <Plus size={20} />
            Add Equipment
          </button>
        </div>

        <div className="stats-grid">

          <div className="stat-card">
            <Boxes className="total-icon" size={30} />

            <div>
              <p>Total Equipment</p>
              <h2>{total}</h2>
            </div>
          </div>

          <div className="stat-card">
            <CircleCheck className="operational-icon" size={30} />

            <div>
              <p>Operational</p>
              <h2>{operational}</h2>
            </div>
          </div>

          <div className="stat-card">
            <Wrench className="maintenance-icon" size={30} />

            <div>
              <p>Maintenance</p>
              <h2>{maintenance}</h2>
            </div>
          </div>

          <div className="stat-card">
            <Power className="offline-icon" size={30} />

            <div>
              <p>Offline</p>
              <h2>{offline}</h2>
            </div>
          </div>

        </div>

        <section className="equipment-section">

          <h2>Equipment Inventory</h2>

          <div className="toolbar">

            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search equipment..."
                aria-label="Search equipment"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Operational">Operational</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Offline">Offline</option>
            </select>

          </div>

          {loading && <p>Loading equipment...</p>}

          {error && <p className="error">{error}</p>}

          <div className="table-container">

            <table>
              <thead>
                <tr>
                  <th>Equipment Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEquipment.map(item => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.type}</td>

                    <td>
                      <span
                        className={`status ${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="actions">

                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(item._id)}
                          title="Delete"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && !error && filteredEquipment.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty">
                      No equipment found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        </section>
      </main>

      {showForm && (
        <EquipmentForm
          equipment={selectedEquipment}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

    </div>
  );
}

export default Dashboard;