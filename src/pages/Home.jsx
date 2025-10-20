import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Home() {
  const [konobar, setKonobar] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("konobar");
    if (!savedUser) {
      navigate("/");
    } else {
      setKonobar(JSON.parse(savedUser));
    }
  }, [navigate]);

  return (
    <div className="home-container">
      {konobar ? (
        <>
          <h2>Dobrodošli, {konobar.username}! ☕</h2>
          <p style={{ color: "#5c4a3d" }}>Izaberite opciju:</p>

          <div className="home-buttons">
            <button className="black" onClick={() => navigate("/menu")}>
              Meni
            </button>
            <button className="blue" onClick={() => navigate("/orders")}>
              Računi
            </button>
            <button className="black" onClick={() => navigate("/manage-menu")}>
              Uredi meni
            </button>
          </div>
        </>
      ) : (
        <p>Učitavanje...</p>
      )}
    </div>
  );
}

export default Home;
