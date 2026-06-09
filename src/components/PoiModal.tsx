import { useState, useEffect } from "react";
import { api } from "../services/api";
import { FiX, FiUpload } from "react-icons/fi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ModalMode, ApiError, City } from "../types";
import SearchableSelect from "./SearchableSelect";

interface PoiModalProps {
  show: boolean;
  onClose: () => void;
  mode: ModalMode;
  initialData: unknown;
}

export default function PoiModal({ show, onClose, mode, initialData }: PoiModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    xpReward: "",
    latitude: "",
    longitude: "",
    minLatitude: "",
    maxLatitude: "",
    minLongitude: "",
    maxLongitude: "",
    cityId: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const queryClient = useQueryClient();

  const { data: cities = [] } = useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: async () => (await api.get<City[]>("/city")).data,
  });

  const data = initialData as Record<string, unknown> | null;

  useEffect(() => {
    if (data && mode !== "CREATE") {
      const city = data.city as Record<string, unknown> | null;
      setFormData({
        name: (data.name as string) || "",
        description: (data.description as string) || "",
        xpReward: (data.xpReward?.toString()) || "",
        latitude: (data.latitude?.toString()) || "",
        longitude: (data.longitude?.toString()) || "",
        minLatitude: (data.minLatitude?.toString()) || "",
        maxLatitude: (data.maxLatitude?.toString()) || "",
        minLongitude: (data.minLongitude?.toString()) || "",
        maxLongitude: (data.maxLongitude?.toString()) || "",
        cityId: city?.id?.toString() || "",
      });
    } else {
      setFormData({
        name: "", description: "", xpReward: "",
        latitude: "", longitude: "",
        minLatitude: "", maxLatitude: "", minLongitude: "", maxLongitude: "",
        cityId: "",
      });
    }
    setImageFile(null);
  }, [initialData, mode, show]);

  const mutation = useMutation({
    mutationFn: async (fd: typeof formData) => {
      const body: Record<string, unknown> = {
        name: fd.name,
        description: fd.description,
      };
      if (fd.xpReward) body.xpReward = parseInt(fd.xpReward);
      if (fd.latitude) body.latitude = parseFloat(fd.latitude);
      if (fd.longitude) body.longitude = parseFloat(fd.longitude);
      if (fd.minLatitude) body.minLatitude = parseFloat(fd.minLatitude);
      if (fd.maxLatitude) body.maxLatitude = parseFloat(fd.maxLatitude);
      if (fd.minLongitude) body.minLongitude = parseFloat(fd.minLongitude);
      if (fd.maxLongitude) body.maxLongitude = parseFloat(fd.maxLongitude);
      if (fd.cityId) body.cityId = parseInt(fd.cityId);

      if (mode === "EDIT") {
        return await api.put(`/pois/${(initialData as Record<string, unknown>).id}`, body);
      }

      const formData = new FormData();
      formData.append("data", new Blob([JSON.stringify(body)], { type: "application/json" }));
      if (imageFile) {
        formData.append("image", imageFile);
      }
      return await api.postMultipart("/pois", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pois"] });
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
            {mode === "CREATE" ? "Novo POI" : mode === "EDIT" ? "Editar POI" : "Visualizar POI"}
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
              <label className="form-label small fw-semibold">XP Recompensa</label>
              <input
                type="number"
                min="0"
                className="form-control bg-light border-0"
                value={formData.xpReward}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("xpReward", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Latitude</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.latitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("latitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Longitude</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.longitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("longitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Lat Mín</label>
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
              <label className="form-label small fw-semibold">Lat Máx</label>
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
              <label className="form-label small fw-semibold">Lon Mín</label>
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
              <label className="form-label small fw-semibold">Lon Máx</label>
              <input
                type="number"
                step="any"
                className="form-control bg-light border-0"
                value={formData.maxLongitude}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange("maxLongitude", e.target.value)}
                disabled={isViewOnly}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Cidade</label>
              <SearchableSelect
                options={cities.map((c) => ({ id: c.id, label: `${c.name} - ${c.state}` }))}
                value={formData.cityId}
                onChange={(v) => handleChange("cityId", v)}
                placeholder="Selecione..."
                required
                disabled={isViewOnly}
              />
            </div>

            {imageUrl && (
              <div className="col-12">
                <label className="form-label small fw-semibold">Imagem</label>
                <div>
                  <img src={imageUrl} alt="POI" className="rounded" style={{ maxWidth: "200px", maxHeight: "150px" }} />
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
