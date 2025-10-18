import React from "react";
import {  Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AddAgent from "./pages/AddAgent.jsx";
import AgentList from "./pages/AgentList.jsx";
function App() {
  return (
    
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/addagent" element={<AddAgent />} />  
      <Route path="/agents" element={<AgentList />} />
      </Routes>
    
  );
}

export default App;
