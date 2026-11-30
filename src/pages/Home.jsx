import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const [themes, setThemes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchThemes = async () => {
      const snapshot = await getDocs(collection(db, "themes"));

      const themeList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setThemes(themeList);
    };

    fetchThemes();
  }, []);

  return (
    <main className="home-container">
      <h2 className="home-title" aria-label="Theme">
        {"Theme".split("").map((char, i) => (
          <span
            key={i}
            className="pop-char"
            aria-hidden="true"
            style={{ "--d": `${i * 0.12}s` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </h2>

      <div className="home-theme-grid">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className="home-theme-card"
            onClick={() => navigate(`/themes/${theme.id}`)}
          >
            {/* Image */}
            <div className="home-theme-image-wrapper">
              {theme.imageUrl ? (
                <img
                  src={theme.imageUrl}
                  alt={theme.name}
                  className="home-theme-image"
                />
              ) : (
                <div className="home-theme-placeholder">Image</div>
              )}
            </div>

            {/* Theme Name */}
            <div className="home-theme-name">{theme.name}</div>
          </button>
        ))}
      </div>
    </main>
  );
}

export default Home;
