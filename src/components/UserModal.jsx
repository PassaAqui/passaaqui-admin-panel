import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function UserModal({
  show,
  onClose,
  type,
  mode,
  initialData,
  onSuccess,
}) {
  const [formData, setFormData] = useState({ adminType: "USER" });
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (initialData && mode !== "CREATE") {
      setFormData({
        name: initialData.name || "",
        email: initialData.email || "",
        documentId: initialData.documentId || "",
        companyName: initialData.companyName || "",
        adminType: initialData.adminType || "USER",
        password: "",
        confirm_password: "",
      });
    } else {
      setFormData({ adminType: "USER" });
    }
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (data) => {
      let endpoint =
        type === "ADMIN"
          ? "/admin"
          : type === "TOURIST"
            ? "/tourists"
            : "/shopkeepers";

      if (mode === "EDIT") {
        return await api.put(`${endpoint}/${initialData.id}`, data);
      } else {
        if (type === "TOURIST") endpoint = "/auth/register/tourist";
        if (type === "SHOPKEEPER") endpoint = "/auth/register/shopkeeper";
        return await api.post(endpoint, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onSuccess?.();
      onClose();
    },
    onError: (err) => {
      setErrorMsg(
        err.response?.data?.message || "Erro ao processar requisição.",
      );
    },
  });

  if (!show) return null;

  const typeTitles = {
    ADMIN: "Administrador",
    TOURIST: "Turista",
    SHOPKEEPER: "Lojista",
  };

  const modalTitle =
    mode === "CREATE"
      ? `Novo ${typeTitles[type]}`
      : mode === "EDIT"
        ? `Editar ${typeTitles[type]}`
        : `Visualizar ${typeTitles[type]}`;
  const isViewOnly = mode === "VIEW";

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    mutation.mutate(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-custom" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="text-orange-brand fw-bold mb-0">{modalTitle}</h5>
          <button
            className="btn btn-light rounded-circle p-2"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">
                Nome Completo
              </label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">E-mail</label>
              <input
                type="email"
                className="form-control bg-light border-0"
                value={formData.email || ""}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                disabled={isViewOnly || mode === "EDIT"}
              />
            </div>

            {!isViewOnly && (
              <>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    Senha {mode === "EDIT" && "(opcional)"}
                  </label>
                  <input
                    type="password"
                    className="form-control bg-light border-0"
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required={mode === "CREATE"}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">
                    Confirmar Senha
                  </label>
                  <input
                    type="password"
                    className="form-control bg-light border-0"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirm_password: e.target.value,
                      })
                    }
                    required={mode === "CREATE"}
                  />
                </div>
              </>
            )}

            {(type === "TOURIST" || type === "SHOPKEEPER") && (
              <div className="col-md-12">
                <label className="form-label small fw-semibold">
                  Documento (CPF/CNPJ)
                </label>
                <input
                  type="text"
                  className="form-control bg-light border-0"
                  value={formData.documentId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, documentId: e.target.value })
                  }
                  required
                  disabled={isViewOnly}
                />
              </div>
            )}

            {type === "SHOPKEEPER" && (
              <div className="col-md-12">
                <label className="form-label small fw-semibold">
                  Nome da Empresa
                </label>
                <input
                  type="text"
                  className="form-control bg-light border-0"
                  value={formData.companyName || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  required
                  disabled={isViewOnly}
                />
              </div>
            )}

            {type === "ADMIN" && (
              <div className="col-md-12">
                <label className="form-label small fw-semibold">
                  Tipo de Permissão
                </label>
                <select
                  className="form-select bg-light border-0"
                  value={formData.adminType || "USER"}
                  onChange={(e) =>
                    setFormData({ ...formData, adminType: e.target.value })
                  }
                  disabled={isViewOnly}
                >
                  <option value="USER">ADMIN_USER</option>
                  <option value="ROOT">ADMIN_ROOT</option>
                </select>
              </div>
            )}
          </div>

          <div className="d-flex justify-content-end mt-4">
            <button
              type="button"
              className="btn btn-light me-2"
              onClick={onClose}
            >
              {isViewOnly ? "Fechar" : "Cancelar"}
            </button>
            {!isViewOnly && (
              <button
                type="submit"
                className="btn btn-orange-brand px-4"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Salvando..." : "Salvar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
