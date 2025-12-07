import { useState, useEffect } from "react";
import Auth from "./components/Auth";
import GamesList from "./components/GamesList";
import ReturnGame from "./components/ReturnGame";
import AddGame from "./components/AddGame";
import "./styles/library.css";

function App() {
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState("");
  const [refreshGames, setRefreshGames] = useState(0);

  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const storedUserId = localStorage.getItem("user_id");
    const storedUserName = localStorage.getItem("user_name");

    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark") {
      setDarkMode(true);
    }

    if (storedUserId) setUserId(parseInt(storedUserId));
    if (storedUserName) setUserName(storedUserName);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };
  // -----------------------------------------------------------

  const handleLogin = (id, name) => {
    setUserId(id);
    setUserName(name);
  };

  const handleLogout = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    setUserId(null);
    setUserName("");
  };

  const handleRefresh = () => {
    setRefreshGames((prev) => prev + 1);
  };

  if (!userId) {
    return <Auth onLogin={handleLogin} />;
  }

  const isAdmin = userId === 1;

  return (
    <div className="app-container">
      <header className="header">
        <h1>Bibliothèque de Jeux</h1>
        <div className="header-info">
          {}
          <button
            onClick={toggleTheme}
            style={{
              fontSize: "1.2rem",
              background: "transparent",
              border: "none",
            }}
            title="Changer de thème"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
          {}

          <span className="user-info">
            {isAdmin ? "Administrateur" : `Bonjour, ${userName}`}
          </span>
          <button onClick={handleLogout} className="btn-secondary">
            Déconnexion
          </button>
        </div>
      </header>

      <div className="main-layout">
        <div className="left-panel">
          <GamesList
            userId={userId}
            isAdmin={isAdmin}
            refreshTrigger={refreshGames}
            onAction={handleRefresh}
          />
        </div>

        <div className="right-panel">
          {isAdmin ? (
            <AddGame userId={userId} onGameAdded={handleRefresh} />
          ) : (
            <ReturnGame
              userId={userId}
              onReturn={handleRefresh}
              refreshTrigger={refreshGames}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
