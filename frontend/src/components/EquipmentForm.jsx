import { useState } from "react";

const statuses = ["Operational", "Maintenance", "Offline"];

function EquipmentForm({ equipment, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: equipment?.name || "",
    type: equipment?.type || "",
    status: equipment?.status || "Operational"
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const data = {
      ...formData,
      name: formData.name.trim(),
      type: formData.type.trim()
    };

    if (!data.name || !data.type) {
      setError("Please fill in all fields");
      return;
    }

    setSaving(true);

    try {
      await onSave(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save equipment"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>
          {equipment ? "Edit Equipment" : "Add Equipment"}
        </h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Equipment Name</label>

          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter equipment name"
            required
          />

          <label htmlFor="type">Equipment Type</label>

          <input
            id="type"
            name="type"
            type="text"
            value={formData.type}
            onChange={handleChange}
            placeholder="Enter equipment type"
            required
          />

          <label htmlFor="status">Status</label>

          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {error && (
            <p className="error" role="alert">{error}</p>
          )}

          <div className="form-buttons">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : equipment
                  ? "Update Equipment"
                  : "Add Equipment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EquipmentForm;