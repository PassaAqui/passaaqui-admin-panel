import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { api } from "../services/api";
import type { AuthUser } from "../types";

interface NavbarProps {
  user: AuthUser;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
    } catch {
      // ignore
    }
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm py-3 px-4">
      <div className="d-flex align-items-center w-100 justify-content-end">
        <div className="me-4 text-end">
          <div className="small text-muted mb-0 lh-1">
            Olá, <strong>{user.name}</strong>
          </div>
          <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
            Permissão:{" "}
            {user.adminType === "ROOT" ? "ROOT (Total)" : "USER (Limitado)"}
          </small>
        </div>
        <button
          onClick={handleLogout}
          className="btn btn-light text-danger btn-sm rounded-circle p-2"
          title="Sair"
        >
          <FiLogOut size={18} />
        </button>
      </div>
    </nav>
  );
}
