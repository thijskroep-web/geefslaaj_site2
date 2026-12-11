import catImage from "../assets/images/geefslaaj-kat.png";

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-overlay">

      <img src={catImage} alt="Geef Slaaj Kat" className="hero-cat" />

        <h1>GEEF SLAAJ</h1>

        <p>
          100 nummers.
          <br />
          Eén vriendengroep.
          <br />
          Ontelbaar veel herinneringen.
        </p>

        <div className="hero-buttons">
          <button>Top 100 2025</button>
          <button>Stemmen 2026</button>
        </div>

      </div>
    </section>
  );
}




import { useEffect, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

import { supabase } from "../supabaseClient";
import Navbar from "../components/Navbar";

import "../styles/voting.css";

type Song = {
  id: string | number;
  title: string;
  artist: string;
  image_url: string | null;
  preview_url: string | null;
};

type SavedVotingState = {
  name?: string;
  email?: string;
  limit?: number;
  ids?: Array<string | number>;
};

const quotes = [
  {
    text: "That's our handoek",
    author: "Thijs 2016",
    image: "https://i.imgur.com/1OM5FNn.jpeg",
  },
  {
    text: "Ik was net bezig met likken",
    author: "Haverkort 2016",
    image: "https://i.imgur.com/5MyVsxw.png",
  },
  {
    text: "Ik steel geen schoenen, ik steel alleen maar harten",
    author: "Dana 2025",
    image: "https://i.imgur.com/QUCMFoY.png",
  },
  {
    text: "Ja, ik kan echt wel alleen naar huis fietsen",
    author: "Leon 2015",
    image: "https://i.imgur.com/AkAcFQx.jpeg",
  },
  { text: "“Ik neuk vloeiend Duits”", 
    author: "Tim 2016", 
    image: "https://i.imgur.com/76kTeQ5.jpeg" 
  },
  {
    text: "Als de zon vijf duimen boven de vlierbes uitkomt, is het tijd",
    author: "Danny 2015",
    image: "https://i.imgur.com/rcc5L90.png",
  },
  {
    text: "Ik ben ook een warmbloedig animaal",
    author: "Pola 2025",
    image: "https://i.imgur.com/qklRtnr.png",
  },
  {
    text: "Ik heb helemaal geen tv, ik heb er wel twee",
    author: "Carsten 2014",
    image: "https://i.imgur.com/jnBr00W.png",
  },
  {
    text: "Er zit echt wel ketsbaar materiaal bij",
    author: "Timo 2025",
    image: "https://i.imgur.com/O6qTQ5l.jpeg",
  },
];

function createUuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (character) => {
      const randomValue = Math.floor(Math.random() * 16);
      const value =
        character === "x"
          ? randomValue
          : (randomValue & 0x3) | 0x8;

      return value.toString(16);
    },
  );
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export default function Voting() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [selections, setSelections] = useState<Song[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(100);

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [currentAudio, setCurrentAudio] =
    useState<HTMLAudioElement | null>(null);

  const [playingId, setPlayingId] =
    useState<string | number | null>(null);

  const [showPopup, setShowPopup] = useState(false);
  const [showShop, setShowShop] = useState(false);

  const [uuid, setUuid] = useState<string | null>(null);

  const [pendingIds, setPendingIds] = useState<
    Array<string | number>
  >([]);

  const quoteIndex = new Date().getDate() % quotes.length;
  const quote = quotes[quoteIndex];

  useEffect(() => {
    let storedUuid = localStorage.getItem("gs_uuid");

    if (!storedUuid) {
      storedUuid = createUuid();
      localStorage.setItem("gs_uuid", storedUuid);
    }

    setUuid(storedUuid);

    try {
      const storedState = localStorage.getItem(
        `gs_state_${storedUuid}`,
      );

      if (!storedState) {
        return;
      }

      const parsedState = JSON.parse(
        storedState,
      ) as SavedVotingState;

      if (parsedState.name) {
        setName(parsedState.name);
      }

      if (parsedState.email) {
        setEmail(parsedState.email);
      }

      if (parsedState.limit) {
        setLimit(Number(parsedState.limit) || 100);
      }

      if (Array.isArray(parsedState.ids)) {
        setPendingIds(parsedState.ids);
      }
    } catch (error) {
      console.warn("Opgeslagen stemlijst kon niet worden geladen.", error);
    }
  }, []);

  useEffect(() => {
    async function fetchSongs() {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("songs")
        .select("id,title,artist,image_url,preview_url");

      if (error) {
        console.error("Supabase-fout:", error);

        setSongs([]);
        setFilteredSongs([]);
        setLoadError(
          "De nummers konden niet worden geladen. Controleer Supabase en de tabel songs.",
        );
        setLoading(false);
        return;
      }

      const shuffledSongs = shuffleArray(
        (data ?? []) as Song[],
      );

      setSongs(shuffledSongs);
      setFilteredSongs(shuffledSongs);
      setLoading(false);
    }

    void fetchSongs();
  }, []);

  useEffect(() => {
    if (songs.length === 0 || pendingIds.length === 0) {
      return;
    }

    const songMap = new Map<string, Song>();

    songs.forEach((song) => {
      songMap.set(String(song.id), song);
    });

    const restoredSelections = pendingIds
      .map((id) => songMap.get(String(id)))
      .filter((song): song is Song => Boolean(song));

    setSelections(restoredSelections);
    setPendingIds([]);
  }, [songs, pendingIds]);

  useEffect(() => {
    if (!uuid) {
      return;
    }

    const savedState: SavedVotingState = {
      name,
      email,
      limit,
      ids: selections.map((song) => song.id),
    };

    try {
      localStorage.setItem(
        `gs_state_${uuid}`,
        JSON.stringify(savedState),
      );
    } catch (error) {
      console.warn("De stemlijst kon niet lokaal worden opgeslagen.", error);
    }
  }, [name, email, limit, selections, uuid]);

  useEffect(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      setFilteredSongs(songs);
      return;
    }

    setFilteredSongs(
      songs.filter((song) => {
        const title = song.title?.toLowerCase() ?? "";
        const artist = song.artist?.toLowerCase() ?? "";

        return (
          title.includes(normalizedQuery) ||
          artist.includes(normalizedQuery)
        );
      }),
    );
  }, [query, songs]);

  useEffect(() => {
    return () => {
      currentAudio?.pause();
    };
  }, [currentAudio]);

  function togglePreview(song: Song) {
    if (!song.preview_url) {
      return;
    }

    if (playingId === song.id) {
      currentAudio?.pause();

      if (currentAudio) {
        currentAudio.currentTime = 0;
      }

      setPlayingId(null);
      setCurrentAudio(null);
      return;
    }

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    const audio = new Audio(song.preview_url);

    audio.onended = () => {
      setPlayingId(null);
      setCurrentAudio(null);
    };

    audio
      .play()
      .then(() => {
        setPlayingId(song.id);
        setCurrentAudio(audio);
      })
      .catch((error) => {
        console.warn("De preview kon niet worden afgespeeld.", error);
      });
  }

  function addSong(song: Song) {
    const alreadySelected = selections.some(
      (selectedSong) => selectedSong.id === song.id,
    );

    if (alreadySelected) {
      return;
    }

    if (selections.length >= limit) {
      window.alert(`Je mag maximaal ${limit} nummers kiezen.`);
      return;
    }

    setSelections((currentSelections) => [
      ...currentSelections,
      song,
    ]);
  }

  function removeSong(index: number) {
    setSelections((currentSelections) =>
      currentSelections.filter(
        (_, selectionIndex) => selectionIndex !== index,
      ),
    );
  }

  function handleLimitChange(newLimit: number) {
    setLimit(newLimit);

    setSelections((currentSelections) =>
      currentSelections.slice(0, newLimit),
    );
  }

  function handleDragEnd(result: {
    source: { index: number };
    destination?: { index: number } | null;
  }) {
    if (!result.destination) {
      return;
    }

    const reorderedSelections = [...selections];

    const [movedSong] = reorderedSelections.splice(
      result.source.index,
      1,
    );

    reorderedSelections.splice(
      result.destination.index,
      0,
      movedSong,
    );

    setSelections(reorderedSelections);
  }

  async function logPopupClick() {
    const { error } = await supabase
      .from("popup_clicks")
      .insert([{ name: name.trim() || "Onbekend" }]);

    if (error) {
      console.warn("Popupklik kon niet worden opgeslagen.", error);
    }
  }

  function openPopup() {
    setShowPopup(true);
    void logPopupClick();
  }

  async function handleSubmit() {
    if (!name.trim()) {
      window.alert("Vul je naam in voordat je stemt.");
      return;
    }

    if (selections.length === 0) {
      window.alert("Kies minimaal één nummer voordat je stemt.");
      return;
    }

    const formattedSelections = selections.map(
      (song, index) => ({
        rank: index + 1,
        id: song.id,
        title: song.title,
        artist: song.artist,
      }),
    );

    const { error } = await supabase.from("votes").insert([
      {
        name: name.trim(),
        email: email.trim(),
        selections: formattedSelections,
      },
    ]);

    if (error) {
      window.alert(`Er ging iets mis: ${error.message}`);
      return;
    }

    if (uuid) {
      localStorage.removeItem(`gs_state_${uuid}`);
    }

    currentAudio?.pause();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="voting-page">
        <Navbar />

        <div className="voting-container">
          <div className="thankyou">
            <h2>Bedankt voor je stem, {name}! 💚</h2>
            <p>Je stem is opgeslagen.</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="voting-page">
      <Navbar />

      <div className="voting-container">
        <header className="voting-header">
          <h1>Geef Slaaj Top 100</h1>

          <div className="controls">
            <input
              type="text"
              placeholder="Naam"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <input
              type="email"
              placeholder="E-mail, optioneel"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <label className="limit">
              Max keuze:
              <select
                value={limit}
                onChange={(event) =>
                  handleLimitChange(Number(event.target.value))
                }
              >
                <option value={30}>30</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
          </div>
        </header>

        <div className="banner-layout">
          <aside className="side-banner left-banner">
            <div className="ad-content quote-banner">
              <div className="dancing-slaaj">🥬</div>

              <h3>Quote van de dag</h3>

              <img
                src={quote.image}
                alt=""
                className="quote-img"
              />

              <p className="quote-text">“{quote.text}”</p>
              <p className="quote-author">– {quote.author}</p>

              <button
                className="mystery-btn"
                type="button"
                onClick={openPopup}
                aria-label="Open verrassing"
              >
                ?
              </button>
            </div>
          </aside>

          <section className="layout">
            <section className="left">
              <div className="searchbar">
                <input
                  type="text"
                  placeholder="Zoek op titel of artiest..."
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                />

                <div className="resultcount">
                  {filteredSongs.length} nummers
                </div>
              </div>

              <div className="songlist" role="list">
                {loading && (
                  <div className="empty">
                    Nummers worden geladen...
                  </div>
                )}

                {!loading && loadError && (
                  <div className="empty">{loadError}</div>
                )}

                {!loading &&
                  !loadError &&
                  filteredSongs.length === 0 && (
                    <div className="empty">
                      Geen nummers gevonden.
                    </div>
                  )}

                {filteredSongs.map((song) => {
                  const isSelected = selections.some(
                    (selectedSong) =>
                      selectedSong.id === song.id,
                  );

                  const isPlaying = playingId === song.id;

                  return (
                    <article
                      key={song.id}
                      className="song-card"
                      role="listitem"
                    >
                      <img
                        src={
                          song.image_url ||
                          "https://via.placeholder.com/300x300?text=Geen+afbeelding"
                        }
                        alt=""
                        className={`cover ${
                          isPlaying ? "playing" : ""
                        }`}
                      />

                      <div className="info">
                        <div className="title">
                          {song.title}
                        </div>

                        <div className="artist">
                          {song.artist}
                        </div>

                        {song.preview_url && (
                          <div className="preview-control">
                            <button
                              type="button"
                              className={`play-btn ${
                                isPlaying ? "playing" : ""
                              }`}
                              aria-pressed={isPlaying}
                              onClick={() =>
                                togglePreview(song)
                              }
                            >
                              {isPlaying
                                ? "⏸ Pauzeren"
                                : "▶ Preview"}
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isSelected}
                        className={
                          isSelected
                            ? "btn disabled"
                            : "btn"
                        }
                        onClick={() => addSong(song)}
                      >
                        {isSelected
                          ? "✓ Geselecteerd"
                          : "Selecteer"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className="right">
              <h2>
                Jouw Toplijst ({selections.length}/{limit})
              </h2>

              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="toplist">
                  {(provided) => (
                    <div
                      className="selectedlist"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      {selections.length === 0 && (
                        <div className="empty">
                          Nog geen nummers gekozen.
                        </div>
                      )}

                      {selections.map((song, index) => (
                        <Draggable
                          key={String(song.id)}
                          draggableId={String(song.id)}
                          index={index}
                        >
                          {(draggableProvided) => (
                            <div
                              className="selected"
                              ref={
                                draggableProvided.innerRef
                              }
                              {...draggableProvided.draggableProps}
                              {...draggableProvided.dragHandleProps}
                            >
                              <div className="pos">
                                {index + 1}.
                              </div>

                              <div className="info">
                                <div className="title">
                                  {song.title}
                                </div>

                                <div className="artist">
                                  {song.artist}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeSong(index)
                                }
                                aria-label={`Verwijder ${song.title}`}
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>

              <div className="submit-row">
                <button
                  type="button"
                  className="submit-btn"
                  onClick={() => void handleSubmit()}
                >
                  Stemmen insturen
                </button>
              </div>
            </aside>
          </section>

          <aside className="side-banner right-banner">
            <div className="ad-content animation-banner">
              <div className="dancing-cat">🐱</div>

              <h3>Geef Slaaj 2016–2026</h3>

              <p>
                De beste slaajpokkoes van het afgelopen
                decennium!
              </p>
            </div>

            <img
              src="https://i.imgur.com/Jn0km69.png"
              alt="Bekijk de collectie"
              className="clickable-collection-img"
              onClick={() => setShowShop(true)}
            />
          </aside>
        </div>
      </div>

      {showPopup && (
        <div
          className="popup-overlay"
          role="presentation"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="popup-window"
            role="dialog"
            aria-modal="true"
            aria-label="Verrassing"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Trek een bak!</h2>

            <img
              src="https://i.imgur.com/AZxrTGM.jpeg"
              alt=""
              className="popup-img"
            />

            <button
              type="button"
              className="close-popup"
              onClick={() => setShowPopup(false)}
            >
              Sluiten
            </button>
          </div>
        </div>
      )}

      {showShop && (
        <div
          className="popup-overlay"
          role="presentation"
          onClick={() => setShowShop(false)}
        >
          <div
            className="popup-window shop"
            role="dialog"
            aria-modal="true"
            aria-label="Nieuwe collectie"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Neue Kollektion</h2>

            <div className="shop-grid">
              <div className="shop-item">
                <img
                  src="https://i.imgur.com/6qIfIYz.png"
                  alt="Collectie-item 1"
                />
              </div>

              <div className="shop-item">
                <img
                  src="https://i.imgur.com/6e8s94t.png"
                  alt="Collectie-item 2"
                />
              </div>
            </div>

            <p className="shop-footer">
              Heute billig, morgen teuer.
            </p>

            <button
              type="button"
              className="close-popup"
              onClick={() => setShowShop(false)}
            >
              Sluiten
            </button>
          </div>
        </div>
      )}
    </main>
  );
}