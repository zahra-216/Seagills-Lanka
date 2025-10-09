import React, { useEffect, useState } from "react";
import "./TruckList.css";

export default function TruckList() {
  const [trucks, setTrucks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [editingTruckId, setEditingTruckId] = useState(null);
  const [formData, setFormData] = useState({
    truckNumber: "",
    plateNo: "",
    colour: "",
    branchID: "",
  });

  // Fetch trucks
  const fetchTrucks = async () => {
    try {
      const res = await fetch("http://localhost:5000/trucks");
      const data = await res.json();
      setTrucks(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch branches
  const fetchBranches = async () => {
    try {
      const res = await fetch("http://localhost:5000/branches");
      const data = await res.json();
      setBranches(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrucks();
    fetchBranches();
  }, []);

  // Delete truck
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this truck?")) return;
    await fetch(`http://localhost:5000/trucks/${id}`, { method: "DELETE" });
    fetchTrucks();
  };

  // Edit truck
  const handleEdit = (truck) => {
    setEditingTruckId(truck._id);
    setFormData({
      truckNumber: truck.truckNumber,
      plateNo: truck.plateNo || "",
      colour: truck.colour || "",
      branchID: truck.branchID?._id || "",
    });
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingTruckId(null);
    setFormData({ truckNumber: "", plateNo: "", colour: "", branchID: "" });
  };

  // Submit form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!editingTruckId) return;

    await fetch(`http://localhost:5000/trucks/${editingTruckId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    setEditingTruckId(null);
    setFormData({ truckNumber: "", plateNo: "", colour: "", branchID: "" });
    fetchTrucks();
  };

  // Add truck (opens a temporary form at the top)
  const [showAddForm, setShowAddForm] = useState(false);
  const handleAddTruck = () => setShowAddForm(true);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    await fetch("http://localhost:5000/trucks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    setShowAddForm(false);
    setFormData({ truckNumber: "", plateNo: "", colour: "", branchID: "" });
    fetchTrucks();
  };

  return (
    <div className="truck-list-container">
      <div className="truck-list-header">
        <h2>Truck Management</h2>
        <button className="add-btn" onClick={handleAddTruck}>
          + Add Truck
        </button>
      </div>

      {showAddForm && (
        <form className="truck-form" onSubmit={handleAddSubmit}>
          <input
            type="text"
            placeholder="Truck Number"
            value={formData.truckNumber}
            onChange={(e) =>
              setFormData({ ...formData, truckNumber: e.target.value })
            }
            required
          />
          <input
            type="text"
            placeholder="Plate No"
            value={formData.plateNo}
            onChange={(e) =>
              setFormData({ ...formData, plateNo: e.target.value })
            }
          />
          <input
            type="text"
            placeholder="Colour"
            value={formData.colour}
            onChange={(e) =>
              setFormData({ ...formData, colour: e.target.value })
            }
          />
          <select
            value={formData.branchID}
            onChange={(e) =>
              setFormData({ ...formData, branchID: e.target.value })
            }
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.branchName}
              </option>
            ))}
          </select>
          <div className="form-actions">
            <button type="submit" className="save-btn">
              Create
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setShowAddForm(false);
                setFormData({ truckNumber: "", plateNo: "", colour: "", branchID: "" });
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="truck-cards">
        {trucks.map((truck) =>
          editingTruckId === truck._id ? (
            // Inline edit form replaces the truck card
            <form
              key={truck._id}
              className="truck-form"
              onSubmit={handleFormSubmit}
            >
              <input
                type="text"
                placeholder="Truck Number"
                value={formData.truckNumber}
                onChange={(e) =>
                  setFormData({ ...formData, truckNumber: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Plate No"
                value={formData.plateNo}
                onChange={(e) =>
                  setFormData({ ...formData, plateNo: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Colour"
                value={formData.colour}
                onChange={(e) =>
                  setFormData({ ...formData, colour: e.target.value })
                }
              />
              <select
                value={formData.branchID}
                onChange={(e) =>
                  setFormData({ ...formData, branchID: e.target.value })
                }
                required
              >
                <option value="">Select Branch</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.branchName}
                  </option>
                ))}
              </select>
              <div className="form-actions">
                <button type="submit" className="save-btn">
                  Save
                </button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="truck-card" key={truck._id}>
              <div>
                <p>
                  <b>Truck Number:</b> {truck.truckNumber}
                </p>
                <p>
                  <b>Plate No:</b> {truck.plateNo || "-"}
                </p>
                <p>
                  <b>Colour:</b> {truck.colour || "-"}
                </p>
                <p>
                  <b>Branch:</b> {truck.branchID?.branchName || "-"}
                </p>
                <p>
                  <b>Status:</b> {truck.status}
                </p>
              </div>
              <div className="truck-card-actions">
                <button
                  className="edit-btn"
                  onClick={() => handleEdit(truck)}
                >
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(truck._id)}
                >
                  🗑
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
