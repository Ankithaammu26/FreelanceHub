
import "./App.css";
import Clients from "./Clients";
import Projects from "./Projects";
import Invoices from "./Invoices";
import Payments from "./Payments";

import {
  NavLink,
  Routes,
  Route,
  useLocation,
  useNavigate
} from "react-router-dom";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Clients", path: "/clients" },
    { name: "Projects", path: "/projects" },
    { name: "Invoices", path: "/invoices" },
    { name: "Payments", path: "/payments" }
  ];

  const activePage =
    menuItems.find(item => item.path === location.pathname)?.name ||
    "Page Not Found";

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand-section">
          <div className="brand-logo">
            <span>💼</span>
          </div>

          <div className="brand-text">
            <h2>FreelanceHub</h2>
            <p>YOUR BUSINESS, ORGANIZED.</p>
          </div>
        </div>

        <nav>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="profile">AK</span>
          <div>
            <strong>My Workspace</strong>
            <small>Freelancer account</small>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="eyebrow">
              WORKSPACE / {activePage.toUpperCase()}
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="top-profile">AK</div>
        </header>

        {/* REACT ROUTER */}
        <Routes>

          {/* DASHBOARD */}
          <Route
            path="/"
            element={
              <div className="dashboard-page">

                <section className="dashboard-hero">
                  <div>
                    <span className="hero-tag">
                      YOUR BUSINESS AT A GLANCE
                    </span>

                    <h2>
                      Make every project<br />count.
                    </h2>

                    <p>
                      Your freelance business, organized in one place.
                      Stay on top of clients, projects and payments.
                    </p>

                    <button onClick={() => navigate("/clients")}>
                      Explore your clients →
                    </button>
                  </div>

                  <div className="hero-art">
                    <div className="hero-circle">✦</div>

                    <div className="hero-note">
                      <span>✦</span>
                      <strong>Build. Create. Earn.</strong>
                      <small>Your work, your momentum.</small>
                    </div>
                  </div>
                </section>

                <div className="section-heading">
                  <div>
                    <span className="eyebrow">PERFORMANCE</span>
                    <h2>Business overview</h2>
                  </div>

                  <span className="period-label">
                    All-time snapshot
                  </span>
                </div>

                <section className="stats">

                  <div className="dashboard-stat stat-teal">
                    <span className="stat-icon">↗</span>
                    <p>Total Earnings</p>
                    <h2>₹45,000</h2>
                    <small>Recorded earnings</small>
                  </div>

                  <div className="dashboard-stat stat-blue">
                    <span className="stat-icon">▣</span>
                    <p>Active Projects</p>
                    <h2>08</h2>
                    <small>Projects in progress</small>
                  </div>

                  <div className="dashboard-stat stat-orange">
                    <span className="stat-icon">♙</span>
                    <p>Total Clients</p>
                    <h2>12</h2>
                    <small>Client records</small>
                  </div>

                  <div className="dashboard-stat stat-pink">
                    <span className="stat-icon">◷</span>
                    <p>Pending Invoices</p>
                    <h2>₹8,500</h2>
                    <small>Awaiting payment</small>
                  </div>

                </section>

                <section className="dashboard-lower">

                  <div className="dashboard-panel earnings-panel">

                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">
                          FINANCIAL INSIGHTS
                        </span>
                        <h2>Earnings snapshot</h2>
                      </div>

                      <span className="chart-label">
                        Sample overview
                      </span>
                    </div>

                    <div className="chart-area">

                      <div className="chart-y-labels">
                        <span>₹50k</span>
                        <span>₹35k</span>
                        <span>₹20k</span>
                        <span>₹0</span>
                      </div>

                      <div className="chart-content">

                        <div className="chart-grid">
                          {[1, 2, 3, 4].map((n) => (
                            <span key={n}></span>
                          ))}
                        </div>

                        <div className="chart-bars">
                          {[30, 48, 38, 68, 53, 82].map(
                            (height, index) => (
                              <div className="bar-column" key={index}>
                                <div
                                  className="bar"
                                  style={{ height: `${height}%` }}
                                ></div>

                                <small>
                                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun"][index]}
                                </small>
                              </div>
                            )
                          )}
                        </div>

                      </div>
                    </div>

                    <p className="chart-footnote">
                      Illustrative chart data — connect actual payments
                      to show live earnings.
                    </p>

                  </div>

                  <div className="dashboard-panel actions-panel">

                    <span className="eyebrow">GET THINGS DONE</span>
                    <h2>Quick actions</h2>

                    <button onClick={() => navigate("/clients")}>
                      <span>＋</span>
                      <div>
                        <strong>Add a client</strong>
                        <small>Build your client directory</small>
                      </div>
                      <b>→</b>
                    </button>

                    <button onClick={() => navigate("/projects")}>
                      <span>▧</span>
                      <div>
                        <strong>Manage projects</strong>
                        <small>Organize your ongoing work</small>
                      </div>
                      <b>→</b>
                    </button>

                    <button onClick={() => navigate("/invoices")}>
                      <span>▤</span>
                      <div>
                        <strong>Create an invoice</strong>
                        <small>Keep track of payments</small>
                      </div>
                      <b>→</b>
                    </button>

                  </div>

                </section>

              </div>
            }
          />

          {/* OTHER PAGES */}
          <Route path="/clients" element={<Clients />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/payments" element={<Payments />} />

          {/* INVALID ROUTE */}
          <Route
            path="*"
            element={<h2>Page Not Found</h2>}
          />

        </Routes>

      </main>

    </div>
  );
}

export default App;
