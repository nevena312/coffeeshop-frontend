import { useEffect, useState } from "react";
import "../App.css";

function Orders() {
  const [racuni, setRacuni] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRacuni = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/racuni");
      if (!response.ok) throw new Error("Greška pri učitavanju računa!");
      const data = await response.json();
      setRacuni(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRacuni();
  }, []);

  const handleToggleDetails = async (id) => {
    if (expanded?.id === id) {
      setExpanded(null);
      return;
    }

    const response = await fetch(`http://localhost:8080/api/racuni/${id}`);
    if (response.ok) {
      const data = await response.json();
      setExpanded({ id, stavke: data.stavke });
    }
  };

  const handleRemoveStavka = async (stavkaID, racunID) => {
    if (!window.confirm("Da li želite da obrišete ovu stavku?")) return;

    const response = await fetch(`http://localhost:8080/api/stavke/${stavkaID}`, {
      method: "DELETE",
    });

    if (response.ok) {
      alert("Stavka obrisana!");
      const refreshed = await fetch(`http://localhost:8080/api/racuni/${racunID}`);
      if (refreshed.ok) {
        const data = await refreshed.json();
        setExpanded({ id: racunID, stavke: data.stavke });
        fetchRacuni();
      }
    } else {
      alert("Greška pri brisanju stavke!");
    }
  };

  const handleNaplati = async (racunID) => {
    const confirm = window.confirm("Da li želite da naplatite ovaj račun?");
    if (!confirm) return;

    const response = await fetch(`http://localhost:8080/api/racuni/${racunID}/naplati`, {
      method: "POST",
    });

    if (response.ok) {
      alert("Račun uspešno naplaćen!");
      fetchRacuni();
    } else {
      alert("Greška pri naplati računa!");
    }
  };

  const handleDelete = async (racunID) => {
    const confirm = window.confirm("Da li želite da obrišete ovaj račun?");
    if (!confirm) return;

    const response = await fetch(`http://localhost:8080/api/racuni/${racunID}`, {
      method: "DELETE",
    });

    if (response.ok) {
      alert("Račun obrisan!");
      fetchRacuni();
    } else {
      alert("Greška pri brisanju računa!");
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Učitavanje računa...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;

  return (
    <div className="page-container">
      <h2>Računi 🧾</h2>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Sto</th>
              <th>Konobar</th>
              <th>Datum i vreme</th>
              <th>Iznos (RSD)</th>
              <th>Status</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {racuni.map((racun) => (
              <>
                <tr
                  key={racun.racunID}
                  onClick={() => handleToggleDetails(racun.racunID)}
                  style={{
                    cursor: "pointer",
                    background:
                      expanded?.id === racun.racunID ? "#f2ece6" : "transparent",
                  }}
                >
                  <td>{racun.racunID}</td>
                  <td>#{racun.stoID}</td>
                  <td>{racun.konobarUsername || `#${racun.konobarID}`}</td>
                  <td>{new Date(racun.datumVreme).toLocaleString()}</td>
                  <td>{racun.iznos.toFixed(2)}</td>
                  <td style={{ color: racun.placeno ? "green" : "red" }}>
                    {racun.placeno ? "Plaćeno" : "Neplaćeno"}
                  </td>
                  <td>
                    {!racun.placeno && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNaplati(racun.racunID);
                        }}
                        className="action-button"
                        style={{ backgroundColor: "#007bff", marginRight: "10px" }}
                      >
                        Naplati
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(racun.racunID);
                      }}
                      className="action-button"
                      style={{ backgroundColor: "#dc3545" }}
                    >
                      Obriši
                    </button>
                  </td>
                </tr>

                {expanded?.id === racun.racunID && expanded.stavke?.length > 0 && (
                  <tr>
                    <td colSpan="7">
                      <table style={{ width: "80%", margin: "10px auto" }}>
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
                          {expanded.stavke.map((s, i) => (
                            <tr key={i}>
                              <td>{s.kafaNaziv}</td>
                              <td>{s.kolicina}</td>
                              <td>{s.cena.toFixed(2)}</td>
                              <td>{s.iznos.toFixed(2)}</td>
                              <td>
                                <button
                                  onClick={() =>
                                    handleRemoveStavka(s.stavkaRacunaID, racun.racunID)
                                  }
                                  className="action-button"
                                  style={{ backgroundColor: "#dc3545" }}
                                >
                                  Obriši
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Orders;
