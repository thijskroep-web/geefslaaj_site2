import "../styles/underWorld.css";
import MascotCat from "./MascotCat";
import { useNavigate } from "react-router-dom";


export default function UnderWorld() {
  const navigate = useNavigate();
  return (
    <section className="under-world">
      <div className="world-scene">
        
        <img src="https://imgur.com/TZCP8GP.png" alt="Underworld" className="world-map" /> 

        <div className="stage-zone">
          <div className="stage-light light-1"></div>
          <div className="stage-light light-2"></div>
          <div className="stage-light light-3"></div>
          <div className="stage-light light-4"></div>
        </div>
          <div
              className="photobooth-zone"
              onClick={() => navigate("/photos")}
          >
          <div className="camera-flash"></div>
        </div>
        <div className="biergarten-zone">
            <div className="beer-cheers">
          🍺🍺
         </div>
        </div>
        
        <MascotCat />
      </div>
    </section>
  );
}