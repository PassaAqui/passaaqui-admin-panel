import { api } from "../services/api";
import { FiShield } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import type { Admin, AuthUser } from "../types";

interface AdminsProps {
  user: AuthUser;
}

export default function Admins({ user }: AdminsProps) {
  const { data: admins = [], isLoading } = useQuery<Admin[]>({
    queryKey: ["admins"],
    queryFn: async () => (await api.get<Admin[]>("/admin")).data,
    enabled: user.adminType === "ROOT",
  });

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Administradores</h4>
      </div>

      {isLoading ? (
        <div className="text-center py-5 text-muted">Carregando...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th><FiShield className="me-1" />Nome</th>
                <th>E-mail</th>
                <th>Tipo</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-4 text-muted">Nenhum administrador encontrado.</td></tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.id}>
                    <td className="fw-semibold">{a.name}</td>
                    <td>{a.email}</td>
                    <td>
                      <span className={`badge ${a.adminType === "ROOT" ? "bg-danger" : "bg-secondary"}`}>
                        {a.adminType}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
