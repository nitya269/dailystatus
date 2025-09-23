import "./App.css";
import React from "react";

function App() {
  // API base URL (adjust if backend runs elsewhere)
  const API_BASE = "http://localhost:5000";

  // Live Date & Time
  const [currentTime, setCurrentTime] = React.useState(new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateString = currentTime.toLocaleDateString();
  const timeString = currentTime.toLocaleTimeString();

  // Dropdown states
  const [project, setProject] = React.useState("");
  const [module, setModule] = React.useState("");
  const [submodule, setSubmodule] = React.useState("");

  const projects = ["APCMMS", "Project 2", "Project 3"];
  const modules = ["Module 1", "Module 2", "Module 3"];
  const submodules = ["Submodule A", "Submodule B", "Submodule C"];

  // Task states
  const [task, setTask] = React.useState("");
  const [tasks, setTasks] = React.useState([]);

  // Load tasks from backend
  React.useEffect(() => {
    const loadTasks = async () => {
      try {
        const res = await fetch(`${API_BASE}/tasks`);
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error("Failed to load tasks:", err);
      }
    };
    loadTasks();
  }, []);

  // Submit new task
  const handleSubmit = async () => {
    if (!task) return;

    const newTask = {
      date: dateString,
      time: timeString,
      project: project || "--",
      module: module || "--",
      submodule: submodule || "--",
      details: task,
      status: "Pending",
    };

    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });
      if (!res.ok) throw new Error("Failed to save");
      const savedTask = await res.json();
      setTasks((prev) => [...prev, savedTask]);
      setTask("");
    } catch (err) {
      console.error(err);
      alert("Error saving task: " + err.message);
    }
  };

  // Toggle task status
  const toggleStatus = async (taskItem) => {
    const newStatus = taskItem.status === "Pending" ? "Done" : "Pending";
    try {
      const res = await fetch(`${API_BASE}/tasks/${taskItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header-right">
        <div className="user-circle">C</div>
      </div>

      {/* Profile + Calendar */}
      <div className="main-row">
        {/* Left column: Profile + Date/Time */}
        <div className="left-col">
          <div className="card profile-row">
            <img src="/tim.jpeg" alt="Profile" className="profile-photo" />

            <div className="profile-info">
              <p><strong>Name:</strong> XYZ</p>
              <p><strong>Designation:</strong> Developer</p>
              <p><strong>Date Of Joining:</strong> 01-08-2025</p>
              <p><strong>Project:</strong> APCMMS</p>
            </div>
          </div>

          <div className="date-time-row">
            <div className="date-box card">
              <p><strong>Date:</strong> {dateString}</p>
            </div>
            <div className="time-box card">
              <p><strong>Time:</strong> {timeString}</p>
            </div>
          </div>
        </div>

        {/* Right column: Small Calendar */}
        <div className="right-col">
          <div className="card calendar-box small-calendar">
            <p className="calendar-title">Calendar</p>
            <div className="calendar-grid">
              {[...Array(30).keys()].map((d) => (
                <div
                  key={d}
                  className={`calendar-day ${
                    d + 1 === currentTime.getDate() ? "today" : ""
                  }`}
                >
                  {d + 1}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dropdowns */}
      <div className="dropdowns">
        <select value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">--Select Project--</option>
          {projects.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select value={module} onChange={(e) => setModule(e.target.value)}>
          <option value="">--Select Module--</option>
          {modules.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select value={submodule} onChange={(e) => setSubmodule(e.target.value)}>
          <option value="">--Select Submodule--</option>
          {submodules.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Task Input */}
      <div className="task-box">
        <input
          type="text"
          placeholder="Enter Task Details"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <button onClick={handleSubmit}>Submit</button>
      </div>

      {/* Task Table */}
      <div className="table-box">
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>Time</th>
              <th>Project</th>
              <th>Module</th>
              <th>Submodule</th>
              <th>Activity Details</th>
              <th>Status / Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan="8">No tasks submitted yet</td>
              </tr>
            ) : (
              tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.date}</td>
                  <td>{t.time}</td>
                  <td>{t.project}</td>
                  <td>{t.module}</td>
                  <td>{t.submodule}</td>
                  <td>{t.details}</td>
                  <td>
                    {t.status}
                    <div style={{ marginTop: "6px" }}>
                      <button onClick={() => toggleStatus(t)}>Toggle</button>
                      <button
                        onClick={() => deleteTask(t.id)}
                        style={{ marginLeft: "6px" }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
