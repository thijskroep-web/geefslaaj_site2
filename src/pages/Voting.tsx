import { useEffect, useRef, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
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
  deezer_id: number | null;
};

type SavedVotingState = {
  name?: string;
  email?: string;
  ids?: Array<string | number>;
};

const MAX_SELECTIONS = 100;
const VOTING_YEAR = 2026;

const quotes = [
  {
    text: "“That's our handoek”",
    author: "Thijs 2016",
    image: "https://i.imgur.com/1OM5FNn.jpeg",
  },
  {
    text: "“Toen jij zei slaap lekker was ik nog aan 't likken”",
    author: "Haverkort 2016",
    image: "https://i.imgur.com/5MyVsxw.png",
  },
  {
    text: "“Ik steel geen schoenen, ik steel alleen maar harten”",
    author: "Dana 2025",
    image: "https://i.imgur.com/QUCMFoY.png",
  },
  {
    text: "“Je wordt hier gewoon progressief in je kontje geneukt”",
    author: "Hamel 2025",
    image: "https://i.imgur.com/8Iyhf3W.jpeg",
  },
  {
    text: "“Ja ik kan ècht wel alleen naar huis fietsen”",
    author: "Leon 2015",
    image: "https://i.imgur.com/AkAcFQx.jpeg",
  },
  {
    text: "“Ik neuk vloeiend Duits”",
    author: "Tim 2016",
    image: "https://i.imgur.com/76kTeQ5.jpeg",
  },
  {
    text: "“Als de zon vijf duimen boven de vlierbes uitkomt en de haan hinnikt, is het tijd om ginder te gaan”",
    author: "Danny 2015",
    image: "https://i.imgur.com/rcc5L90.png",
  },
  {
    text: "“Ik ben ook een warmbloedig animaal”",
    author: "Pola 2025",
    image: "https://i.imgur.com/qklRtnr.png",
  },
  {
    text: "“Ik heb helemaal geen tv, ik heb er wel twee”",
    author: "Carsten 2014",
    image: "https://i.imgur.com/jnBr00W.png",
  },
  {
    text: "“Er zit echt wel ketsbaar materiaal bij”",
    author: "Timo 2025",
    image: "https://i.imgur.com/O6qTQ5l.jpeg",
  },
  {
    text: "“We kunnen echt wel met z'n allen in een kleine Sophie”",
    author: "Thijs 2020",
    image: "https://i.imgur.com/1OM5FNn.jpeg",
  },
  {
    text: "“Limburg is een beetje het Glanerbrug van Nederland”",
    author: "Haverkort 2021",
    image: "https://i.imgur.com/5MyVsxw.png",
  },
  {
    text: "“Ik ben net lijm”",
    author: "Dana 2022",
    image: "https://i.imgur.com/QUCMFoY.png",
  },
  {
    text: "“Ah nee dat heb ik sowieso niet gedaan, want daar weet ik niks meer vanaf”",
    author: "Hamel 2020",
    image: "https://i.imgur.com/8Iyhf3W.jpeg",
  },
  {
    text: "“Die Warmtepompen, die vind ik echt geil”",
    author: "Leon 2023",
    image: "https://i.imgur.com/AkAcFQx.jpeg",
  },
  {
    text: "“Had ik maar een uwe”",
    author: "Tim 2022",
    image: "https://i.imgur.com/76kTeQ5.jpeg",
  },
  {
    text: "“Als het kan schommelen, kan het ook wippen”",
    author: "Danny 2020",
    image: "https://i.imgur.com/rcc5L90.png",
  },
  {
    text: "“Wc zo koud ik poep met trui aan”",
    author: "Pola 2025",
    image: "https://i.imgur.com/xuWUHxF.jpeg",
  },
  {
    text: "“Als ik als chick was geboren, zou ik me toch een dikke pot zijn”",
    author: "Carsten 2022",
    image: "https://i.imgur.com/jnBr00W.png",
  },
  {
    text: "“Volgens Knor wereldgerechten ben ik ook een gezin van 3”",
    author: "Timo 2020",
    image: "https://i.imgur.com/O6qTQ5l.jpeg",
  },
];

