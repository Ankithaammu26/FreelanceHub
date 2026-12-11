
import { useEffect, useState } from "react";
import axios from "axios";
import "./Projects.css";

const API = "http://localhost:5000/api";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const emptyForm = {
    name: "",
    description: "",
    client: "",
    budget: "",
    deadline: "",
    status: "Planning"
  };

  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      const [projectRes, clientRes] = await Promise.all([
        axios.get(`${API}/projects`),
        axios.get(`${API}/clients`)
      ]);

      setProjects(projectRes.data);
      setClients(clientRes.data);
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        budget: Number(form.budget)
      };

      if (editingId) {
        await axios.put(`${API}/projects/${editingId}`, payload);
      } else {
        await axios.post(`${API}/projects`, payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await loadData();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to save project.");
    }
  };

  const handleEdit = (project) => {
    setEditingId(project._id);
    setForm({
      name: project.name || "",
      description: project.description || "",
      client: project.client?._id || "",
      budget: project.budget || "",
      deadline: project.deadline
        ? project.deadline.slice(0, 10)
        : "",
      status: project.status || "Planning"
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await axios.delete(`${API}/projects/${id}`);
      await loadData();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete project.");
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalBudget = projects.reduce(
    (total, project) => total + Number(project.budget || 0),
    0
  );

  const completed = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  const active = projects.filter(
    (project) => project.status === "In Progress"
  ).length;

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div>
          <p className="projects-eyebrow">WORKSPACE / PROJECTS</p>
          <h1>Project Studio</h1>
          <p className="projects-subtitle">
            Organize projects, track progress and manage your freelance work.
          </p>
        </div>

        <button
          className="project-add-btn"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          + New Project
        </button>
      </div>

      <div className="project-stats">
        <div className="project-stat">
          <span>Total Projects</span>
          <strong>{projects.length}</strong>
          <small>All your projects</small>
        </div>

        <div className="project-stat">
          <span>In Progress</span>
          <strong>{active}</strong>
          <small>Currently active</small>
        </div>

        <div className="project-stat">
          <span>Completed</span>
          <strong>{completed}</strong>
          <small>Successfully delivered</small>
        </div>

        <div className="project-stat">
          <span>Total Budget</span>
          <strong>₹{totalBudget.toLocaleString("en-IN")}</strong>
          <small>Combined project value</small>
        </div>
      </div>

      <div className="project-toolbar">
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All</option>
          <option>Planning</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </div>

      {loading ? (
        <p className="project-message">Loading projects...</p>
      ) : filteredProjects.length === 0 ? (
        <div className="project-empty">
          <div className="project-empty-icon">✦</div>
          <h2>No projects found</h2>
          <p>
            Add your first project to start tracking your freelance work.
          </p>
          <button
            className="project-add-btn"
            onClick={() => setShowForm(true)}
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <div className="project-card" key={project._id}>
              <div className="project-card-top">
                <span className={`project-status ${project.status?.toLowerCase().replace(" ", "-")}`}>
                  {project.status}
                </span>

                <div className="project-actions">
                  <button onClick={() => handleEdit(project)}>Edit</button>
                  <button onClick={() => handleDelete(project._id)}>Delete</button>
                </div>
              </div>

              <h2>{project.name}</h2>
              <p className="project-description">
                {project.description || "No description provided."}
              </p>

              <div className="project-detail">
                <span>Client</span>
                <strong>{project.client?.name || "Unknown client"}</strong>
              </div>

              <div className="project-detail">
                <span>Budget</span>
                <strong>₹{Number(project.budget).toLocaleString("en-IN")}</strong>
              </div>

              <div className="project-detail">
                <span>Deadline</span>
                <strong>
                  {project.deadline
                    ? new Date(project.deadline).toLocaleDateString("en-IN")
                    : "Not set"}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="project-modal-backdrop">
          <form className="project-modal" onSubmit={handleSubmit}>
            <div className="project-modal-heading">
              <div>
                <p className="projects-eyebrow">PROJECT DETAILS</p>
                <h2>{editingId ? "Edit Project" : "Create Project"}</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                ✕
              </button>
            </div>

            <label>Project Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter project name"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your project"
            />

            <label>Select Client</label>
            <select
              name="client"
              value={form.client}
              onChange={handleChange}
              required
            >
              <option value="">Choose a client</option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>

            <label>Budget (₹)</label>
            <input
              name="budget"
              type="number"
              min="0"
              value={form.budget}
              onChange={handleChange}
              placeholder="Enter budget"
              required
            />

            <label>Deadline</label>
            <input
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={handleChange}
              required
            />

            <label>Project Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option>Planning</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>

            <div className="project-form-actions">
              <button
                type="button"
                className="project-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="project-add-btn">
                {editingId ? "Update Project" : "Save Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Projects;
