import { useEffect, useState } from "react";

function ManageMenu() {
  const [kafe, setKafe] = useState([]);
  const [novaKafa, setNovaKafa] = useState({ naziv: "", cena: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchKafe = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/kafe");
      if (!res.ok) throw new Error("Greška pri učitavanju kafa!");
      const data = await res.json();
      setKafe(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKafe();
  }, []);

  const handleChangeCena = (id, novaCena) => {
    setKafe((prev) =>
      prev.map((k) => (k.kafaID === id ? { ...k, cena: novaCena } : k))
    );
  };

  const handleSaveCena = async (id, naziv, cena) => {
    const response = await fetch(`http://localhost:8080/api/kafe/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ naziv, cena: parseFloat(cena) }),
    });

    if (response.ok) {
      alert("Cena uspešno ažurirana!");
      fetchKafe();
    } else {
      alert("Greška pri ažuriranju cene!");
    }
  };

  const handleAddKafa = async () => {
    if (!novaKafa.naziv || !novaKafa.cena) {
      alert("Unesite naziv i cenu nove kafe!");
      return;
    }

    const response = await fetch("http://localhost:8080/api/kafe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        naziv: novaKafa.naziv,
        cena: parseFloat(novaKafa.cena),
      }),
    });

    if (response.ok) {
      alert("Nova kafa uspešno dodata!");
      setNovaKafa({ naziv: "", cena: "" });
      fetchKafe();
    } else {
      alert("Greška pri dodavanju kafe!");
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Učitavanje...</p>;
  if (error) return <p style={{ color: "red", textAlign: "center" }}>{error}</p>;

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>Uredi meni ☕</h2>

      {/* tabela postojecih kafa */}
      <table
        style={{
          margin: "20px auto",
          borderCollapse: "collapse",
          width: "70%",
          backgroundColor: "#f9f9f9",
        }}
      >
        <thead>
          <tr style={{ background: "#222", color: "white" }}>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Naziv</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Cena (RSD)</th>
            <th style={{ padding: "10px", border: "1px solid #ccc" }}>Akcija</th>
          </tr>
        </thead>
        <tbody>
          {kafe.map((k) => (
            <tr key={k.kafaID}>
              <td style={{ border: "1px solid #ccc", padding: "8px" }}>{k.naziv}</td>
              <td style={{ border: "1px solid #ccc", padding: "8px" }}>
                <input
                  type="number"
                  step="0.01"
                  value={k.cena}
                  onChange={(e) => handleChangeCena(k.kafaID, e.target.value)}
                  style={{ width: "80px", textAlign: "center" }}
                />
              </td>
              <td style={{ border: "1px solid #ccc", padding: "8px" }}>
                <button
                  onClick={() => handleSaveCena(k.kafaID, k.naziv, k.cena)}
                  style={{
                    background: "#222",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    cursor: "pointer",
                  }}
                >
                  Sačuvaj
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* dodavanje nove kafe */}
      <div
        style={{
          marginTop: "30px",
          background: "#f1f1f1",
          display: "inline-block",
          padding: "15px 25px",
          borderRadius: "8px",
        }}
      >
        <h3>Dodaj novu kafu</h3>
        <input
          type="text"
          placeholder="Naziv"
          value={novaKafa.naziv}
          onChange={(e) => setNovaKafa({ ...novaKafa, naziv: e.target.value })}
          style={{ margin: "5px", padding: "8px" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Cena"
          value={novaKafa.cena}
          onChange={(e) => setNovaKafa({ ...novaKafa, cena: e.target.value })}
          style={{ margin: "5px", padding: "8px" }}
        />
        <button
          onClick={handleAddKafa}
          style={{
            background: "#007bff",
            color: "white",
            border: "none",
            padding: "8px 15px",
            cursor: "pointer",
          }}
        >
          Dodaj
        </button>
      </div>
    </div>
  );
}

export default ManageMenu;
