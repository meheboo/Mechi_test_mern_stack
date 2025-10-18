
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; 

function AgentManagement() {
  const navigate = useNavigate(); 
  const token = localStorage.getItem("token");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [csvFile, setCsvFile] = useState(null);
  const [csvMessage, setCsvMessage] = useState("");
  const [invalidRows, setInvalidRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [agents, setAgents] = useState([]);

  const fetchAgents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/agents", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAgents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleAddAgent = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/agents",
        { name, email, mobile, password },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message || "Agent added successfully!");
      setName("");
      setEmail("");
      setMobile("");
      setPassword("");
      fetchAgents();
      setTimeout(() => setMessage(""), 5000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error adding agent");
    }
  };

  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) {
      setCsvMessage("Please select a CSV/XLS/XLSX file");
      return;
    }

    const allowedTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (!allowedTypes.includes(csvFile.type)) {
      setCsvMessage("Invalid file type (only CSV, XLSX, XLS allowed)");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("file", csvFile);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/lists/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setCsvMessage(res.data.message || "CSV uploaded successfully!");
      setInvalidRows(res.data.invalidRows || []);
      setCsvFile(null);
      fetchAgents();
    } catch (err) {
      setCsvMessage(err.response?.data?.message || "Error uploading CSV");
      setInvalidRows(err.response?.data?.invalidRows || []);
    } finally {
      setLoading(false);
      setTimeout(() => setCsvMessage(""), 8000);
      setTimeout(() => setInvalidRows([]), 8000);
    }
  };


  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/register"); 
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gray-100 p-6">
      
      {/* ✅ Header with Logout button */}
      <div className="w-full flex justify-between items-center mb-6 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-700">Agent Management</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* Add Agent */}
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md mb-6">
        <h2 className="text-2xl font-bold mb-6 text-center">Add Agent</h2>
        <form onSubmit={handleAddAgent} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="text"
            placeholder="Mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded">
            Add Agent
          </button>
        </form>
        {message && <p className="mt-4 text-red-500 text-center">{message}</p>}
      </div>

      {/* CSV Upload */}
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md mb-6">
        <h2 className="text-2xl font-bold mb-6 text-center">Upload CSV</h2>
        <form onSubmit={handleCsvUpload} className="space-y-4">
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => setCsvFile(e.target.files[0])}
            className="w-full p-2 border rounded"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded"
            disabled={loading}
          >
            {loading ? "Uploading..." : "Upload CSV"}
          </button>
        </form>
        {csvMessage && <p className="mt-4 text-red-500 text-center">{csvMessage}</p>}
        {invalidRows.length > 0 && (
          <p className="mt-2 text-yellow-600 text-center">
            Invalid rows (missing Name or Phone): {invalidRows.join(", ")}
          </p>
        )}
      </div>

      {/* Agent List */}
      <div className="bg-white p-8 rounded shadow-md w-full max-w-4xl mb-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Agent List</h2>
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Mobile</th>
              <th className="border p-2">Assigned Leads</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => (
              <tr key={agent._id}>
                <td className="border p-2">{agent.name}</td>
                <td className="border p-2">{agent.email}</td>
                <td className="border p-2">{agent.mobile}</td>
                <td className="border p-2">
                  {agent.distributedList?.length || 0} leads
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AgentManagement;
