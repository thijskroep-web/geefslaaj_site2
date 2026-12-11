import "../styles/upperWorld.css";

const photo1 = "https://i.imgur.com/Q5ANELC.jpeg";
const photo2 = "https://i.imgur.com/Z37JPw3.jpeg";
const photo3 = "https://i.imgur.com/MbLUC5t.jpeg";
const photo4 = "https://i.imgur.com/ejMlVGA.jpeg";

export default function UpperWorld() {
  return (
    <section className="upper-world">

      <div className="hero-layer"></div>

      <div className="floating-photos">
      <img src={photo1} alt="photo-1" className="floating-photo photo-1" />
      <img src={photo2} alt="photo-2" className="floating-photo photo-2" />
      <img src={photo3} alt="photo-3" className="floating-photo photo-3" />
      <img src={photo4} alt="photo-4" className="floating-photo photo-4" />
      </div>

      <div className="hero-content">
        <h1>GEEF SLAAJ</h1>

        <p>
          100 nummers.
          <br />
          100 herinneringen.
          <br />
          1 lijst.
        </p>
      </div>

      <div className="scroll-content">

        <div className="quote">
          Sinds 2013.
        </div>

        <div className="quote">
          Muziek. Vrienden. Sla.
        </div>

        <div className="quote enter-festival">
          BETREED HET TERREIN
        </div>

      </div>

    </section>
  );
}