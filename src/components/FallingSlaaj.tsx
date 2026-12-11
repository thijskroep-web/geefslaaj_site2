import "../styles/fallingSlaaj.css";

const leaves = Array.from({ length: 12 });

export default function FallingSlaaj() {
  return (
    <div className="falling-slaaj" aria-hidden="true">
      {leaves.map((_, index) => (
        <span
          className={`slaaj-leaf slaaj-leaf-${index + 1}`}
          key={index}
        >
          🥬
        </span>
      ))}
    </div>
  );
}
