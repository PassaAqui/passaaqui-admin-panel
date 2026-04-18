import { useState, useEffect } from "react";
import { api } from "../services/api";
import {
  FiPlusCircle,
  FiUser,
  FiEye,
  FiEdit,
  FiTrash2,
  FiSearch,
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import UserModal from "../components/UserModal";

export default function Users({ user }) {
  const [activeTab, setActiveTab] = useState("TOURIST");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "",
    mode: "CREATE",
    data: null,
  });
  const queryClient = useQueryClient();

  const { data: tourists = [], isLoading: loadT } = useQuery({
    queryKey: ["users", "TOURIST"],
    queryFn: async () => (await api.get("/tourists")).data,
  });

  const { data: shopkeepers = [], isLoading: loadS } = useQuery({
    queryKey: ["users", "SHOPKEEPER"],
    queryFn: async () => (await api.get("/shopkeepers")).data,
  });

  const { data: admins = [], isLoading: loadA } = useQuery({
    queryKey: ["users", "ADMIN"],
    queryFn: async () => (await api.get("/admin")).data,
    enabled: user.adminType === "ROOT",
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  const getActiveData = () => {
    if (activeTab === "TOURIST") return tourists;
    if (activeTab === "SHOPKEEPER") return shopkeepers;
    if (activeTab === "ADMIN") return admins;
    return [];
  };

  const activeData = getActiveData();
  const isLoading = loadT || loadS || (user.adminType === "ROOT" && loadA);

  const filteredData = activeData.filter((item) => {
    const search = searchTerm.toLowerCase();
    return (
      (item.name && item.name.toLowerCase().includes(search)) ||
      (item.email && item.email.toLowerCase().includes(search)) ||
      (item.documentId && item.documentId.toLowerCase().includes(search)) ||
      (item.companyName && item.companyName.toLowerCase().includes(search))
    );
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      let endpoint =
        activeTab === "TOURIST"
          ? "/tourists"
          : activeTab === "SHOPKEEPER"
            ? "/shopkeepers"
            : "/admin";
      await api.delete(`${endpoint}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", activeTab] });
    },
  });

  const openModal = (mode, data = null) => {
    setModalConfig({ show: true, type: activeTab, mode, data });
  };

  const handleDelete = (id) => {
    if (window.confirm("Tem certeza que deseja deletar este usuário?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div
      className="card border-0 shadow-sm p-4"
      style={{ borderRadius: "16px" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark mb-0">Gerenciamento de Usuários</h4>
        <button
          onClick={() => openModal("CREATE")}
          className="btn btn-orange-brand d-flex align-items-center"
        >
          <FiPlusCircle className="me-2" /> Novo Registro
        </button>
      </div>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <ul className="nav nav-pills">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "TOURIST" ? "bg-orange-brand text-white" : "text-secondary"}`}
              onClick={() => setActiveTab("TOURIST")}
            >
              Turistas
            </button>
          </li>
          <li className="nav-item ms-2">
            <button
              className={`nav-link ${activeTab === "SHOPKEEPER" ? "bg-orange-brand text-white" : "text-secondary"}`}
              onClick={() => setActiveTab("SHOPKEEPER")}
            >
              Lojistas
            </button>
          </li>
          {user.adminType === "ROOT" && (
            <li className="nav-item ms-2">
              <button
                className={`nav-link ${activeTab === "ADMIN" ? "bg-orange-brand text-white" : "text-secondary"}`}
                onClick={() => setActiveTab("ADMIN")}
              >
                Administradores
              </button>
            </li>
          )}
        </ul>

        <div className="position-relative" style={{ minWidth: "300px" }}>
          <FiSearch
            className="position-absolute text-muted"
            style={{ top: "12px", left: "12px" }}
          />
          <input
            type="text"
            className="form-control bg-light border-0 ps-5"
            placeholder="Pesquisar por nome, email ou documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5 text-muted">
          Carregando dados do servidor...
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Usuário</th>
                  <th>E-mail</th>
                  <th>Criação</th>
                  {activeTab !== "ADMIN" && <th>Documento</th>}
                  {activeTab === "SHOPKEEPER" && <th>Empresa</th>}
                  {activeTab === "ADMIN" && <th>Tipo</th>}
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-light rounded-circle p-2 me-2">
                            <FiUser />
                          </div>
                          <span className="fw-semibold">{item.name}</span>
                        </div>
                      </td>
                      <td>{item.email}</td>
                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("pt-BR")
                          : "-"}
                      </td>
                      {activeTab !== "ADMIN" && <td>{item.documentId}</td>}
                      {activeTab === "SHOPKEEPER" && (
                        <td>{item.companyName}</td>
                      )}
                      {activeTab === "ADMIN" && (
                        <td>
                          <span
                            className={`badge ${item.adminType === "ROOT" ? "bg-danger" : "bg-secondary"}`}
                          >
                            {item.adminType}
                          </span>
                        </td>
                      )}
                      <td className="text-end">
                        <button
                          onClick={() => openModal("VIEW", item)}
                          className="btn btn-sm btn-light text-primary me-2"
                        >
                          <FiEye />
                        </button>
                        <button
                          onClick={() => openModal("EDIT", item)}
                          className="btn btn-sm btn-light text-secondary me-2"
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="btn btn-sm btn-light text-danger"
                          disabled={deleteMutation.isPending}
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="small text-muted">
              Mostrando {paginatedData.length} de {filteredData.length}{" "}
              registros
            </span>
            <div className="btn-group">
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Anterior
              </button>
              <span className="btn btn-sm btn-light disabled text-dark">
                Página {currentPage} de {totalPages || 1}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Próxima
              </button>
            </div>
          </div>
        </>
      )}

      <UserModal
        show={modalConfig.show}
        type={modalConfig.type}
        mode={modalConfig.mode}
        initialData={modalConfig.data}
        onClose={() =>
          setModalConfig({ show: false, type: "", mode: "CREATE", data: null })
        }
      />
    </div>
  );
}
