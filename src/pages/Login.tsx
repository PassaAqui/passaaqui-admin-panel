import { useState } from "react";
import { FiShoppingBag } from "react-icons/fi";
import { api } from "../services/api";
import type { AuthUser, JwtPayload } from "../types";

interface LoginProps {
  onLogin: (user: AuthUser) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const parseJwt = (token: string): JwtPayload | null => {
    try {
      return JSON.parse(atob(token.split(".")[1]));
    } catch {
      return null;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post<{ access_token: string }>("/auth/login", { email, password });
      const payload = parseJwt(res.data.access_token);

      if (!payload) {
        setError("Erro ao processar token de autenticação.");
        return;
      }

      onLogin({
        id: payload.sub,
        email: email,
        role: payload.role,
        adminType: payload.adminType || "USER",
        name: email.split("@")[0],
      });
    } catch {
      setError("Credenciais inválidas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div
        className="card shadow-sm p-4 border-0"
        style={{ width: "400px", borderRadius: "16px" }}
      >
        <div className="text-center mb-4">
          <div className="bg-orange-brand text-white d-inline-flex p-3 rounded-4 mb-3 shadow-sm">
            <FiShoppingBag size={32} />
          </div>
          <h3 className="text-orange-brand fw-bold">PassaAqui</h3>
          <p className="text-muted small">Painel Administrativo</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label text-secondary fw-semibold small">
              E-mail
            </label>
            <input
              type="email"
              className="form-control bg-light border-0"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label text-secondary fw-semibold small">
              Senha
            </label>
            <input
              type="password"
              className="form-control bg-light border-0"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-orange-brand w-100 py-2 fw-bold rounded-3"
            disabled={loading}
          >
            {loading ? "Autenticando..." : "Entrar no Painel"}
          </button>
        </form>
      </div>
    </div>
  );
}
