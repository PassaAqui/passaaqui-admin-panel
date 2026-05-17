import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiLogOut,
  FiShoppingBag,
  FiGrid,
  FiMapPin,
  FiTag,
  FiBriefcase,
  FiUsers,
  FiPackage,
  FiNavigation,
  FiShield,
} from "react-icons/fi";
import { api } from "../services/api";
import type { AuthUser } from "../types";

interface SidebarProps {
  user: AuthUser;
  onLogout: () => void;
}

const links = [
  { to: "/", label: "Dashboard", icon: FiGrid },
  { to: "/cities", label: "Cidades", icon: FiMapPin },
  { to: "/categories", label: "Categorias", icon: FiTag },
  { to: "/shopkeepers", label: "Lojistas", icon: FiBriefcase },
  { to: "/tourists", label: "Turistas", icon: FiUsers },
  { to: "/products", label: "Produtos", icon: FiPackage },
  { to: "/pois", label: "POIs", icon: FiNavigation },
];

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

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
    <div className="sidebar shadow-sm">
      <div className="p-4 border-bottom">
        <Link
          className="text-orange-brand fw-bold d-flex align-items-center text-decoration-none fs-5"
          to="/"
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
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`sidebar-link ${location.pathname === link.to ? "active" : ""}`}
            >
              <Icon className="me-3" size={18} /> {link.label}
            </Link>
          );
        })}
        {user.adminType === "ROOT" && (
          <Link
            to="/admins"
            className={`sidebar-link ${location.pathname === "/admins" ? "active" : ""}`}
          >
            <FiShield className="me-3" size={18} /> Administradores
          </Link>
        )}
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
