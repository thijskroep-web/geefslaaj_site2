import { useState } from "react";
import "../styles/drunkCat.css";

export default function DrunkCat() {
  const [isSipping, setIsSipping] = useState(false);

  function handleCatClick() {
    setIsSipping(true);

    window.setTimeout(() => {
      setIsSipping(false);
    }, 1400);
  }

  return (
    <button
      className={`drunk-cat ${isSipping ? "is-sipping" : ""}`}
      onClick={handleCatClick}
      aria-label="Geef Slaaj kat"
      type="button"
    >
      <span className="cat-bubble">
        {isSipping ? "Hik... proost!" : "klik mij"}
      </span>

      <svg
        className="cat-svg"
        viewBox="0 0 220 170"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className="cat-wobble">
          <ellipse
            className="cat-shadow"
            cx="110"
            cy="145"
            rx="58"
            ry="10"
          />

          <g className="cat-tail">
            <path
              d="M155 94 C190 72, 195 118, 170 121"
              fill="none"
              stroke="#f4bc42"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M155 94 C190 72, 195 118, 170 121"
              fill="none"
              stroke="#101010"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>

          <ellipse
            className="cat-body"
            cx="105"
            cy="100"
            rx="58"
            ry="38"
          />

          <g className="cat-leg leg-one">
            <path d="M72 126 L60 150" />
          </g>

          <g className="cat-leg leg-two">
            <path d="M95 129 L92 153" />
          </g>

          <g className="cat-leg leg-three">
            <path d="M122 128 L130 153" />
          </g>

          <g className="cat-leg leg-four">
            <path d="M145 124 L158 148" />
          </g>

          <g className="cat-head">
            <path
              d="M58 58 L70 30 L83 58"
              className="cat-ear"
            />
            <path
              d="M115 58 L130 30 L138 64"
              className="cat-ear"
            />

            <circle
              className="cat-face"
              cx="96"
              cy="67"
              r="42"
            />

            <circle cx="82" cy="62" r="5" className="cat-eye" />
            <circle cx="111" cy="62" r="5" className="cat-eye sleepy-eye" />

            <path
              d="M94 73 L100 78 L106 73"
              fill="none"
              stroke="#101010"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M74 78 C55 74, 49 69, 42 63"
              className="cat-whisker"
            />
            <path
              d="M75 86 C55 86, 49 88, 39 93"
              className="cat-whisker"
            />
            <path
              d="M118 78 C139 74, 144 68, 151 62"
              className="cat-whisker"
            />
            <path
              d="M118 86 C139 86, 145 89, 155 94"
              className="cat-whisker"
            />
          </g>

          <g className="cat-bottle">
            <rect
              x="142"
              y="55"
              width="18"
              height="46"
              rx="5"
              className="bottle-body"
            />
            <rect
              x="146"
              y="41"
              width="10"
              height="20"
              rx="3"
              className="bottle-neck"
            />
            <circle
              cx="151"
              cy="77"
              r="7"
              className="bottle-label"
            />
          </g>

          <g className="cat-arm">
            <path d="M132 88 C145 82, 151 80, 157 78" />
          </g>
        </g>
      </svg>
    </button>
  );
}



.mascot-cat {
  position: absolute;
  left: -220px;
  bottom: 28px;
  width: 180px;
  z-index: 2500;

  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;

  animation: mascotWalkAcross 28s linear infinite;
}

.mascot-cat-image {
  width: 100%;
  height: auto;
  display: block;

  transform-origin: 50% 85%;

  animation:
    mascotStep 0.48s ease-in-out infinite alternate,
    mascotDrunkWobble 1.8s ease-in-out infinite;
}

.mascot-cat:hover .mascot-cat-image {
  filter: drop-shadow(0 0 18px rgba(244, 188, 66, 0.75));
}

.mascot-cat.is-drinking {
  animation-play-state: paused;
}

.mascot-cat.is-drinking .mascot-cat-image {
  animation: mascotDrink 1.4s ease-in-out;
}

.mascot-bubble {
  position: absolute;
  left: 30px;
  top: -34px;

  padding: 8px 12px;
  border-radius: 999px;

  background: #f8f2e6;
  color: #101010;

  font-size: 0.75rem;
  font-weight: 900;
  white-space: nowrap;

  opacity: 0;
  transform: translateY(8px) rotate(-5deg);
  transition: 0.25s ease;

  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
}

.mascot-cat:hover .mascot-bubble,
.mascot-cat.is-drinking .mascot-bubble {
  opacity: 1;
  transform: translateY(0) rotate(-5deg);
}

@keyframes mascotWalkAcross {

  0% {
    transform:
      translateX(calc(100vw + 260px))
      translateY(100px)
      rotate(-2deg);
  }

  20% {
    transform:
      translateX(80vw)
      translateY(70px)
      rotate(3deg);
  }

  40% {
    transform:
      translateX(60vw)
      translateY(40px)
      rotate(-4deg);
  }

  60% {
    transform:
      translateX(40vw)
      translateY(10px)
      rotate(4deg);
  }

  80% {
    transform:
      translateX(20vw)
      translateY(-30px)
      rotate(-3deg);
  }

  100% {
    transform:
      translateX(-260px)
      translateY(-150px)
      rotate(-2deg);
  }
}

@keyframes mascotStep {
  0% {
    transform: translateY(0) scaleX(1) rotate(-1deg);
  }

  100% {
    transform: translateY(-7px) scaleX(1.02) rotate(1deg);
  }
}

@keyframes mascotDrunkWobble {
  0% {
    filter: saturate(1);
  }

  25% {
    transform: rotate(-2deg);
  }

  50% {
    transform: rotate(3deg);
  }

  75% {
    transform: rotate(-1deg);
  }

  100% {
    filter: saturate(1.08);
  }
}

@keyframes mascotDrink {
  0% {
    transform: rotate(0deg) translateY(0) scale(1);
  }

  25% {
    transform: rotate(-8deg) translateY(-8px) scale(1.03);
  }

  45% {
    transform: rotate(-14deg) translateY(-12px) scale(1.04);
  }

  70% {
    transform: rotate(-14deg) translateY(-12px) scale(1.04);
  }

  100% {
    transform: rotate(0deg) translateY(0) scale(1);
  }
}

@media (max-width: 700px) {
  .mascot-cat {
    width: 130px;
    bottom: 18px;
  }

  .mascot-bubble {
    font-size: 0.65rem;
    left: 12px;
  }
}
