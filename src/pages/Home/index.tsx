import { useNavigate } from "react-router-dom";
import { logout } from "../../services/atuh";

export default function HomePage() {
  const nav = useNavigate();

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: 24 }}>
      <h2>Logado ✅</h2>

      <button
        onClick={() => {
          logout();
          nav("/login", { replace: true });
        }}
      >
        Sair
      </button>
    </div>
  );
}
