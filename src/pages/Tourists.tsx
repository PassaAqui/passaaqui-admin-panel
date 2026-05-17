import { api } from "../services/api";
import { FiUsers, FiSearch } from "react-icons/fi";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Tourist } from "../types";

export default function Tourists() {
  const [search, setSearch] = useState("");

  const { data: tourists = [], isLoading } = useQuery<Tourist[]>({
    queryKey: ["tourists"],
    queryFn: async () => (await api.get<Tourist[]>("/tourists")).data,
  });

  const filtered = tourists.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.name?.toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q) ||
      t.documentId?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Turistas</h4>
      </div>

      <div className="d-flex mb-4">
        <div className="position-relative" style={{ minWidth: "300px" }}>
          <FiSearch className="position-absolute text-muted" style={{ top: "12px", left: "12px" }} />
          <input
            type="text"
            className="form-control bg-light border-0 ps-5"
            placeholder="Pesquisar..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5 text-muted">Carregando...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th><FiUsers className="me-1" />Nome</th>
                <th>E-mail</th>
                <th>Documento</th>
                <th>XP Atual</th>
                <th>Nível</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-4 text-muted">Nenhum turista encontrado.</td></tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="fw-semibold">{t.name}</td>
                    <td>{t.email}</td>
                    <td>{t.documentId}</td>
                    <td>{t.currentXP ?? "-"}</td>
                    <td>{t.level ?? "-"}</td>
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
