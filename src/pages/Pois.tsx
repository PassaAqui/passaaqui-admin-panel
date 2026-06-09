import { useState } from "react";
import { api } from "../services/api";
import { FiPlusCircle, FiNavigation, FiEye, FiEdit, FiTrash2, FiSearch } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Poi, ModalMode, PaginatedResponse } from "../types";
import PoiModal from "../components/PoiModal";

export default function Pois() {
  const [modal, setModal] = useState({ show: false, mode: "CREATE" as ModalMode, data: null as unknown });
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<Poi[]>({
    queryKey: ["pois"],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Poi>>("/pois");
      return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
    },
  });
  const pois: Poi[] = Array.isArray(data) ? data : [];

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/pois/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pois"] }),
  });

  const handleDelete = (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar este POI?")) {
      deleteMutation.mutate(id);
    }
  };

  const filtered = pois.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.city?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Pontos de Interesse (POIs)</h4>
        <button onClick={() => setModal({ show: true, mode: "CREATE", data: null })} className="btn btn-orange-brand d-flex align-items-center">
          <FiPlusCircle className="me-2" /> Novo POI
        </button>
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
                <th><FiNavigation className="me-1" />Nome</th>
                <th>Recompensa XP</th>
                <th>Cidade</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-4 text-muted">Nenhum POI encontrado.</td></tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.name}</td>
                    <td>{p.xpReward ?? "-"}</td>
                    <td>{p.city?.name || "-"}</td>
                    <td className="text-end">
                      <button onClick={() => setModal({ show: true, mode: "VIEW", data: p })} className="btn btn-sm btn-light text-primary me-2"><FiEye /></button>
                      <button onClick={() => setModal({ show: true, mode: "EDIT", data: p })} className="btn btn-sm btn-light text-secondary me-2"><FiEdit /></button>
                      <button onClick={() => handleDelete(p.id)} className="btn btn-sm btn-light text-danger"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <PoiModal
        show={modal.show}
        mode={modal.mode}
        initialData={modal.data}
        onClose={() => setModal({ show: false, mode: "CREATE", data: null })}
      />
    </div>
  );
}
