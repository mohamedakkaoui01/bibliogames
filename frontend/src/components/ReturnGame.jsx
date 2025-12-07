import { useState, useEffect } from "react";

const API_URL = "http://127.0.0.1:18080";

function ReturnGame({ userId, onReturn, refreshTrigger }) {
  const [loans, setLoans] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchMyLoans = async (isBackgroundRefresh = false) => {
    if (!isBackgroundRefresh) setLoading(true);

    try {
      const response = await fetch(`${API_URL}/user/${userId}/loans`);
      if (response.ok) {
        const data = await response.json();
        const activeLoans = data.loans.filter((l) => l.status === "En cours");
        setLoans(activeLoans);
      }
    } catch (err) {
      console.error("Erreur chargement emprunts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      const isBackground = refreshTrigger > 0;
      fetchMyLoans(isBackground);
    }
  }, [userId, refreshTrigger]);

  const handleReturn = async (loanId, gameId) => {
    if (!gameId || gameId === 0) {
      setMessage("Erreur : ID du jeu introuvable. Veuillez recharger la page.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loan_id: parseInt(loanId),
          game_id: parseInt(gameId),
        }),
      });

      if (response.ok) {
        setMessage("Jeu rendu avec succès !");
        if (onReturn) onReturn();
      } else {
        setMessage("Erreur lors du retour");
      }
    } catch (err) {
      setMessage("Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  if (loading && loans.length === 0 && !message) {
    return (
      <div className="return-container">
        <p>Chargement des emprunts...</p>
      </div>
    );
  }

  return (
    <div className="return-container">
      <h2>Mes Emprunts en cours</h2>
      {message && <div className="info-message">{message}</div>}

      {loans.length === 0 ? (
        <p>Vous n'avez aucun jeu à rendre.</p>
      ) : (
        <ul className="loans-list">
          {loans.map((loan) => (
            <li key={loan.loan_id} className="loan-item">
              <div className="loan-info">
                <strong>{loan.game_title}</strong>
                <span className="loan-date">
                  Emprunté le : {loan.loan_date}
                </span>
                <span style={{ fontSize: "10px", color: "#ccc" }}>
                  ID: {loan.game_id}
                </span>
              </div>

              <button
                onClick={() => handleReturn(loan.loan_id, loan.game_id)}
                disabled={loading}
                className="btn-secondary"
              >
                Rendre
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ReturnGame;
