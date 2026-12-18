
import React, { useEffect, useState } from "react";
import {
  getResources,
  addResource,
  updateResource,
  deleteResource
} from "../services/api";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const [resources, setResources] = useState([]);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    category: "Women's Rights",
    description: "",
    contactNumber: "",
    websiteLink: ""
  });

  const loadResources = async () => {
    try {
      const data = await getResources();
      setResources(data);
    } catch (error) {
      setMessage("Unable to load resources.");
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/admin-login");
      return;
    }

    loadResources();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingId) {
        await updateResource(editingId, form, token);
        setMessage("Resource updated successfully");
      } else {
        await addResource(form, token);
        setMessage("Resource added successfully");
      }

      setForm({
        title: "",
        category: "Women's Rights",
        description: "",
        contactNumber: "",
        websiteLink: ""
      });

      setEditingId(null);
      loadResources();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleEdit = (resource) => {
    setEditingId(resource._id);

    setForm({
      title: resource.title,
      category: resource.category,
      description: resource.description,
      contactNumber: resource.contactNumber || "",
      websiteLink: resource.websiteLink || ""
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete?")) {
      return;
    }

    try {
      await deleteResource(id, token);
      setMessage("Resource deleted successfully");
      loadResources();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    navigate("/admin-login");
  };

  return (
    <div className="page-container">
      <h1>Admin Dashboard</h1>

      <p>Welcome, {localStorage.getItem("adminName")}</p>

      <button onClick={handleLogout}>Logout</button>

      <h2>{editingId ? "Update Resource" : "Add Resource"}</h2>

      <form className="resource-form" onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Resource Title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Women's Rights</option>
          <option>Government Schemes</option>
          <option>Helplines</option>
          <option>Support Organizations</option>
        </select>

        <textarea
          name="description"
          placeholder="Description (minimum 20 characters)"
          value={form.description}
          onChange={handleChange}
          minLength="20"
          required
        />

        <input
          name="contactNumber"
          placeholder="Contact Number"
          value={form.contactNumber}
          onChange={handleChange}
        />

        <input
          name="websiteLink"
          placeholder="Website Link"
          value={form.websiteLink}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update Resource" : "Add Resource"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({
                title: "",
                category: "Women's Rights",
                description: "",
                contactNumber: "",
                websiteLink: ""
              });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {message && <p>{message}</p>}

      <h2>Manage Resources</h2>

      {resources.map((resource) => (
        <div className="resource-card" key={resource._id}>
          <h3>{resource.title}</h3>
          <p>{resource.category}</p>
          <p>{resource.description}</p>

          <button onClick={() => handleEdit(resource)}>
            Edit
          </button>

          <button onClick={() => handleDelete(resource._id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminDashboard;
