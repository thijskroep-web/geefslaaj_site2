import { useState } from "react";
import mascotCat from "../assets/images/geefslaaj-mascot.png";
import "../styles/mascotCat.css";

export default function MascotCat() {
  const [isDrinking, setIsDrinking] = useState(false);

  function handleClick() {
    setIsDrinking(true);

    window.setTimeout(() => {
      setIsDrinking(false);
    }, 1400);
  }

  return (
    <button
      className={`mascot-cat ${isDrinking ? "is-drinking" : ""}`}
      onClick={handleClick}
      type="button"
      aria-label="Geef Slaaj kat neemt een slok Branik"
    >
      <span className="mascot-bubble">
        {isDrinking ? "Hik... proost!" : "klik voor een slok"}
      </span>

      <img src={mascotCat} alt="Geef Slaaj Kat" className="mascot-cat-image" />
    </button>
  );
}