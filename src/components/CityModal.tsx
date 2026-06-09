import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX, FiUpload } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ModalMode, ApiError } from "../types";

interface CityModalProps {
  show: boolean;
  onClose: () => void;
  mode: ModalMode;
  initialData: unknown;
}

export default function CityModal({ show, onClose, mode, initialData }: CityModalProps) {
  const [formData, setFormData] = useState({
    ibgeCode: "",
    description: "",
    minLatitude: "",
    maxLatitude: "",
    minLongitude: "",
    maxLongitude: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  const data = initialData as Record<string, unknown> | null;

  useEffect(() => {
    if (data && mode !== "CREATE") {
      setFormData({
        ibgeCode: (data.ibgeCode as string) || "",
        description: (data.description as string) || "",
        minLatitude: (data.minLatitude ?? "") as string,
        maxLatitude: (data.maxLatitude ?? "") as string,
        minLongitude: (data.minLongitude ?? "") as string,
        maxLongitude: (data.maxLongitude ?? "") as string,
      });
    } else {
      setFormData({
        ibgeCode: "",
        description: "",
        minLatitude: "",
        maxLatitude: "",
        minLongitude: "",
        maxLongitude: "",
      });
    }
    setImageFile(null);
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (fd: typeof formData) => {
      const body: Record<string, unknown> = {
        ibgeCode: fd.ibgeCode,
        description: fd.description,
      };
      if (fd.minLatitude) body.minLatitude = parseFloat(fd.minLatitude);
      if (fd.maxLatitude) body.maxLatitude = parseFloat(fd.maxLatitude);
      if (fd.minLongitude) body.minLongitude = parseFloat(fd.minLongitude);
      if (fd.maxLongitude) body.maxLongitude = parseFloat(fd.maxLongitude);

      if (mode === "EDIT") {
        return await api.put(`/city/${(initialData as Record<string, unknown>).id}`, body);
      }

      const formData = new FormData();
      formData.append("data", new Blob([JSON.stringify(body)], { type: "application/json" }));
      if (imageFile) {
        formData.append("image", imageFile);
      }
      return await api.postMultipart("/city/create", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cities"] });
      onClose();
    },
    onError: (err: unknown) => {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.response?.data?.message || "Erro ao processar requisição.");
    },
  });

  if (!show) return null;

  const isViewOnly = mode === "VIEW";
  const imageUrl = data?.image as string | undefined;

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
            {mode === "CREATE" ? "Nova Cidade" : mode === "EDIT" ? "Editar Cidade" : "Visualizar Cidade"}
          </h5>
          <button className="btn btn-light rounded-circle p-2" onClick={onClose}>
            <FiX />
          </button>
        </div>

        {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Código IBGE</label>
              <input
                type="text"
                className="form-control bg-light border-0"
                value={formData.ibgeCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("ibgeCode", e.target.value)}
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
                required
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Latitude Mín</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.minLatitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("minLatitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Latitude Máx</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.maxLatitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("maxLatitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Longitude Mín</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.minLongitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("minLongitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Longitude Máx</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.maxLongitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("maxLongitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>

            {imageUrl && (
              <div className="col-12">
                <label className="form-label small fw-semibold">Imagem</label>
                <div>
                  <img src={imageUrl} alt="Cidade" className="rounded" style={{ maxWidth: "200px", maxHeight: "150px" }} />
                </div>
              </div>
            )}

            {mode === "CREATE" && (
              <div className="col-12">
                <label className="form-label small fw-semibold">Imagem</label>
                <div className="input-group">
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control bg-light border-0"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setImageFile(e.target.files?.[0] || null)}
                  />
                  {imageFile && <span className="input-group-text bg-light"><FiUpload /></span>}
                </div>
              </div>
            )}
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
