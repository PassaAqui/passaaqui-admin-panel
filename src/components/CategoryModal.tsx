import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ModalMode, ApiError } from "../types";

interface CategoryModalProps {
  show: boolean;
  onClose: () => void;
  mode: ModalMode;
  initialData: unknown;
}

export default function CategoryModal({ show, onClose, mode, initialData }: CategoryModalProps) {
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  const data = initialData as Record<string, unknown> | null;

  useEffect(() => {
    if (data && mode !== "CREATE") {
      setFormData({
        name: (data.name as string) || "",
        description: (data.description as string) || "",
      });
    } else {
      setFormData({ name: "", description: "" });
    }
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (fd: typeof formData) => {
      if (mode === "EDIT") {
        return await api.put(`/categories/${(initialData as Record<string, unknown>).id}`, fd);
      }
      return await api.post("/categories", fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onClose();
    },
    onError: (err: unknown) => {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.response?.data?.message || "Erro ao processar requisição.");
    },
  });

  if (!show) return null;

  const isViewOnly = mode === "VIEW";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    mutation.mutate(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-custom" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="text-orange-brand fw-bold mb-0">
            {mode === "CREATE" ? "Nova Categoria" : mode === "EDIT" ? "Editar Categoria" : "Visualizar Categoria"}
          </h5>
          <button className="btn btn-light rounded-circle p-2" onClick={onClose}>
            <FiX />
          </button>
        </div>

        {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Nome</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Descrição</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                disabled={isViewOnly}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end mt-4">
            <button type="button" className="btn btn-light me-2" onClick={onClose}>
              {isViewOnly ? "Fechar" : "Cancelar"}
            </button>
            {!isViewOnly && (
              <button type="submit" className="btn btn-orange-brand px-4" disabled={mutation.isPending}>
                {mutation.isPending ? "Salvando..." : "Salvar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
