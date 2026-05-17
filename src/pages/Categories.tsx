import { useState } from "react";
import { api } from "../services/api";
import { FiPlusCircle, FiTag, FiEye, FiEdit, FiTrash2 } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Category, ModalMode } from "../types";
import CategoryModal from "../components/CategoryModal";

export default function Categories() {
  const [modal, setModal] = useState({ show: false, mode: "CREATE" as ModalMode, data: null as unknown });
  const queryClient = useQueryClient();

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<Category[]>("/categories")).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });

  const handleDelete = (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar esta categoria?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Categorias</h4>
        <button onClick={() => setModal({ show: true, mode: "CREATE", data: null })} className="btn btn-orange-brand d-flex align-items-center">
          <FiPlusCircle className="me-2" /> Nova Categoria
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-5 text-muted">Carregando...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th><FiTag className="me-1" />Nome</th>
                <th>Descrição</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-4 text-muted">Nenhuma categoria encontrada.</td></tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="fw-semibold">{cat.name}</td>
                    <td>{cat.description || "-"}</td>
                    <td className="text-end">
                      <button onClick={() => setModal({ show: true, mode: "VIEW", data: cat })} className="btn btn-sm btn-light text-primary me-2"><FiEye /></button>
                      <button onClick={() => setModal({ show: true, mode: "EDIT", data: cat })} className="btn btn-sm btn-light text-secondary me-2"><FiEdit /></button>
                      <button onClick={() => handleDelete(cat.id)} className="btn btn-sm btn-light text-danger"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <CategoryModal
        show={modal.show}
        mode={modal.mode}
        initialData={modal.data}
        onClose={() => setModal({ show: false, mode: "CREATE", data: null })}
      />
    </div>
  );
}
