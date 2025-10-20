import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    const response = await fetch("http://localhost:8080/api/konobari/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      alert("Uspešno ste se registrovali!");
      navigate("/");
    } else {
      alert("Greška pri registraciji.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Registracija</h2>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Korisničko ime"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Lozinka"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Registruj se</button>
        </form>
        <p style={{ marginTop: "10px" }}>
          Već imaš nalog? <Link to="/">Prijavi se</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
