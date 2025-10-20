import { useEffect, useState } from "react";
import "../App.css";

function Menu() {
  const [kafe, setKafe] = useState([]);
  const [stolovi, setStolovi] = useState([]);
  const [racun, setRacun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [kolicine, setKolicine] = useState({});
  const [stoID, setStoID] = useState("");
  const [konobarID, setKonobarID] = useState(null);

  useEffect(() => {
    const konobar = JSON.parse(localStorage.getItem("konobar"));
    if (konobar) setKonobarID(konobar.konobarID);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [kafeRes, stoloviRes] = await Promise.all([
          fetch("http://localhost:8080/api/kafe"),
          fetch("http://localhost:8080/api/stolovi"),
        ]);

        if (!kafeRes.ok || !stoloviRes.ok)
          throw new Error("Greška pri učitavanju podataka!");

        const [kafeData, stoloviData] = await Promise.all([
          kafeRes.json(),
          stoloviRes.json(),
        ]);

        setKafe(kafeData);
        setStolovi(stoloviData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleKolicinaChange = (kafaID, value) => {
    setKolicine((prev) => ({
      ...prev,
      [kafaID]: value,
    }));
  };

  const handleCreateRacun = async () => {
    if (!stoID || !konobarID) {
      alert("Izaberite sto pre započinjanja porudžbine!");
      return;
    }

    const response = await fetch("http://localhost:8080/api/racuni", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stoID: parseInt(stoID),
        konobarID: konobarID,
        placeno: false,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      setRacun(data);
      alert(`Račun aktivan! (ID: ${data.racunID})`);
    } else {
      alert("Greška pri kreiranju računa!");
    }
  };

  const handleAddToRacun = async (kafaID) => {
    if (!racun || !racun.racunID) {
      alert("Prvo kreirajte račun!");
      return;
    }

    const kolicina = kolicine[kafaID] || 1;

    const response = await fetch(
      `http://localhost:8080/api/racuni/${racun.racunID}/stavka`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kafaID: kafaID,
          kolicina: parseInt(kolicina),
        }),
      }
    );

    if (response.ok) {
      const updated = await response.json();
      setRacun(updated);
      alert("Stavka dodata na račun!");
    } else {
      alert("Greška pri dodavanju stavke!");
    }
  };

  const handleRemoveStavka = async (stavkaID) => {
    if (!window.confirm("Da li želite da obrišete ovu stavku?")) return;

    const response = await fetch(`http://localhost:8080/api/stavke/${stavkaID}`, {
      method: "DELETE",
    });

    if (response.ok) {
      alert("Stavka obrisana!");
      const refreshed = await fetch(`http://localhost:8080/api/racuni/${racun.racunID}`);
      if (refreshed.ok) {
        const updated = await refreshed.json();
        setRacun(updated);
      }
    } else {
      alert("Greška pri brisanju stavke!");
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Učitavanje podataka...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;

  return (
    <div className="page-container">
      <h2>Meni kafa ☕</h2>

      <div style={{ marginBottom: "20px" }}>
        <select
          className="select-input"
          value={stoID}
          onChange={(e) => setStoID(e.target.value)}
        >
          <option value="">-- Izaberite sto --</option>
          {stolovi.map((sto) => (
            <option key={sto.stoID} value={sto.stoID}>
              Sto #{sto.stoID} {sto.slobodan ? "(slobodan)" : "(zauzet)"}
            </option>
          ))}
        </select>

        <button onClick={handleCreateRacun} className="action-button" style={{ marginLeft: "10px" }}>
          Započni / Nastavi porudžbinu
        </button>
      </div>

      {racun && (
        <>
          <p>🧾 Aktivni račun: <strong>#{racun.racunID}</strong></p>

          {racun.stavke && racun.stavke.length > 0 && (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Kafa</th>
                    <th>Količina</th>
                    <th>Cena</th>
                    <th>Iznos</th>
                    <th>Akcija</th>
                  </tr>
                </thead>
                <tbody>
                  {racun.stavke.map((s, i) => (
                    <tr key={i}>
                      <td>{s.kafaNaziv}</td>
                      <td>{s.kolicina}</td>
                      <td>{s.cena.toFixed(2)}</td>
                      <td>{s.iznos.toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => handleRemoveStavka(s.stavkaRacunaID)}
                          className="action-button"
                          style={{ backgroundColor: "#dc3545" }}
                        >
                          Obriši
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: "bold", background: "#f2ece6" }}>
                    <td colSpan="4">Ukupan iznos:</td>
                    <td>{racun.iznos.toFixed(2)} RSD</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Naziv</th>
              <th>Cena (RSD)</th>
              <th>Količina</th>
              <th>Akcija</th>
            </tr>
          </thead>
          <tbody>
            {kafe.map((kafa) => (
              <tr key={kafa.kafaID}>
                <td>{kafa.naziv}</td>
                <td>{kafa.cena.toFixed(2)}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    value={kolicine[kafa.kafaID] || ""}
                    onChange={(e) => handleKolicinaChange(kafa.kafaID, e.target.value)}
                    style={{ width: "60px", textAlign: "center" }}
                  />
                </td>
                <td>
                  <button
                    onClick={() => handleAddToRacun(kafa.kafaID)}
                    className="action-button"
                  >
                    Dodaj
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Menu;
