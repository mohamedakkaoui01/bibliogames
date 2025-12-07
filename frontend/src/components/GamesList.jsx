import { useState, useEffect } from "react";

const API_URL = "http://127.0.0.1:18080";

function GamesList({ userId, isAdmin, onAction, refreshTrigger }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingGame, setEditingGame] = useState(null);

  // --- CHARGEMENT DES DONNÉES ---
  const fetchGames = async (isBackgroundRefresh = false) => {
    if (!isBackgroundRefresh) setLoading(true);
    try {
      const response = await fetch(`${API_URL}/games`);
      if (response.ok) {
        const data = await response.json();
        setGames(data.games);
      }
    } catch (err) {
      setMessage("Erreur de chargement des jeux");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isBackground = refreshTrigger > 0;
    fetchGames(isBackground);
  }, [refreshTrigger]);

  // --- ACTIONS UTILISATEUR ---
  const handleLoan = async (gameId) => {
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/loan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, game_id: gameId }),
      });

      if (response.ok) {
        setMessage("Jeu emprunté avec succès !");
        if (onAction) onAction();
      } else {
        const errorText = await response.text();
        setMessage("Erreur : " + errorText);
      }
    } catch (err) {
      setMessage("Erreur serveur");
    }
  };

  // --- ACTIONS ADMIN (SUPPRESSION) ---
  const handleDelete = async (gameId) => {
    if (!window.confirm("Supprimer ce jeu ?")) return;
    try {
      const response = await fetch(`${API_URL}/games/${gameId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_id: userId }),
      });
      if (response.ok) {
        setMessage("Jeu supprimé !");
        if (onAction) onAction();
      } else {
        setMessage("Erreur : Impossible de supprimer (emprunts en cours ?)");
      }
    } catch (err) {
      setMessage("Erreur serveur");
    }
  };

  // --- ACTIONS ADMIN (EDITION) ---
  const startEdit = (game) => setEditingGame({ ...game });
  const cancelEdit = () => setEditingGame(null);

  const saveEdit = async () => {
    try {
      const response = await fetch(`${API_URL}/games/${editingGame.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editingGame.title,
          quantity: parseInt(editingGame.quantity),
          image: editingGame.image,
          admin_id: userId,
        }),
      });

      if (response.ok) {
        setMessage("Jeu modifié avec succès !");
        setEditingGame(null);
        if (onAction) onAction();
      } else {
        setMessage("Erreur lors de la modification");
      }
    } catch (err) {
      setMessage("Erreur serveur");
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="games-container">
      <h2>Catalogue de Jeux</h2>
      {message && <div className="info-message">{message}</div>}

      <div className="games-grid">
        {games.length === 0 ? (
          <p>Aucun jeu disponible</p>
        ) : (
          games.map((game) => (
            <div key={game.id} className="game-card">
              {editingGame && editingGame.id === game.id ? (
                /* --- MODE ÉDITION --- */
                <div className="edit-form">
                  <input
                    type="text"
                    value={editingGame.title}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, title: e.target.value })
                    }
                    placeholder="Titre"
                  />
                  <input
                    type="text"
                    value={editingGame.image}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, image: e.target.value })
                    }
                    placeholder="URL Image"
                  />
                  <input
                    type="number"
                    value={editingGame.quantity}
                    onChange={(e) =>
                      setEditingGame({
                        ...editingGame,
                        quantity: e.target.value,
                      })
                    }
                    placeholder="Quantité"
                  />
                  <div className="edit-actions">
                    <button onClick={saveEdit} className="btn-primary">
                      Sauver
                    </button>
                    <button onClick={cancelEdit} className="btn-secondary">
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                /* --- MODE AFFICHAGE --- */
                <>
                  <img
                    src={game.image}
                    alt={game.title}
                    className="game-image"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/150";
                    }}
                  />
                  <h3>{game.title}</h3>
                  <p className="quantity">
                    Stock: <strong>{game.quantity}</strong>
                  </p>

                  {isAdmin ? (
                    <div className="admin-actions">
                      <button
                        onClick={() => startEdit(game)}
                        className="btn-secondary"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(game.id)}
                        className="btn-danger"
                      >
                        Suppr
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleLoan(game.id)}
                      disabled={game.quantity === 0}
                      className={
                        game.quantity > 0 ? "btn-primary" : "btn-disabled"
                      }
                    >
                      {game.quantity > 0 ? "Emprunter" : "Indisponible"}
                    </button>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default GamesList;
