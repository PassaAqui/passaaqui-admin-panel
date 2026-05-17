import { FiShoppingBag, FiUsers, FiMapPin, FiTag, FiNavigation } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Tourist, Shopkeeper, City, Category, Poi } from "../types";

export default function Dashboard() {
  const { data: tourists } = useQuery<Tourist[]>({
    queryKey: ["tourists"],
    queryFn: async () => (await api.get<Tourist[]>("/tourists")).data,
  });

  const { data: shopkeepers } = useQuery<Shopkeeper[]>({
    queryKey: ["shopkeepers"],
    queryFn: async () => (await api.get<Shopkeeper[]>("/shopkeepers")).data,
  });

  const { data: cities } = useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: async () => (await api.get<City[]>("/city")).data,
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<Category[]>("/categories")).data,
  });

  const { data: pois } = useQuery<Poi[]>({
    queryKey: ["pois"],
    queryFn: async () => (await api.get<Poi[]>("/pois")).data,
  });

  const metrics = [
    { label: "Turistas", value: tourists?.length ?? "-", icon: FiUsers, color: "#0d6efd" },
    { label: "Lojistas", value: shopkeepers?.length ?? "-", icon: FiShoppingBag, color: "#e89a54" },
    { label: "Cidades", value: cities?.length ?? "-", icon: FiMapPin, color: "#198754" },
    { label: "Categorias", value: categories?.length ?? "-", icon: FiTag, color: "#6f42c1" },
    { label: "POIs Ativos", value: pois?.length ?? "-", icon: FiNavigation, color: "#dc3545" },
  ];

  return (
    <div>
      <h4 className="fw-bold text-dark mb-4">Dashboard</h4>
      <div className="row g-3 mb-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div className="col-md-4 col-lg" key={m.label}>
              <div className="card border-0 shadow-sm p-3 h-100" style={{ borderRadius: "16px" }}>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="small text-muted">{m.label}</span>
                    <h2 className="fw-bold mt-1 mb-0">{m.value}</h2>
                  </div>
                  <div
                    className="d-flex p-3 rounded-3"
                    style={{ backgroundColor: m.color + "20", color: m.color }}
                  >
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
