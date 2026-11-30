import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Image as ImageIcon } from "lucide-react";
import Loader from "../components/common/loader";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import EmptyState from "../components/common/EmptyState";
import "./Themes.css";

function Themes() {
  const navigate = useNavigate();
  const { themeId } = useParams();

  const [theme, setTheme] = useState(null);
  const [subThemes, setSubThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const hasSubThemes = subThemes.length > 0;

  useEffect(() => {
    const fetchSubThemes = async () => {
      const themeSnap = await getDoc(doc(db, "themes", themeId));
      if (themeSnap.exists()) {
        setTheme({ id: themeSnap.id, ...themeSnap.data() });
      }
      const subThemeQuery = query(
        collection(db, "subThemes"),
        where("themeId", "==", themeId),
      );
      const subThemeSnap = await getDocs(subThemeQuery);
      const subThemeList = subThemeSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSubThemes(subThemeList);
      setLoading(false);
    };

    fetchSubThemes();
  }, [themeId]);
  if (loading) {
    return (
      <div className="transition-opacity duration-500 opacity-100">
        <Loader />
      </div>
    );
  }
  return (
    <main className="themes-container">
      {/* Header */}
      <div className="themes-header">
        <button
          type="button"
          onClick={() => navigate("/home")}
          className="themes-back-btn"
        >
          <ChevronLeft size={32} />
        </button>

        <h1 className="themes-title">{theme?.name || "Theme"}</h1>
      </div>

      {/* Grid */}
      {!hasSubThemes ? (
        <EmptyState
          title="No sub themes found"
          message="There are no sub themes available for this theme yet."
        />
      ) : (
        <div className="subtheme-grid">
          {subThemes.map((subTheme) => (
            <button
              key={subTheme.id}
              type="button"
              onClick={() =>
                navigate(`/themes/${themeId}/subthemes/${subTheme.id}`)
              }
              className="subtheme-card"
            >
              {/* Card Image */}
              <div className="subtheme-image-wrapper">
                {subTheme.imageUrl ? (
                  <img
                    src={subTheme.imageUrl}
                    alt={subTheme.name}
                    className="subtheme-image"
                  />
                ) : (
                  <div className="subtheme-image-placeholder">
                    <ImageIcon size={40} />
                  </div>
                )}
              </div>

              {/* Card Name */}
              <div className="subtheme-card-name">{subTheme.name}</div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}

export default Themes;
