import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiLogOut, FiShoppingBag, FiUsers } from "react-icons/fi";
import { api } from "../services/api";

export default function Sidebar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
    } catch (e) {}
    onLogout();
    navigate("/login");
  };

  return (
    <div className="sidebar shadow-sm">
      <div className="p-4 border-bottom">
        <Link
          className="text-orange-brand fw-bold d-flex align-items-center text-decoration-none fs-5"
          to="/users"
        >
          <div className="bg-orange-brand text-white p-2 rounded me-2 d-flex">
            <FiShoppingBag size={20} />
          </div>
          PassaAqui
        </Link>
      </div>

      <div className="p-4 border-bottom bg-light">
        <div className="small text-muted mb-1">Logado como:</div>
        <div className="fw-bold text-dark text-truncate" title={user.name}>
          {user.name}
        </div>
        <div className="small text-secondary mt-1">
          Permissão:{" "}
          <span className="badge bg-secondary">{user.adminType}</span>
        </div>
      </div>

      <div className="flex-grow-1 py-3 overflow-auto">
        <Link
          to="/users"
          className={`sidebar-link ${location.pathname.includes("/users") ? "active" : ""}`}
        >
          <FiUsers className="me-3" size={18} /> Gerenciar Usuários
        </Link>
      </div>

      <div className="p-3 border-top">
        <button
          onClick={handleLogout}
          className="btn btn-light text-danger w-100 d-flex align-items-center justify-content-center py-2"
        >
          <FiLogOut className="me-2" /> Sair
        </button>
      </div>
    </div>
  );
}
