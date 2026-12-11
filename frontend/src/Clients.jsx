
import { useEffect, useState } from "react";
import axios from "axios";
import "./Clients.css";

const API_URL = "http://localhost:5000/api/clients";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  address: ""
};

function Clients() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchClients = async () => {
    try {
      const response = await axios.get(API_URL);
      setClients(response.data);
    } catch {
      setMessage("Unable to connect to the server.");
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, form);
        setMessage("Client updated successfully!");
      } else {
        await axios.post(API_URL, form);
        setMessage("New client added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await fetchClients();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to save client.");
    }
  };

  const handleEdit = (client) => {
    setForm({
      name: client.name,
      email: client.email,
      phone: client.phone || "",
      company: client.company || "",
      address: client.address || ""
    });
    setEditingId(client._id);
    setShowForm(true);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this client?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessage("Client deleted successfully!");
      await fetchClients();
    } catch {
      setMessage("Unable to delete client.");
    }
  };

  const closeForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const filteredClients = clients.filter((client) => {
    const value = search.toLowerCase();
    return (
      client.name.toLowerCase().includes(value) ||
      client.email.toLowerCase().includes(value) ||
      (client.company || "").toLowerCase().includes(value)
    );
  });

  const initials = (name) =>
    name.split(" ").map((word) => word[0]).slice(0, 2).join("").toUpperCase();

  const companyCount = new Set(
    clients.map((client) => client.company).filter(Boolean)
  ).size;

  return (
    <div className="studio-page">

      {/* HERO */}
      <section className="studio-hero">
        <div className="hero-decoration hero-circle-one"></div>
        <div className="hero-decoration hero-circle-two"></div>

        <div className="hero-content">
          <span className="hero-tag">✦ YOUR BUSINESS NETWORK</span>
          <h1>Every great project<br />starts with a <span>connection.</span></h1>
          <p>Keep your clients close, your contacts organized and your freelance business moving forward.</p>

          <button
            className="hero-add-button"
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
          >
            + Create New Client
          </button>
        </div>

        <div className="hero-side-note">
          <span>FREELANCEHUB</span>
          <strong>CLIENT<br />STUDIO</strong>
          <small>Relationships that<br />build businesses.</small>
        </div>
      </section>

      {/* NOTIFICATION */}
      {message && (
        <div className="studio-message">
          <span>✦</span> {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="studio-stats">
        <div className="studio-stat stat-purple">
          <span className="stat-symbol">♙</span>
          <div>
            <p>YOUR CLIENTS</p>
            <h2>{clients.length.toString().padStart(2, "0")}</h2>
            <small>Registered contacts</small>
          </div>
        </div>

        <div className="studio-stat stat-orange">
          <span className="stat-symbol">▦</span>
          <div>
            <p>COMPANIES</p>
            <h2>{companyCount.toString().padStart(2, "0")}</h2>
            <small>Unique organizations</small>
          </div>
        </div>

        <div className="studio-stat stat-blue">
          <span className="stat-symbol">✉</span>
          <div>
            <p>CONTACT RECORDS</p>
            <h2>{clients.length.toString().padStart(2, "0")}</h2>
            <small>Available client profiles</small>
          </div>
        </div>
      </section>

      {/* DIRECTORY */}
      <section className="studio-directory">
        <div className="studio-directory-heading">
          <div>
            <span className="section-eyebrow">YOUR NETWORK</span>
            <h2>Client collection<span>.</span></h2>
            <p>All your professional connections, in one space.</p>
          </div>

          <div className="client-total-badge">
            {filteredClients.length} <span>CONTACTS</span>
          </div>
        </div>

        <div className="studio-search-row">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search clients, companies or email addresses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="search-label">SEARCH</span>
        </div>

        {filteredClients.length === 0 ? (
          <div className="studio-empty">
            <div className="empty-art">✳</div>
            <h3>{search ? "No connections found." : "Your next connection starts here."}</h3>
            <p>
              {search
                ? "Try another search term."
                : "Add your first client and start building your professional network."}
            </p>
            {!search && (
              <button onClick={() => setShowForm(true)}>
                + Add Your First Client
              </button>
            )}
          </div>
        ) : (
          <div className="studio-client-list">
            {filteredClients.map((client, index) => (
              <article className="studio-client-row" key={client._id}>
                <div className={`studio-avatar studio-avatar-${index % 5}`}>
                  {initials(client.name)}
                </div>

                <div className="studio-client-info">
                  <h3>{client.name}</h3>
                  <p>{client.company || "Independent Client"}</p>
                </div>

                <div className="studio-contact-info">
                  <span>EMAIL</span>
                  <p>{client.email}</p>
                </div>

                <div className="studio-contact-info">
                  <span>PHONE</span>
                  <p>{client.phone || "Not provided"}</p>
                </div>

                <div className="studio-row-actions">
                  <button onClick={() => handleEdit(client)}>Edit</button>
                  <button className="studio-delete" onClick={() => handleDelete(client._id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="studio-modal-backdrop">
          <div className="studio-modal">
            <div className="studio-modal-heading">
              <div>
                <span className="section-eyebrow">CLIENT INFORMATION</span>
                <h2>{editingId ? "Update connection" : "Create a connection"}</h2>
                <p>Enter the details to save this client to your directory.</p>
              </div>
              <button className="modal-close" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>CLIENT NAME *</label>
              <input name="name" placeholder="Enter client name" value={form.name} onChange={handleChange} required />

              <label>EMAIL ADDRESS *</label>
              <input name="email" type="email" placeholder="client@example.com" value={form.email} onChange={handleChange} required />

              <div className="studio-form-two">
                <div>
                  <label>PHONE NUMBER</label>
                  <input name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} />
                </div>
                <div>
                  <label>COMPANY</label>
                  <input name="company" placeholder="Company name" value={form.company} onChange={handleChange} />
                </div>
              </div>

              <label>ADDRESS</label>
              <input name="address" placeholder="Client address" value={form.address} onChange={handleChange} />

              <div className="studio-modal-actions">
                <button type="button" onClick={closeForm}>Cancel</button>
                <button type="submit">{editingId ? "Save Changes" : "Create Client →"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Clients;
