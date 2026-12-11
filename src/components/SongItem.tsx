// src/components/SongItem.tsx
import { useEffect, useState } from "react";

/* 🔊 Gedeelde audio player */
let globalAudio: HTMLAudioElement | null = null;
let currentPreview: string | null = null;
let setGlobalPlaying: ((v: boolean) => void) | null = null;

type Props = {
  rank: number;
  title: string;
  artist: string;
  image?: string | null;
  preview?: string | null;
  points: number;
  appearances: number;

  // 🔥 NIEUW
  change?: {
    type: "up" | "down" | "same" | "new";
    value?: number;
  };
};

export default function SongItem({
  rank,
  title,
  artist,
  image,
  preview,
  points,
  appearances,
  change, // 🔥 BELANGRIJK
}: Props) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (setGlobalPlaying !== setPlaying) {
      setPlaying(false);
    }
  }, []);

  function togglePreview() {
    if (!preview) return;

    if (globalAudio && currentPreview === preview) {
      globalAudio.pause();
      globalAudio.currentTime = 0;
      setPlaying(false);
      currentPreview = null;
      return;
    }

    if (globalAudio) {
      globalAudio.pause();
      globalAudio.currentTime = 0;
    }

    if (setGlobalPlaying) setGlobalPlaying(false);

    globalAudio = new Audio(preview);
    currentPreview = preview;
    setGlobalPlaying = setPlaying;

    globalAudio.onended = () => {
      setPlaying(false);
      currentPreview = null;
    };

    globalAudio.play().then(() => setPlaying(true)).catch(() => {});
  }

  const medal =
    rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;

  return (
    <div className={`result-row ${rank <= 3 ? "top-rank" : ""}`}>
      
      {/* 🔥 NIEUWE RANK BOX */}
      <div className="rank-box">
        <div className="rank">{medal ?? rank}</div>

        {change?.type === "up" && (
          <div className="change up">+{change.value}</div>
        )}
        {change?.type === "down" && (
          <div className="change down">-{change.value}</div>
        )}
        {change?.type === "same" && (
          <div className="change same">–</div>
        )}
        {change?.type === "new" && (
          <div className="change new">NIEUW</div>
        )}
      </div>

      {/* Cover */}
      <img
        className="result-cover"
        src={image || "https://via.placeholder.com/120?text=Geen+cover"}
        alt={title}
        loading="lazy"
      />

      {/* Info */}
      <div className="result-meta">
        <div className="result-title">{title}</div>
        <div className="result-artist">{artist}</div>

        <div className="result-stats">
          <span>⭐ {points} punten</span>
          <span>• 🗳️ {appearances} stemmen</span>
        </div>
      </div>

      {/* Actions */}
      <div className="result-actions">
        {preview ? (
          <button
            className={`btn preview-btn ${playing ? "playing" : ""}`}
            onClick={togglePreview}
          >
            {playing ? "⏸ Pauzeer" : "▶ Preview"}
          </button>
        ) : (
          <button className="btn disabled" disabled>
            Geen preview
          </button>
        )}
      </div>
    </div>
  );
}