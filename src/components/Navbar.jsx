import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiLayout, FiShoppingBag, FiUsers } from "react-icons/fi";
import { api } from "../services/api";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
    } catch (e) {
      console.error("Erro ao deslogar", e);
    }
    onLogout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm py-3 mb-4">
      <div className="container">
        <Link
          className="navbar-brand text-orange-brand fw-bold d-flex align-items-center"
          to="/"
        >
          <div className="bg-orange-brand text-white p-1 rounded me-2 d-flex">
            <FiShoppingBag size={18} />
          </div>
          PassaAqui Admin
        </Link>
        <div className="d-flex align-items-center">
          <div className="me-4 text-end d-none d-md-block">
            <div className="small text-muted mb-0 lh-1">
              Olá, <strong>{user.name}</strong>
            </div>
            <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
              Permissão:{" "}
              {user.adminType === "ROOT" ? "ROOT (Total)" : "USER (Limitado)"}
            </small>
          </div>

          <Link to="/" className="btn btn-light me-2">
            <FiLayout className="me-1" /> Painel
          </Link>

          <Link to="/users" className="btn btn-outline-secondary border-0 me-3">
            <FiUsers className="me-1" /> Gerenciar Usuários
          </Link>

          <button
            onClick={handleLogout}
            className="btn btn-light text-danger btn-sm rounded-circle p-2"
            title="Sair"
          >
            <FiLogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
