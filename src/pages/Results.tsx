import { useEffect, useMemo, useState } from "react";

import { supabase } from "../supabaseClient";
import Navbar from "../components/Navbar";
import SongItem from "../components/SongItem";
import Statistics from "./Statistics";

import "../styles/results.css";

type Selection = {
  id: number;
  rank: number;
};

type Vote = {
  name: string;
  selections: Selection[];
};

export type ResultSong = {
  id: number;
  title: string;
  artist: string;
  image_url?: string | null;
  preview_url?: string | null;
  duration_ms?: number | null;
  Releasedatum?: string | null;
  language?: string | null;
  country_artist?: string | null;
  explicit?: boolean | null;
  points: number;
  appearances: number;
};

export type IndividualList = {
  name: string;
  selections: {
    id: number;
    rank: number;
    title: string;
    artist: string;
  }[];
};

type Score = {
  points: number;
  appearances: number;
};

type RankChange =
  | {
      type: "up";
      value: number;
    }
  | {
      type: "down";
      value: number;
    }
  | {
      type: "same";
    }
  | {
      type: "new";
    };

const CURRENT_YEAR = 2025;

export default function Results() {
  const year = CURRENT_YEAR;

  const [allResults, setAllResults] = useState<ResultSong[]>([]);
  const [prevResults, setPrevResults] = useState<ResultSong[]>([]);
  const [individualLists, setIndividualLists] = useState<
    IndividualList[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");

  useEffect(() => {
    void loadResults(year);
  }, [year]);

  async function loadResults(selectedYear: number) {
    setLoading(true);
    setLoadError("");

    if (!supabase) {
      setAllResults([]);
      setPrevResults([]);
      setIndividualLists([]);

      setLoadError(
        "Geen verbinding met Supabase. Controleer de .env-instellingen."
      );

      setLoading(false);
      return;
    }

    try {
      const { data: votes, error: votesError } =
        await supabase
          .from("votes")
          .select("name, selections")
          .eq("year", selectedYear);

      if (votesError) {
        throw votesError;
      }

      const { data: prevVotes, error: prevVotesError } =
        await supabase
          .from("votes")
          .select("selections")
          .eq("year", selectedYear - 1);

      if (prevVotesError) {
        console.warn(
          "Vorige uitslag kon niet worden geladen:",
          prevVotesError
        );
      }

      const currentVotes = (votes ?? []) as Vote[];

      const previousVotes = (prevVotes ?? []) as {
        selections: Selection[];
      }[];

      function buildResults(
        votesData: {
          selections?: Selection[] | null;
        }[]
      ): Record<number, Score> {
        const scoreMap: Record<number, Score> = {};

        votesData.forEach((vote) => {
          const selections = vote.selections ?? [];

          selections.forEach((selection) => {
            if (
              typeof selection.id !== "number" ||
              typeof selection.rank !== "number"
            ) {
              return;
            }

            const points = 101 - selection.rank;

            if (!scoreMap[selection.id]) {
              scoreMap[selection.id] = {
                points: 0,
                appearances: 0,
              };
            }

            scoreMap[selection.id].points += points;
            scoreMap[selection.id].appearances += 1;
          });
        });

        return scoreMap;
      }

      const currentScores = buildResults(currentVotes);
      const previousScores = buildResults(previousVotes);

      const songIds = Array.from(
        new Set([
          ...Object.keys(currentScores),
          ...Object.keys(previousScores),
        ])
      ).map(Number);

      if (songIds.length === 0) {
        setAllResults([]);
        setPrevResults([]);

        setIndividualLists(
          currentVotes.map((vote) => ({
            name: vote.name,
            selections: [],
          }))
        );

        setLoading(false);
        return;
      }

      const { data: songs, error: songsError } =
        await supabase
          .from("songs")
          .select(
            `
            id,
            title,
            artist,
            image_url,
            preview_url,
            duration_ms,
            Releasedatum,
            language,
            country_artist,
            explicit
          `
          )
          .in("id", songIds);

      if (songsError) {
        throw songsError;
      }

      if (!songs) {
        setLoadError(
          "De gegevens van de nummers konden niet worden geladen."
        );

        setLoading(false);
        return;
      }

      const loadedSongs = songs ?? [];

      function combine(
        scores: Record<number, Score>
      ): ResultSong[] {
        return loadedSongs
          .filter((song) => scores[song.id])
          .map((song) => ({
            ...song,
            points: scores[song.id].points,
            appearances: scores[song.id].appearances,
          }))
          .sort((a, b) => {
            if (b.points !== a.points) {
              return b.points - a.points;
            }

            if (b.appearances !== a.appearances) {
              return b.appearances - a.appearances;
            }

            return a.title.localeCompare(b.title);
          }) as ResultSong[];
      }

      const combinedCurrent = combine(currentScores);
      const combinedPrevious = combine(previousScores);

      setAllResults(combinedCurrent);
      setPrevResults(combinedPrevious);

      const songMap = new Map(
        songs.map((song) => [Number(song.id), song])
      );

      const lists: IndividualList[] = currentVotes.map(
        (vote) => ({
          name: vote.name || "Onbekend",

          selections: [...(vote.selections ?? [])]
            .sort((a, b) => a.rank - b.rank)
            .map((selection) => {
              const song = songMap.get(selection.id);

              return {
                id: selection.id,
                rank: selection.rank,
                title: song?.title ?? "Onbekend",
                artist: song?.artist ?? "",
              };
            }),
        })
      );

      setIndividualLists(lists);
    } catch (error) {
      console.error(
        "Uitslagen konden niet worden geladen:",
        error
      );

      setAllResults([]);
      setPrevResults([]);
      setIndividualLists([]);

      setLoadError(
        "De uitslagen konden niet worden geladen. Controleer de Supabase-tabellen en toegangsregels."
      );
    } finally {
      setLoading(false);
    }
  }

  const prevMap = useMemo(() => {
    const map = new Map<number, number>();

    prevResults.forEach((song, index) => {
      map.set(song.id, index + 1);
    });

    return map;
  }, [prevResults]);

  function getChange(
    songId: number,
    currentIndex: number
  ): RankChange {
    const currentPosition = currentIndex + 1;
    const previousPosition = prevMap.get(songId);

    if (!previousPosition) {
      return {
        type: "new",
      };
    }

    const difference =
      previousPosition - currentPosition;

    if (difference > 0) {
      return {
        type: "up",
        value: difference,
      };
    }

    if (difference < 0) {
      return {
        type: "down",
        value: Math.abs(difference),
      };
    }

    return {
      type: "same",
    };
  }

  const top100 = useMemo(
    () => allResults.slice(0, 100),
    [allResults]
  );

  const justMissed = useMemo(
    () => allResults.slice(100, 150),
    [allResults]
  );

  const filteredTop100 = useMemo(() => {
    const normalizedQuery =
      query.trim().toLowerCase();

    if (!normalizedQuery) {
      return top100;
    }

    return top100.filter((song) => {
      return (
        song.title
          .toLowerCase()
          .includes(normalizedQuery) ||
        song.artist
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [query, top100]);

  return (
    <main className="results-page">
      <Navbar />

      <div className="results-content">
        <section className="results-column results-top100">
          <div className="results-header">
            <div>
              <span className="page-label">
                De lijst der lijsten
              </span>

              <h1>Top 100</h1>
            </div>

            <div className="results-controls">
              <input
                type="text"
                placeholder="Zoek op titel of artiest..."
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
              />

              <span className="results-year-label">
                2025
              </span>
            </div>
          </div>

          <div className="results-list">
            {loading && (
              <div className="results-message">
                Uitslagen worden geladen...
              </div>
            )}

            {!loading && loadError && (
              <div className="results-message results-error">
                {loadError}
              </div>
            )}

            {!loading &&
              !loadError &&
              filteredTop100.length === 0 && (
                <div className="results-message">
                  Voor {year} zijn nog geen uitslagen
                  beschikbaar.
                </div>
              )}

            {!loading &&
              !loadError &&
              filteredTop100.map((song) => {
                const realRank =
                  top100.findIndex(
                    (resultSong) =>
                      resultSong.id === song.id
                  ) + 1;

                  const change =
                  year === 2025
                    ? undefined
                    : getChange(song.id, realRank - 1);
                

                return (
                  <SongItem
                    key={song.id}
                    rank={realRank}
                    title={song.title}
                    artist={song.artist}
                    image={song.image_url}
                    preview={song.preview_url}
                    points={song.points}
                    appearances={song.appearances}
                    change={change}
                  />
                );
              })}
          </div>
        </section>

        <section className="results-column results-stats">
          {!loading && !loadError && (
            <Statistics
              justMissed={justMissed}
              results={allResults}
              top100={top100}
              individualLists={individualLists}
              year={year}
            />
          )}
        </section>
      </div>
    </main>
  );
}