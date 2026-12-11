import { BrowserRouter, Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import Photos from "./pages/Photos";
import Events from "./pages/Events";
import Results from "./pages/Results";
import Voting from "./pages/Voting";
import AnneDrank from "./pages/AnneDrank";

import "./styles/global.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/events" element={<Events />} />
        <Route path="/results" element={<Results />} />
        <Route path="/voting" element={<Voting />} />
        <Route path="/anne-drank" element={<AnneDrank />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;