function createUuid(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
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
    }
  );
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];

  for (
    let index = shuffled.length - 1;
    index > 0;
    index -= 1
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export default function Voting() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selections, setSelections] = useState<Song[]>([]);

  const [query, setQuery] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [playingId, setPlayingId] =
    useState<string | number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [showSubmitPopup, setShowSubmitPopup] =
    useState(false);

  const [showPopup, setShowPopup] = useState(false);
  const [showShop, setShowShop] = useState(false);

  const [showMobileToplist, setShowMobileToplist] =
    useState(false);

  const [uuid, setUuid] = useState<string | null>(null);

  const [pendingIds, setPendingIds] = useState<
    Array<string | number>
  >([]);

  const [stateRestored, setStateRestored] = useState(false);

  const quoteIndex = new Date().getDate() % quotes.length;
  const quote = quotes[quoteIndex];

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSongs = songs.filter((song) => {
    if (!normalizedQuery) {
      return true;
    }

    return (
      song.title.toLowerCase().includes(normalizedQuery) ||
      song.artist.toLowerCase().includes(normalizedQuery)
    );
  });

  /* =========================================
     LOKALE STEMLIJST HERSTELLEN
  ========================================= */

  useEffect(() => {
    try {
      let storedUuid = localStorage.getItem("gs_uuid");

      if (!storedUuid) {
        storedUuid = createUuid();
        localStorage.setItem("gs_uuid", storedUuid);
      }

      const storedState = localStorage.getItem(
        `gs_state_${storedUuid}`
      );

      if (storedState) {
        const parsedState = JSON.parse(
          storedState
        ) as SavedVotingState;

        if (parsedState.name) {
          setName(parsedState.name);
        }

        if (parsedState.email) {
          setEmail(parsedState.email);
        }

        if (Array.isArray(parsedState.ids)) {
          setPendingIds(parsedState.ids);
        }
      }

      setUuid(storedUuid);
    } catch (error) {
      console.warn(
        "De opgeslagen stemlijst kon niet worden geladen.",
        error
      );
    } finally {
      setStateRestored(true);
    }
  }, []);

  /* =========================================
     NUMMERS LADEN
  ========================================= */

  useEffect(() => {
    let cancelled = false;

    async function fetchSongs() {
      setLoading(true);
      setLoadError("");

      if (!supabase) {
        setLoadError(
          "Geen verbinding met Supabase. Controleer de .env-instellingen."
        );

        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("songs")
          .select(
            "id,title,artist,image_url,preview_url,deezer_id"
          );

        if (error) {
          throw error;
        }

        if (cancelled) {
          return;
        }

        setSongs(
          shuffleArray((data ?? []) as Song[])
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Supabase-fout:", error);

        setSongs([]);
        setLoadError(
          "De nummers konden niet worden geladen."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchSongs();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================
     OPGESLAGEN SELECTIES HERSTELLEN
  ========================================= */

  useEffect(() => {
    if (!stateRestored || loading) {
      return;
    }

    if (pendingIds.length === 0) {
      return;
    }

    if (songs.length === 0) {
      return;
    }

    const songMap = new Map<string, Song>();

    songs.forEach((song) => {
      songMap.set(String(song.id), song);
    });

    const restoredSelections = pendingIds
      .map((id) => songMap.get(String(id)))
      .filter((song): song is Song => Boolean(song))
      .slice(0, MAX_SELECTIONS);

    setSelections(restoredSelections);
    setPendingIds([]);
  }, [songs, pendingIds, loading, stateRestored]);

  /* =========================================
     STEMLIJST AUTOMATISCH OPSLAAN
  ========================================= */

  useEffect(() => {
    if (
      !uuid ||
      !stateRestored ||
      loading ||
      pendingIds.length > 0 ||
      submitted
    ) {
      return;
    }

    const savedState: SavedVotingState = {
      name,
      email,
      ids: selections.map((song) => song.id),
    };

    try {
      localStorage.setItem(
        `gs_state_${uuid}`,
        JSON.stringify(savedState)
      );
    } catch (error) {
      console.warn(
        "De stemlijst kon niet lokaal worden opgeslagen.",
        error
      );
    }
  }, [
    name,
    email,
    selections,
    uuid,
    stateRestored,
    loading,
    pendingIds,
    submitted,
  ]);

  /* =========================================
     AUDIO OPRUIMEN
  ========================================= */

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  /* =========================================
     PREVIEW AFSPELEN
  ========================================= */

  function togglePreview(song: Song) {
    if (!song.preview_url) {
      return;
    }

    if (playingId === song.id) {
      audioRef.current?.pause();

      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }

      audioRef.current = null;
      setPlayingId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const audio = new Audio(song.preview_url);

    audioRef.current = audio;

    audio.onended = () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setPlayingId(null);
      }
    };

    audio
      .play()
      .then(() => {
        if (audioRef.current === audio) {
          setPlayingId(song.id);
        }
      })
      .catch((error) => {
        console.warn(
          "De preview kon niet worden afgespeeld.",
          error
        );

        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingId(null);
        }
      });
  }

  /* =========================================
     NUMMER TOEVOEGEN
  ========================================= */

  function addSong(song: Song) {
    const alreadySelected = selections.some(
      (selectedSong) =>
        String(selectedSong.id) === String(song.id)
    );

    if (alreadySelected) {
      return;
    }

    if (selections.length >= MAX_SELECTIONS) {
      window.alert(
        `Je mag maximaal ${MAX_SELECTIONS} nummers kiezen.`
      );
      return;
    }

    setSelections((currentSelections) => [
      ...currentSelections,
      song,
    ]);
  }

  /* =========================================
     NUMMER VERWIJDEREN
  ========================================= */

  function removeSong(index: number) {
    setSelections((currentSelections) =>
      currentSelections.filter(
        (_, selectionIndex) => selectionIndex !== index
      )
    );
  }

  /* =========================================
     VOLGORDE WIJZIGEN
  ========================================= */

  function handleDragEnd(result: DropResult) {
    if (!result.destination) {
      return;
    }

    const reorderedSelections = [...selections];

    const [movedSong] = reorderedSelections.splice(
      result.source.index,
      1
    );

    reorderedSelections.splice(
      result.destination.index,
      0,
      movedSong
    );

    setSelections(reorderedSelections);
  }

  /* =========================================
     MOBIELE TOPLIJST
  ========================================= */

  function toggleMobileToplist() {
    setShowMobileToplist((current) => !current);
  }

  /* =========================================
     POPUP KLIK REGISTREREN
  ========================================= */

  async function logPopupClick() {
    if (!supabase) {
      return;
    }

    const { error } = await supabase
      .from("popup_clicks")
      .insert([
        {
          name: name.trim() || "Onbekend",
        },
      ]);

    if (error) {
      console.warn(
        "Popupklik kon niet worden opgeslagen.",
        error
      );
    }
  }

  function openPopup() {
    setShowPopup(true);
    void logPopupClick();
  }

  /* =========================================
     STEMFORMULIER OPENEN
  ========================================= */

  function openSubmitPopup() {
    if (selections.length === 0) {
      window.alert(
        "Kies minimaal één nummer voordat je stemt."
      );
      return;
    }

    setShowSubmitPopup(true);
  }

  /* =========================================
     STEM OPSLAAN IN SUPABASE
  ========================================= */

  async function handleSubmit() {
    if (submitting) {
      return;
    }

    if (!supabase) {
      window.alert(
        "Geen verbinding met Supabase. Je stem kan momenteel niet worden opgeslagen."
      );
      return;
    }

    if (!name.trim()) {
      window.alert("Vul je naam in.");
      return;
    }

    if (selections.length === 0) {
      window.alert(
        "Kies minimaal één nummer voordat je stemt."
      );
      return;
    }

    setSubmitting(true);

    const formattedSelections = selections.map(
      (song, index) => ({
        rank: index + 1,
        id: song.id,
        title: song.title,
        artist: song.artist,
      })
    );

    try {
      const { error } = await supabase
        .from("votes")
        .insert([
          {
            name: name.trim(),
            year: VOTING_YEAR,
            selections: formattedSelections,
          },
        ]);

      if (error) {
        throw error;
      }

      if (uuid) {
        localStorage.removeItem(
          `gs_state_${uuid}`
        );
      }

      audioRef.current?.pause();
      audioRef.current = null;

      setPlayingId(null);
      setShowSubmitPopup(false);
      setShowMobileToplist(false);
      setSubmitted(true);
    } catch (error) {
      console.error(
        "Stem kon niet worden opgeslagen:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Onbekende fout";

      window.alert(
        `Er ging iets mis: ${message}`
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* =========================================
     BEDANKTPAGINA
  ========================================= */

  if (submitted) {
    return (
      <main className="voting-page">
        <Navbar />

        <div className="voting-container">
          <div className="thankyou">
            <h2>
              Bedankt voor je stem, {name}! 💚
            </h2>

            <p>Je stem is opgeslagen.</p>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================
     STEMMENPAGINA
  ========================================= */

  return (
    <main className="voting-page">
      <Navbar />

      <div className="voting-container">
        <div className="banner-layout">

          {/* LINKER BANNER */}

          <aside className="side-banner left-banner">
            <div className="ad-content quote-banner">
              <div className="dancing-slaaj">
                🥬
              </div>

              <h3>Quote van de dag</h3>

              <img
                src={quote.image}
                alt=""
                className="quote-img"
              />

              <p className="quote-text">
                {quote.text}
              </p>

              <p className="quote-author">
                – {quote.author}
              </p>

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

          {/* STEMMODULE */}

          <section className="layout">

            {/* LINKER KOLOM: NUMMERS */}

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

              <div
                className="songlist"
                role="list"
              >
                {loading && (
                  <div className="empty">
                    Nummers worden geladen...
                  </div>
                )}

                {!loading && loadError && (
                  <div className="empty">
                    {loadError}
                  </div>
                )}

                {!loading &&
                  !loadError &&
                  filteredSongs.length === 0 && (
                    <div className="empty">
                      Geen nummers gevonden.
                    </div>
                  )}

                {!loading &&
                  !loadError &&
                  filteredSongs.map((song) => {
                    const isSelected =
                      selections.some(
                        (selectedSong) =>
                          String(selectedSong.id) ===
                          String(song.id)
                      );

                    const isPlaying =
                      playingId === song.id;

                    return (
                      <article
                        key={String(song.id)}
                        className="song-card"
                        role="listitem"
                      >
                        <img
                          src={
                            song.image_url ||
                            "https://placehold.co/300x300?text=Geen+afbeelding"
                          }
                          alt=""
                          className={`cover ${
                            isPlaying ? "playing" : ""
                          }`}
                          loading="lazy"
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
                                  isPlaying
                                    ? "playing"
                                    : ""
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
                          onClick={() =>
                            addSong(song)
                          }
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

            {/* MOBIELE TOPLIJSTKNOP */}

            <button
              type="button"
              className="mobile-toplist-toggle"
              onClick={toggleMobileToplist}
              aria-expanded={showMobileToplist}
              aria-controls="mobile-toplist-panel"
            >
              <span>
                🎵 Jouw Toplijst (
                {selections.length}/{MAX_SELECTIONS})
              </span>

              <span>
                {showMobileToplist
                  ? "▼ Sluiten"
                  : "▲ Openen"}
              </span>
            </button>

            {/* RECHTER KOLOM: TOPLIJST */}

            <aside
              id="mobile-toplist-panel"
              className={`right ${
                showMobileToplist
                  ? "mobile-open"
                  : ""
              }`}
            >
              <h2>
                Jouw Toplijst (
                {selections.length}/{MAX_SELECTIONS})
              </h2>

              <DragDropContext
                onDragEnd={handleDragEnd}
              >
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

                      {selections.map(
                        (song, index) => (
                          <Draggable
                            key={String(song.id)}
                            draggableId={String(
                              song.id
                            )}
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
                        )
                      )}

                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>

              <div className="submit-row">
                <button
                  type="button"
                  className="submit-btn"
                  onClick={openSubmitPopup}
                >
                  Stemmen insturen
                </button>
              </div>
            </aside>
          </section>

          {/* RECHTER BANNER */}

          <aside className="side-banner right-banner">
            <div className="ad-content animation-banner">
              <div className="dancing-cat">
                🐱
              </div>

              <h3>
                Geef Slaaj 2016–2026
              </h3>

              <p>
                De beste slaajpokkoes van het
                afgelopen decennium!
              </p>
            </div>

            <img
              src="https://i.imgur.com/Jn0km69.png"
              alt="Bekijk de collectie"
              className="clickable-collection-img"
              onClick={() =>
                setShowShop(true)
              }
            />
          </aside>
        </div>
      </div>

      {/* STEM INSTUREN */}

      {showSubmitPopup && (
        <div
          className="popup-overlay"
          role="presentation"
          onClick={() =>
            !submitting &&
            setShowSubmitPopup(false)
          }
        >
          <div
            className="popup-window submit-popup"
            role="dialog"
            aria-modal="true"
            aria-label="Stem insturen"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h2>Stem insturen</h2>

            <p>
              Je hebt {selections.length} nummers
              geselecteerd.
            </p>

            <label className="submit-field">
              Naam

              <input
                type="text"
                value={name}
                placeholder="Vul je naam in"
                autoFocus
                onChange={(event) =>
                  setName(event.target.value)
                }
              />
            </label>

            <div className="submit-popup-actions">
              <button
                type="button"
                className="close-popup"
                disabled={submitting}
                onClick={() =>
                  setShowSubmitPopup(false)
                }
              >
                Annuleren
              </button>

              <button
                type="button"
                className="submit-btn"
                disabled={submitting}
                onClick={() =>
                  void handleSubmit()
                }
              >
                {submitting
                  ? "Bezig met opslaan..."
                  : "Definitief insturen"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TREK EEN BAK */}

      {showPopup && (
        <div
          className="popup-overlay"
          role="presentation"
          onClick={() =>
            setShowPopup(false)
          }
        >
          <div
            className="popup-window"
            role="dialog"
            aria-modal="true"
            aria-label="Verrassing"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h2>🍻 Trek een bak! 🍻</h2>

            <img
              src="https://i.imgur.com/AZxrTGM.jpeg"
              alt=""
              className="popup-img"
            />

            <button
              type="button"
              className="close-popup"
              onClick={() =>
                setShowPopup(false)
              }
            >
              Sluiten
            </button>
          </div>
        </div>
      )}

      {/* NEUE KOLLEKTION */}

      {showShop && (
        <div
          className="popup-overlay"
          role="presentation"
          onClick={() =>
            setShowShop(false)
          }
        >
          <div
            className="popup-window shop"
            role="dialog"
            aria-modal="true"
            aria-label="Nieuwe collectie"
            onClick={(event) =>
              event.stopPropagation()
            }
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
              onClick={() =>
                setShowShop(false)
              }
            >
              Sluiten
            </button>
          </div>
        </div>
      )}
    </main>
  );
}