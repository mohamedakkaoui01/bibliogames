import { useState } from "react";

const API_URL = "http://127.0.0.1:18080";

function AddGame({ userId, onGameAdded }) {
  const [title, setTitle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/games`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          quantity: parseInt(quantity),
          image: image,
          admin_id: userId,
        }),
      });

      if (response.status === 201) {
        setMessage("Jeu ajouté avec succès !");
        setTitle("");
        setQuantity("");
        setImage("");
        if (onGameAdded) onGameAdded();
      } else if (response.status === 403) {
        setMessage("Accès refusé : vous devez être administrateur");
      } else {
        setMessage("Erreur lors de l'ajout du jeu");
      }
    } catch (err) {
      setMessage("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-game-container">
      <h2>Ajouter un Jeu (Admin)</h2>

      <form onSubmit={handleSubmit} className="add-game-form">
        <div className="form-group">
          <label htmlFor="title">Titre du jeu</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* NOUVEAU CHAMP IMAGE */}
        <div className="form-group">
          <label htmlFor="image">URL de l'image</label>
          <input
            type="text"
            id="image"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="http://..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="quantity">Quantité</label>
          <input
            type="number"
            id="quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            min="1"
          />
        </div>

        {message && (
          <div
            className={
              message.includes("succès") ? "success-message" : "error-message"
            }
          >
            {message}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Ajout en cours..." : "Ajouter le jeu"}
        </button>
      </form>
    </div>
  );
}

export default AddGame;
