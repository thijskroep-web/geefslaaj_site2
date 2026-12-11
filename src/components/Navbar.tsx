import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-logo">
        GEEF SLAAJ
      </NavLink>

      <ul className="nav-links">
        <li>
          <NavLink to="/results">Top 100</NavLink>
        </li>

        <li>
          <NavLink to="/voting">Stemmen</NavLink>
        </li>

        <li>
          <NavLink to="/events">Agenda</NavLink>
        </li>

        <li>
          <NavLink to="/photos">Foto's</NavLink>
        </li>

        <li>
          <NavLink to="/anne-drank">Anne Drank</NavLink>
        </li>
      </ul>
    </nav>
  );
}
