
import React, { useState } from "react";
import "../../admin.css";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([
    {
      id: 101,
      title: "Broken Streetlight",
      category: "Electricity",
      location: "Mysuru",
      status: "Pending",
      date: "06 Dec 2026",
    },
    {
      id: 102,
      title: "Road Damage",
      category: "Road",
      location: "Metagalli",
      status: "Pending",
      date: "05 Dec 2026",
    },
    {
      id: 103,
      title: "Garbage Collection",
      category: "Sanitation",
      location: "Mysuru",
      status: "In Progress",
      date: "04 Dec 2026",
    },
  ]);

  const updateStatus = (id, newStatus) => {
    setComplaints((previous) =>
      previous.map((complaint) =>
        complaint.id === id
          ? { ...complaint, status: newStatus }
          : complaint
      )
    );
  };

  const pending = complaints.filter(
    (c) => c.status === "Pending"
  ).length;

  const inProgress = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2>CivicFlow</h2>
        <p>Admin Panel</p>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#complaints">Complaints</a>
          <a href="#maintenance">Maintenance</a>
        </nav>
      </aside>

      <main className="admin-main" id="dashboard">
        <h1>Admin Dashboard</h1>
        <p>Manage citizen complaints and maintenance work.</p>

        <div className="admin-stats">
          <div className="stat-card">
            <h3>{complaints.length}</h3>
            <p>Total Complaints</p>
          </div>

          <div className="stat-card">
            <h3>{pending}</h3>
            <p>Pending</p>
          </div>

          <div className="stat-card">
            <h3>{inProgress}</h3>
            <p>In Progress</p>
          </div>

          <div className="stat-card">
            <h3>{resolved}</h3>
            <p>Resolved</p>
          </div>
        </div>

        <section className="complaint-section" id="complaints">
          <h2>Complaint Management</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Issue</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>{complaint.id}</td>
                    <td>{complaint.title}</td>
                    <td>{complaint.category}</td>
                    <td>{complaint.location}</td>
                    <td>{complaint.status}</td>
                    <td>
                      {complaint.status === "Pending" && (
                        <>
                          <button
                            onClick={() =>
                              updateStatus(complaint.id, "In Progress")
                            }
                          >
                            Verify
                          </button>

                          <button
                            onClick={() =>
                              updateStatus(complaint.id, "Rejected")
                            }
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="complaint-section" id="maintenance">
          <h2>Maintenance Overview</h2>
          <p>In-progress complaints: {inProgress}</p>
          <p>Resolved complaints: {resolved}</p>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
