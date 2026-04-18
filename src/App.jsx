import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Sidebar from "./components/Sidebar";

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <BrowserRouter>
      <div className="d-flex bg-light">
        <Sidebar user={user} onLogout={() => setUser(null)} />
        <div className="main-content p-4">
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/users" element={<Users user={user} />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
