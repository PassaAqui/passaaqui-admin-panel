import { FiShoppingBag, FiDollarSign, FiBox, FiClock } from "react-icons/fi";

export default function Dashboard() {
  const chartData = [
    { d: "Seg", v: 40 },
    { d: "Ter", v: 35 },
    { d: "Qua", v: 50 },
    { d: "Qui", v: 40 },
    { d: "Sex", v: 65 },
    { d: "Sáb", v: 80 },
    { d: "Dom", v: 60 },
  ];

  return (
    <div>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card card-orange p-3 h-100 shadow-sm">
            <div className="d-flex justify-content-between text-white-50">
              <span className="small text-white">Pedidos hoje</span>
              <FiShoppingBag size={18} color="white" />
            </div>
            <div className="d-flex align-items-end mt-2">
              <h2 className="mb-0 me-2 fw-bold">23</h2>
              <span
                className="badge-light-orange"
                style={{ fontSize: "0.7rem" }}
              >
                ↑ 12%
              </span>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-orange p-3 h-100 shadow-sm">
            <div className="d-flex justify-content-between text-white-50">
              <span className="small text-white">Receita hoje</span>
              <FiDollarSign size={18} color="white" />
            </div>
            <div className="d-flex align-items-end mt-2">
              <h2 className="mb-0 me-2 fw-bold">R$ 347,00</h2>
              <span
                className="badge-light-orange"
                style={{ fontSize: "0.7rem" }}
              >
                ↑ 8%
              </span>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-orange p-3 h-100 shadow-sm">
            <div className="d-flex justify-content-between text-white-50">
              <span className="small text-white">Produtos ativos</span>
              <FiBox size={18} color="white" />
            </div>
            <h2 className="mb-0 mt-2 fw-bold">142</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-orange p-3 h-100 shadow-sm">
            <div className="d-flex justify-content-between text-white-50">
              <span className="small text-white">Pedidos pendentes</span>
              <FiClock size={18} color="white" />
            </div>
            <h2 className="mb-0 mt-2 fw-bold">5</h2>
          </div>
        </div>
      </div>

      <div className="card card-orange p-4 shadow-sm">
        <p className="mb-4 text-white">Vendas da semana</p>
        <div
          className="d-flex align-items-end justify-content-between pb-1"
          style={{
            height: "160px",
            borderBottom: "1px solid rgba(255,255,255,0.4)",
          }}
        >
          {chartData.map((item) => (
            <div
              key={item.d}
              className="d-flex flex-column align-items-center"
              style={{
                width: "10%",
                height: "100%",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  height: `${item.v}%`,
                  width: "100%",
                  backgroundColor: "rgba(255,255,255,0.85)",
                  borderRadius: "4px 4px 0 0",
                  transition: "height 0.3s ease",
                }}
              ></div>
              <span
                className="mt-2 text-white-50"
                style={{ fontSize: "0.8rem" }}
              >
                {item.d}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
