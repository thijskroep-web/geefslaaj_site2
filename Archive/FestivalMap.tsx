import "../styles/festivalMap.css";

export default function FestivalMap() {
  return (
    <section className="festival-section">
      <div className="festival-map">

        <div className="map-zone stage-zone">
        <div className="stage-glow"></div>

          <div className="beam beam1"></div>
          <div className="beam beam2"></div>
          <div className="beam beam3"></div>
          <div className="beam beam4"></div>
        </div>

        <div className="map-zone photo-zone">
          <div className="photo-effect"></div>
        </div>

        <div className="map-zone vote-zone">
          <div className="vote-effect"></div>
        </div>

        <div className="map-zone beer-zone">
          <div className="beer-effect"></div>
        </div>


      </div>
    </section>
  );
}