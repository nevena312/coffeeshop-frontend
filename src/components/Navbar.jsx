import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../App.css";

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("konobar");
    setIsLoggedIn(!!user);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:8080/api/konobari/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Greška prilikom odjave:", error);
    }

    localStorage.removeItem("konobar");
    alert("Uspešno ste se odjavili!");
    navigate("/");
  };

  return (
    <nav className="navbar">
      {isLoggedIn ? (
        <div className="navbar-content">
          <div className="navbar-left">
            <Link to="/home">Početna</Link>
            <Link to="/menu">Meni</Link>
            <Link to="/orders">Računi</Link>
            <Link to="/manage-menu">Uredi meni</Link>
          </div>
          <div className="navbar-right">
            <span onClick={handleLogout} className="logout-link">
              Odjavi se
            </span>
          </div>
        </div>
      ) : (
        <div className="navbar-content">
          <Link to="/">Ulogujte se</Link>
          <Link to="/register">Registrujte se</Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
