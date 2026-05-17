import type { AuthUser } from "../types";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  user: AuthUser;
  onLogout: () => void;
  children: React.ReactNode;
}

export default function Layout({ user, onLogout, children }: LayoutProps) {
  return (
    <div className="d-flex bg-light">
      <Sidebar user={user} onLogout={onLogout} />
      <div className="main-content">
        <Navbar user={user} onLogout={onLogout} />
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
