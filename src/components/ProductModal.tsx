import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX } from "react-icons/fi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ModalMode, ApiError, Shopkeeper, Category } from "../types";
import SearchableSelect from "./SearchableSelect";

interface ProductModalProps {
  show: boolean;
  onClose: () => void;
  mode: ModalMode;
  initialData: unknown;
}

export default function ProductModal({ show, onClose, mode, initialData }: ProductModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    xpCost: "",
    shopkeeperId: "",
    categoryId: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  const { data: shopkeepers = [] } = useQuery<Shopkeeper[]>({
    queryKey: ["shopkeepers"],
    queryFn: async () => (await api.get<Shopkeeper[]>("/shopkeepers")).data,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<Category[]>("/categories")).data,
  });

  const data = initialData as Record<string, unknown> | null;

  useEffect(() => {
    if (data && mode !== "CREATE") {
      const shopkeeper = data.shopkeeper as Record<string, unknown> | null;
      const category = data.category as Record<string, unknown> | null;
      setFormData({
        name: (data.name as string) || "",
        description: (data.description as string) || "",
        price: (data.price?.toString()) || "",
        xpCost: (data.xpCost?.toString()) || "",
        shopkeeperId: shopkeeper?.id?.toString() || "",
        categoryId: category?.id?.toString() || "",
      });
    } else {
      setFormData({ name: "", description: "", price: "", xpCost: "", shopkeeperId: "", categoryId: "" });
    }
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (fd: typeof formData) => {
      const body: Record<string, unknown> = {
        name: fd.name,
        description: fd.description,
      };
      if (fd.price) body.price = parseFloat(fd.price);
      if (fd.xpCost) body.xpCost = parseInt(fd.xpCost);
      if (fd.shopkeeperId) body.shopkeeperId = parseInt(fd.shopkeeperId);
      if (fd.categoryId) body.categoryId = parseInt(fd.categoryId);

      if (mode === "EDIT") {
        return await api.put(`/products/${(initialData as Record<string, unknown>).id}`, body);
      }
      return await api.post("/products", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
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

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-custom" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="text-orange-brand fw-bold mb-0">
            {mode === "CREATE" ? "Novo Produto" : mode === "EDIT" ? "Editar Produto" : "Visualizar Produto"}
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("name", e.target.value)}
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("description", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Preço (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-control bg-light border-0"
                value={formData.price}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("price", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Custo XP</label>
              <input
                type="number"
                min="0"
                className="form-control bg-light border-0"
                value={formData.xpCost}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("xpCost", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Lojista</label>
              <SearchableSelect
                options={shopkeepers.map((s) => ({ id: s.id, label: s.companyName }))}
                value={formData.shopkeeperId}
                onChange={(v) => handleChange("shopkeeperId", v)}
                placeholder="Selecione..."
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Categoria</label>
              <SearchableSelect
                options={categories.map((c) => ({ id: c.id, label: c.name }))}
                value={formData.categoryId}
                onChange={(v) => handleChange("categoryId", v)}
                placeholder="Selecione..."
                required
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
