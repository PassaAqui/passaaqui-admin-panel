import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX } from "react-icons/fi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ModalMode, ApiError, Category } from "../types";
import SearchableSelect from "./SearchableSelect";

interface ShopkeeperModalProps {
  show: boolean;
  onClose: () => void;
  mode: ModalMode;
  initialData: unknown;
}

export default function ShopkeeperModal({ show, onClose, mode, initialData }: ShopkeeperModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirm_password: "",
    documentId: "",
    companyName: "",
    description: "",
    categoryId: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<Category[]>("/categories")).data,
  });

  const data = initialData as Record<string, unknown> | null;

  useEffect(() => {
    if (data && mode !== "CREATE") {
      const category = data.category as Record<string, unknown> | null;
      setFormData({
        name: (data.name as string) || "",
        email: (data.email as string) || "",
        password: "",
        confirm_password: "",
        documentId: (data.documentId as string) || "",
        companyName: (data.companyName as string) || "",
        description: (data.description as string) || "",
        categoryId: category?.id?.toString() || "",
      });
    } else {
      setFormData({ name: "", email: "", password: "", confirm_password: "", documentId: "", companyName: "", description: "", categoryId: "" });
    }
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (fd: typeof formData) => {
      const body: Record<string, unknown> = {
        name: fd.name,
        email: fd.email,
        documentId: fd.documentId,
        companyName: fd.companyName,
        description: fd.description,
      };
      if (fd.categoryId) body.categoryId = parseInt(fd.categoryId);

      if (mode === "EDIT") {
        return await api.put(`/shopkeepers/${(initialData as Record<string, unknown>).id}`, body);
      }
      body.password = fd.password;
      body.confirm_password = fd.confirm_password;
      return await api.post("/auth/register/shopkeeper", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shopkeepers"] });
      onClose();
    },
    onError: (err: unknown) => {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.response?.data?.message || "Erro ao processar requisição.");
    },
  });

  if (!show) return null;

  const isViewOnly = mode === "VIEW";
  const title = mode === "CREATE" ? "Novo Lojista" : mode === "EDIT" ? "Editar Lojista" : "Visualizar Lojista";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    mutation.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-custom" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="text-orange-brand fw-bold mb-0">{title}</h5>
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("name", e.target.value)}
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">E-mail</label>
              <input
                type="email"
                className="form-control bg-light border-0"
                value={formData.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("email", e.target.value)}
                required
                disabled={isViewOnly || mode === "EDIT"}
              />
            </div>
            {mode === "CREATE" && (
              <>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Senha</label>
                  <input
                    type="password"
                    className="form-control bg-light border-0"
                    value={formData.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("password", e.target.value)}
                    required
                    disabled={isViewOnly}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Confirmar Senha</label>
                  <input
                    type="password"
                    className="form-control bg-light border-0"
                    value={formData.confirm_password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("confirm_password", e.target.value)}
                    required
                    disabled={isViewOnly}
                  />
                </div>
              </>
            )}
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Documento</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.documentId}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("documentId", e.target.value)}
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Empresa</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.companyName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("companyName", e.target.value)}
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Categoria</label>
              <SearchableSelect
                options={categories.map((c) => ({ id: c.id, label: c.name }))}
                value={formData.categoryId}
                onChange={(v) => handleChange("categoryId", v)}
                placeholder="Selecione..."
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-12">
              <label className="form-label small fw-semibold">Descrição</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("description", e.target.value)}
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
