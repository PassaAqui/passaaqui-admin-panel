import { useState } from "react";
import { api } from "../services/api";
import { FiPlusCircle, FiMapPin, FiEye, FiEdit, FiTrash2 } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { City, ModalMode } from "../types";
import CityModal from "../components/CityModal";

export default function Cities() {
  const [modal, setModal] = useState({ show: false, mode: "CREATE" as ModalMode, data: null as unknown });
  const queryClient = useQueryClient();

  const { data: cities = [], isLoading } = useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: async () => (await api.get<City[]>("/city")).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/city/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cities"] }),
  });

  const handleDelete = (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar esta cidade?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: "16px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Cidades</h4>
        <button onClick={() => setModal({ show: true, mode: "CREATE", data: null })} className="btn btn-orange-brand d-flex align-items-center">
          <FiPlusCircle className="me-2" /> Nova Cidade
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-5 text-muted">Carregando...</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th><FiMapPin className="me-1" />Nome</th>
                <th>Estado</th>
                <th>Código IBGE</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {cities.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-4 text-muted">Nenhuma cidade encontrada.</td></tr>
              ) : (
                cities.map((city) => (
                  <tr key={city.id}>
                    <td className="fw-semibold">{city.name}</td>
                    <td>{city.state}</td>
                    <td>{city.ibgeCode}</td>
                    <td className="text-end">
                      <button onClick={() => setModal({ show: true, mode: "VIEW", data: city })} className="btn btn-sm btn-light text-primary me-2"><FiEye /></button>
                      <button onClick={() => setModal({ show: true, mode: "EDIT", data: city })} className="btn btn-sm btn-light text-secondary me-2"><FiEdit /></button>
                      <button onClick={() => handleDelete(city.id)} className="btn btn-sm btn-light text-danger"><FiTrash2 /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <CityModal
        show={modal.show}
        mode={modal.mode}
        initialData={modal.data}
        onClose={() => setModal({ show: false, mode: "CREATE", data: null })}
      />
    </div>
  );
}
