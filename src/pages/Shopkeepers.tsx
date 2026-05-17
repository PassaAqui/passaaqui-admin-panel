import { useState } from "react";
import { api } from "../services/api";
import { FiPlusCircle, FiBriefcase, FiEye, FiEdit, FiTrash2, FiSearch } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Shopkeeper, ModalMode } from "../types";
import ShopkeeperModal from "../components/ShopkeeperModal";

export default function Shopkeepers() {
  const [modal, setModal] = useState({ show: false, mode: "CREATE" as ModalMode, data: null as unknown });
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: shopkeepers = [], isLoading } = useQuery<Shopkeeper[]>({
    queryKey: ["shopkeepers"],
    queryFn: async () => (await api.get<Shopkeeper[]>("/shopkeepers")).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/shopkeepers/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopkeepers"] }),
  });

  const handleDelete = (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar este lojista?")) {
      deleteMutation.mutate(id);
    }
  };

  const filtered = shopkeepers.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.companyName?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.documentId?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Lojistas</h4>
        <button onClick={() => setModal({ show: true, mode: "CREATE", data: null })} className="btn btn-orange-brand d-flex align-items-center">
          <FiPlusCircle className="me-2" /> Novo Lojista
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
                <th><FiBriefcase className="me-1" />Empresa</th>
                <th>E-mail</th>
                <th>Documento</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-4 text-muted">Nenhum lojista encontrado.</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="fw-semibold">{s.companyName}</td>
                    <td>{s.email}</td>
                    <td>{s.documentId}</td>
                    <td className="text-end">
                      <button onClick={() => setModal({ show: true, mode: "VIEW", data: s })} className="btn btn-sm btn-light text-primary me-2"><FiEye /></button>
                      <button onClick={() => setModal({ show: true, mode: "EDIT", data: s })} className="btn btn-sm btn-light text-secondary me-2"><FiEdit /></button>
                      <button onClick={() => handleDelete(s.id)} className="btn btn-sm btn-light text-danger"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <ShopkeeperModal
        show={modal.show}
        mode={modal.mode}
        initialData={modal.data}
        onClose={() => setModal({ show: false, mode: "CREATE", data: null })}
      />
    </div>
  );
}
