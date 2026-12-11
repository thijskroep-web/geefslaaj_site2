import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import MascotCat from "../components/MascotCat";
import HomeFloatingPhotos from "../components/HomeFloatingPhotos";
import FallingSlaaj from "../components/FallingSlaaj";

export default function Home() {
  return (
    <main className="home-page">
      <Navbar />

      <section className="hero-section">
        <div className="hero-overlay" />

        <FallingSlaaj />

        <HomeFloatingPhotos />

        <div className="hero-content">
          <p className="hero-eyebrow">Welkom bij</p>

          <h1>GEEF SLAAJ</h1>

          <p className="hero-description">
            Muziek, legendarische weekenden en herinneringen die soms wat
            waziger zijn dan de foto's.
          </p>

          <div className="hero-buttons">
            <Link
              to="/voting"
              className="button button-primary"
            >
              🗳️ De stembussen zijn geopend!
            </Link>
          </div>
        </div>

        <MascotCat />
      </section>
    </main>
  );
}