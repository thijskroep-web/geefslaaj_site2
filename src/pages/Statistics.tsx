import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";
import LanguagePieChart from "../components/LanguagePieChart";

/* ================= TYPES ================= */

type ResultSong = {
  id: number;
  title: string;
  artist: string;
  points: number;
  appearances: number;
  Releasedatum?: string | null;
  duration_ms?: number | null;
  explicit?: boolean | null;
  language?: string | null;
  country_artist?: string | null;
};

type IndividualList = {
  name: string;
  selections: {
    id: number;
    rank: number;
    title: string;
    artist: string;
  }[];
};

type Props = {
  justMissed: ResultSong[];
  results: ResultSong[];
  top100: ResultSong[];
  individualLists?: IndividualList[];
  year: number;
};

type YearStat = {
  year: number;
  count: number;
};

type ArtistStat = {
  artist: string;
  points: number;
  songs: number;
  votes: number;
};

type TopNStat = {
  id: number;
  title: string;
  artist: string;
  count: number;
};

type AvgPointStat = {
  id: number;
  title: string;
  artist: string;
  avgPoints: number;
  appearances: number;
};

type VoteDistribution = {
  votes: number;
  count: number;
};

type CountryStat = {
  country: string;
  count: number;
};

type LanguageStat = {
  language: string;
  count: number;
};

type View =
  | null
  | "justMissed"
  | "top10"
  | "artists"
  | "languages"
  | "years"
  | "avgPoints"
  | "individualLists"
  | "playlist"
  | "general";

/* ================= HELPERS ================= */

function extractYear(
  releaseDate?: string | null,
): number | null {
  if (!releaseDate) {
    return null;
  }

  if (/^\d{4}$/.test(releaseDate)) {
    return Number(releaseDate);
  }

  if (releaseDate.includes("-")) {
    const parts = releaseDate.split("-");
    const possibleYear = Number(
      parts[parts.length - 1],
    );

    if (
      !Number.isNaN(possibleYear) &&
      possibleYear > 1000
    ) {
      return possibleYear;
    }

    const firstPart = Number(parts[0]);

    if (
      !Number.isNaN(firstPart) &&
      firstPart > 1000
    ) {
      return firstPart;
    }
  }

  return null;
}

function buildYearStats(
  songs: ResultSong[],
): YearStat[] {
  const map: Record<number, number> = {};

  songs.forEach((song) => {
    const year = extractYear(
      song.Releasedatum,
    );

    if (!year) {
      return;
    }

    map[year] = (map[year] || 0) + 1;
  });

  return Object.entries(map)
    .map(([year, count]) => ({
      year: Number(year),
      count,
    }))
    .sort((a, b) => a.year - b.year);
}

function buildArtistStats(
  songs: ResultSong[],
): ArtistStat[] {
  const map: Record<string, ArtistStat> =
    {};

  songs.forEach((song) => {
    const artists = song.artist
      .split(",")
      .map((artist) => artist.trim())
      .filter(Boolean);

    artists.forEach((artist) => {
      if (!map[artist]) {
        map[artist] = {
          artist,
          points: 0,
          songs: 0,
          votes: 0,
        };
      }

      map[artist].points += song.points;
      map[artist].songs += 1;
      map[artist].votes +=
        song.appearances;
    });
  });

  return Object.values(map).sort(
    (a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }

      if (b.votes !== a.votes) {
        return b.votes - a.votes;
      }

      return a.artist.localeCompare(
        b.artist,
      );
    },
  );
}

function getOldestAndYoungest(
  songs: ResultSong[],
) {
  const songsWithYear = songs
    .map((song) => ({
      ...song,
      releaseYear: extractYear(
        song.Releasedatum,
      ),
    }))
    .filter(
      (
        song,
      ): song is ResultSong & {
        releaseYear: number;
      } => song.releaseYear !== null,
    );

  if (songsWithYear.length === 0) {
    return null;
  }

  const sorted = [...songsWithYear].sort(
    (a, b) =>
      a.releaseYear - b.releaseYear,
  );

  return {
    oldest: sorted[0],
    youngest: sorted[sorted.length - 1],
  };
}

function calculateOverlapStats(
  top100: ResultSong[],
  individualLists: IndividualList[],
) {
  if (individualLists.length === 0) {
    return null;
  }

  const top100Ids = new Set(
    top100.map((song) => song.id),
  );

  const overlaps = individualLists.map(
    (list) => {
      const matches =
        list.selections.filter(
          (selection) =>
            top100Ids.has(selection.id),
        ).length;

      const percentage =
        list.selections.length > 0
          ? (matches /
              list.selections.length) *
            100
          : 0;

      return {
        name: list.name,
        percentage,
      };
    },
  );

  const sorted = [...overlaps].sort(
    (a, b) =>
      b.percentage - a.percentage,
  );

  return {
    most: sorted[0],
    least: sorted[sorted.length - 1],
  };
}

function buildVoteDistribution(
  songs: ResultSong[],
): VoteDistribution[] {
  const map: Record<number, number> = {};

  songs.forEach((song) => {
    if (song.appearances <= 0) {
      return;
    }

    map[song.appearances] =
      (map[song.appearances] || 0) + 1;
  });

  return Object.entries(map)
    .map(([votes, count]) => ({
      votes: Number(votes),
      count,
    }))
    .sort((a, b) => a.votes - b.votes);
}

function buildCountryStats(
  songs: ResultSong[],
): CountryStat[] {
  const map: Record<string, number> = {};

  songs.forEach((song) => {
    if (!song.country_artist) {
      return;
    }

    const countries =
      song.country_artist
        .split(",")
        .map((country) =>
          country.trim(),
        )
        .filter(Boolean);

    countries.forEach((country) => {
      map[country] =
        (map[country] || 0) + 1;
    });
  });

  return Object.entries(map)
    .map(([country, count]) => ({
      country,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

function buildLanguageStats(
  songs: ResultSong[],
): LanguageStat[] {
  const map: Record<string, number> = {};

  songs.forEach((song) => {
    if (!song.language) {
      return;
    }

    map[song.language] =
      (map[song.language] || 0) + 1;
  });

  return Object.entries(map)
    .map(([language, count]) => ({
      language,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

function buildFriendLanguageStats(
  friend: IndividualList,
  songs: ResultSong[],
) {
  const songMap = new Map(
    songs.map((song) => [
      song.id,
      song.language,
    ]),
  );

  const map: Record<string, number> = {};

  friend.selections.forEach(
    (selection) => {
      const language = songMap.get(
        selection.id,
      );

      if (!language) {
        return;
      }

      map[language] =
        (map[language] || 0) + 1;
    },
  );

  return Object.entries(map)
    .map(([language, count]) => ({
      language,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}

function getLongestAndShortest(
  songs: ResultSong[],
) {
  const songsWithDuration = songs.filter(
    (
      song,
    ): song is ResultSong & {
      duration_ms: number;
    } =>
      typeof song.duration_ms ===
        "number" &&
      song.duration_ms > 0,
  );

  if (
    songsWithDuration.length === 0
  ) {
    return null;
  }

  const sorted = [
    ...songsWithDuration,
  ].sort(
    (a, b) =>
      a.duration_ms - b.duration_ms,
  );

  return {
    shortest: sorted[0],
    longest: sorted[sorted.length - 1],
  };
}

function getAverageDuration(
  songs: ResultSong[],
): number | null {
  const durations = songs
    .map((song) => song.duration_ms)
    .filter(
      (duration): duration is number =>
        typeof duration === "number" &&
        duration > 0,
    );

  if (durations.length === 0) {
    return null;
  }

  const total = durations.reduce(
    (sum, duration) =>
      sum + duration,
    0,
  );

  return total / durations.length;
}

function getExplicitPercentage(
  songs: ResultSong[],
): number {
  const validSongs = songs.filter(
    (song) =>
      typeof song.explicit ===
      "boolean",
  );

  if (validSongs.length === 0) {
    return 0;
  }

  const explicitSongs =
    validSongs.filter(
      (song) => song.explicit === true,
    ).length;

  return (
    (explicitSongs / validSongs.length) *
    100
  );
}

function formatDuration(
  milliseconds: number,
): string {
  const totalSeconds = Math.floor(
    milliseconds / 1000,
  );

  const minutes = Math.floor(
    totalSeconds / 60,
  );

  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

/* ================= FLAGS ================= */

const COUNTRY_CODE_MAP: Record<
  string,
  string
> = {
  Nederland: "NL",
  Duitsland: "DE",
  "Verenigde Staten": "US",
  Italië: "IT",
  Zweden: "SE",
  Frankrijk: "FR",
  "Verenigd Koninkrijk": "GB",
  "Puerto Rico": "PR",
  Japan: "JP",
  België: "BE",
  Noorwegen: "NO",
  Spanje: "ES",
  Filipijnen: "PH",
  Jamaica: "JM",
  Ierland: "IE",
  Portugal: "PT",
};

const LANGUAGE_COUNTRY_MAP: Record<
  string,
  string
> = {
  Nederlands: "NL",
  Engels: "GB",
  Duits: "DE",
  Frans: "FR",
  Spaans: "ES",
  Italiaans: "IT",
  Zweeds: "SE",
  Japans: "JP",
  Portugees: "PT",
};

function countryToFlagImg(
  code: string,
) {
  return `https://flagcdn.com/w20/${code.toLowerCase()}.png`;
}

function languageToFlagImg(
  language: string,
) {
  const code =
    LANGUAGE_COUNTRY_MAP[language];

  if (!code) {
    return null;
  }

  return countryToFlagImg(code);
}

/* ================= COMPONENT ================= */

export default function Statistics({
  justMissed,
  results,
  top100,
  individualLists = [],
  year,
}: Props) {
  const [activeView, setActiveView] =
    useState<View>(null);

  const [
    selectedPerson,
    setSelectedPerson,
  ] = useState<string | null>(null);

  const [topNStats, setTopNStats] =
    useState<TopNStat[]>([]);

  const [
    loadingTop10,
    setLoadingTop10,
  ] = useState(false);

  const [
    topLimitInput,
    setTopLimitInput,
  ] = useState("10");

  const topLimit = Number(
    topLimitInput || 10,
  );

  /* ================= MEMOS ================= */

  const yearStats = useMemo(
    () => buildYearStats(top100),
    [top100],
  );

  const artistStats = useMemo(
    () => buildArtistStats(results),
    [results],
  );

  const avgPointStats =
    useMemo<AvgPointStat[]>(() => {
      return top100
        .filter(
          (song) =>
            song.appearances > 0,
        )
        .map((song) => ({
          id: song.id,
          title: song.title,
          artist: song.artist,
          avgPoints:
            song.points /
            song.appearances,
          appearances:
            song.appearances,
        }))
        .sort(
          (a, b) =>
            b.avgPoints -
            a.avgPoints,
        );
    }, [top100]);

  const totalVotes = useMemo(
    () =>
      results.reduce(
        (sum, song) =>
          sum + song.appearances,
        0,
      ),
    [results],
  );

  const uniqueSongsVoted = useMemo(
    () =>
      results.filter(
        (song) =>
          song.appearances > 0,
      ).length,
    [results],
  );

  const ageStats = useMemo(
    () =>
      getOldestAndYoungest(top100),
    [top100],
  );

  const durationStats = useMemo(
    () =>
      getLongestAndShortest(top100),
    [top100],
  );

  const averageDuration = useMemo(
    () =>
      getAverageDuration(top100),
    [top100],
  );

  const explicitPercentage = useMemo(
    () =>
      getExplicitPercentage(top100),
    [top100],
  );

  const overlapStats = useMemo(
    () =>
      calculateOverlapStats(
        top100,
        individualLists,
      ),
    [top100, individualLists],
  );

  const voteDistribution = useMemo(
    () =>
      buildVoteDistribution(results),
    [results],
  );

  const countryStats = useMemo(
    () =>
      buildCountryStats(top100),
    [top100],
  );

  const languageStats = useMemo(
    () =>
      buildLanguageStats(top100),
    [top100],
  );

  const friendLanguagePodium =
    useMemo(() => {
      if (!selectedPerson) {
        return null;
      }

      const friend =
        individualLists.find(
          (list) =>
            list.name ===
            selectedPerson,
        );

      if (!friend) {
        return null;
      }

      return buildFriendLanguageStats(
        friend,
        results,
      );
    }, [
      selectedPerson,
      individualLists,
      results,
    ]);

  /* ================= TOP N ================= */

  useEffect(() => {
    if (
      activeView !== "top10" ||
      Number.isNaN(topLimit) ||
      topLimit <= 0
    ) {
      return;
    }

    void loadTopNStats(topLimit);
  }, [topLimit, activeView, year]);

  async function loadTopNStats(
    limit: number,
  ) {
    if (!supabase) {
      setTopNStats([]);
      setLoadingTop10(false);
      return;
    }

    setLoadingTop10(true);

    try {
      const {
        data: votes,
        error: votesError,
      } = await supabase
        .from("votes")
        .select("selections")
        .eq("year", year);

      if (votesError) {
        console.error(
          "Top-N stemmen konden niet worden geladen:",
          votesError,
        );

        setTopNStats([]);
        return;
      }

      if (!votes) {
        setTopNStats([]);
        return;
      }

      const countMap: Record<
        number,
        number
      > = {};

      votes.forEach((vote) => {
        const selections =
          vote.selections ?? [];

        selections.forEach(
          (selection: {
            id: number;
            rank: number;
          }) => {
            if (
              selection.rank <= limit
            ) {
              countMap[selection.id] =
                (countMap[
                  selection.id
                ] || 0) + 1;
            }
          },
        );
      });

      const songIds = Object.keys(
        countMap,
      ).map(Number);

      if (songIds.length === 0) {
        setTopNStats([]);
        return;
      }

      const {
        data: songs,
        error: songsError,
      } = await supabase
        .from("songs")
        .select(
          "id, title, artist",
        )
        .in("id", songIds);

      if (songsError) {
        console.error(
          "Top-N nummers konden niet worden geladen:",
          songsError,
        );

        setTopNStats([]);
        return;
      }

      const combined = (songs ?? [])
        .map((song) => ({
          id: song.id,
          title: song.title,
          artist: song.artist,
          count:
            countMap[song.id] ?? 0,
        }))
        .sort(
          (a, b) =>
            b.count - a.count,
        );

      setTopNStats(combined);
    } finally {
      setLoadingTop10(false);
    }
  }

  /* ================= RENDER ================= */

  return (
    <div className="statistics">
      <h2>📊 Statistieken</h2>

      {!activeView && (
        <div className="stats-menu">
          <button
            type="button"
            onClick={() =>
              setActiveView("general")
            }
          >
            📈 Algemene statistieken
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView(
                "justMissed",
              )
            }
          >
            😢 Net buiten de Top 100
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView("top10")
            }
          >
            🔢 Vaakst in Top {topLimit}
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView(
                "languages",
              )
            }
          >
            🌍 Talen & Landen
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView("artists")
            }
          >
            🎤 Artiesten met meeste punten
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView("years")
            }
          >
            📆 Releases per jaartal
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView(
                "avgPoints",
              )
            }
          >
            🎯 Gemiddelde punten per stem
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView(
                "individualLists",
              )
            }
          >
            🙋 Individuele lijstjes
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveView("playlist")
            }
          >
            🎵 Geef Slaaj Playlist
          </button>
        </div>
      )}

      {activeView && (
        <button
          className="stats-back"
          type="button"
          onClick={() => {
            setActiveView(null);
            setSelectedPerson(null);
          }}
        >
          ← Terug
        </button>
      )}

      {activeView === "justMissed" && (
        <section className="stat-block">
          <h3>
            😢 Net buiten de Top 100
          </h3>

          {justMissed.length === 0 && (
            <p>
              Geen nummers beschikbaar.
            </p>
          )}

          {justMissed.map(
            (song, index) => (
              <div
                key={song.id}
                className="stat-row"
              >
                <strong>
                  {101 + index}.
                </strong>{" "}
                {song.title} –{" "}
                {song.artist}

                <div className="stat-meta">
                  ⭐ {song.points} punten
                  {" • "}
                  🗳️ {song.appearances} stemmen
                </div>
              </div>
            ),
          )}
        </section>
      )}

      {activeView === "top10" && (
        <section className="stat-block">
          <h3>
            🔢 Vaakst in Top {topLimit}
          </h3>

          <div
            style={{
              marginBottom: "1rem",
            }}
          >
            <label>
              Toon Top{" "}
              <input
                type="number"
                min={1}
                max={100}
                value={topLimitInput}
                onChange={(event) =>
                  setTopLimitInput(
                    event.target.value,
                  )
                }
                style={{
                  width: "60px",
                  marginLeft: "6px",
                }}
              />
            </label>
          </div>

          {loadingTop10 && (
            <p>Laden...</p>
          )}

          {!loadingTop10 &&
            topNStats.map(
              (song, index) => (
                <div
                  key={song.id}
                  className="stat-row"
                >
                  <strong>
                    {index + 1}.
                  </strong>{" "}
                  {song.title} –{" "}
                  {song.artist}

                  <div className="stat-meta">
                    🔢 {song.count}× in
                    Top {topLimit}
                  </div>
                </div>
              ),
            )}
        </section>
      )}

      {activeView === "artists" && (
        <section className="stat-block">
          <h3>
            🎤 Artiesten met meeste punten
          </h3>

          <h4>
            Gebaseerd op alle stemmen
          </h4>

          {artistStats.map(
            (artist, index) => (
              <div
                key={artist.artist}
                className="stat-row"
              >
                <strong>
                  {index + 1}.
                </strong>{" "}
                {artist.artist}

                <div className="stat-meta">
                  ⭐ {artist.points} punten
                  {" • "}
                  🗳️ {artist.votes} stemmen
                  {" • "}
                  🎵 {artist.songs} nummers
                </div>
              </div>
            ),
          )}
        </section>
      )}

      {activeView === "years" && (
        <section className="stat-block">
          <h3>
            📆 Aantal nummers per jaartal
          </h3>

          <div className="year-chart">
            {yearStats.map(
              ({
                year: releaseYear,
                count,
              }) => (
                <div
                  key={releaseYear}
                  className="year-row"
                >
                  <span className="year-label">
                    {releaseYear}
                  </span>

                  <div className="year-bar-wrapper">
                    <div
                      className="year-bar"
                      style={{
                        width: `${Math.min(
                          count * 10,
                          100,
                        )}%`,
                      }}
                    />
                  </div>

                  <span className="year-count">
                    {count}
                  </span>
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {activeView === "avgPoints" && (
        <section className="stat-block">
          <h3>
            🎯 Gemiddelde punten per stem
          </h3>

          {avgPointStats.map(
            (song, index) => (
              <div
                key={song.id}
                className="stat-row"
              >
                <strong>
                  {index + 1}.
                </strong>{" "}
                {song.title} –{" "}
                {song.artist}

                <div className="stat-meta">
                  🎯{" "}
                  {song.avgPoints.toFixed(
                    1,
                  )}{" "}
                  gemiddeld
                  {" • "}
                  🗳️ {song.appearances} stemmen
                </div>
              </div>
            ),
          )}
        </section>
      )}

      {activeView ===
        "individualLists" && (
        <section className="stat-block">
          <h3>🙋 Individuele lijstjes</h3>

          {!selectedPerson ? (
            <div className="stats-menu">
              {individualLists.length ===
                0 && (
                <p>
                  Geen stemgegevens
                  beschikbaar.
                </p>
              )}

              {individualLists.map(
                (list, index) => (
                  <button
                    type="button"
                    key={`${list.name}-${index}`}
                    onClick={() =>
                      setSelectedPerson(
                        list.name,
                      )
                    }
                  >
                    {list.name}
                  </button>
                ),
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                className="stats-back"
                onClick={() =>
                  setSelectedPerson(null)
                }
              >
                ← Kies andere naam
              </button>

              <h3>
                Lijstje van{" "}
                {selectedPerson}
              </h3>

              {individualLists
                .find(
                  (list) =>
                    list.name ===
                    selectedPerson,
                )
                ?.selections.map(
                  (song) => (
                    <div
                      key={`${song.id}-${song.rank}`}
                      className="individual-row"
                    >
                      <div className="individual-rank">
                        {song.rank}.
                      </div>

                      <div className="individual-text">
                        <div className="individual-title">
                          {song.title}
                        </div>

                        <div className="individual-artist">
                          {song.artist}
                        </div>
                      </div>
                    </div>
                  ),
                )}
            </>
          )}
        </section>
      )}

      {activeView === "playlist" && (
        <section className="stat-block">
          <iframe
            style={{
              borderRadius: "12px",
              border: 0,
            }}
            src="https://open.spotify.com/embed/playlist/64a6vucUocSWQgC6yGAh4d?utm_source=generator"
            width="100%"
            height="443"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title="Geef Slaaj playlist"
          />
        </section>
      )}

      {activeView === "general" && (
        <section className="stat-block">
          <h3>
            📈 Algemene statistieken
          </h3>

          <div className="stats-dashboard">
            <div className="stat-tile">
              <span className="stat-title">
                Totaal aantal stemmen
              </span>
              <span className="stat-icon">
                🗳️
              </span>
              <span className="stat-value">
                {totalVotes}
              </span>
            </div>

            <div className="stat-tile">
              <span className="stat-title">
                Unieke nummers
              </span>
              <span className="stat-icon">
                🎵
              </span>
              <span className="stat-value">
                {uniqueSongsVoted}
              </span>
            </div>

            {ageStats && (
              <>
                <div className="stat-tile">
                  <span className="stat-title">
                    Oudste nummer
                  </span>

                  <span className="stat-icon">
                    🕰️
                  </span>

                  <span className="stat-value">
                    {
                      ageStats.oldest
                        .releaseYear
                    }
                  </span>

                  <span className="stat-sub">
                    {
                      ageStats.oldest
                        .title
                    }
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="stat-title">
                    Jongste nummer
                  </span>

                  <span className="stat-icon">
                    🆕
                  </span>

                  <span className="stat-value">
                    {
                      ageStats.youngest
                        .releaseYear
                    }
                  </span>

                  <span className="stat-sub">
                    {
                      ageStats.youngest
                        .title
                    }
                  </span>
                </div>
              </>
            )}

            {durationStats && (
              <>
                <div className="stat-tile">
                  <span className="stat-title">
                    Langste nummer
                  </span>

                  <span className="stat-icon">
                    ⏱️
                  </span>

                  <span className="stat-value">
                    {formatDuration(
                      durationStats.longest
                        .duration_ms,
                    )}
                  </span>

                  <span className="stat-sub">
                    {
                      durationStats.longest
                        .title
                    }
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="stat-title">
                    Kortste nummer
                  </span>

                  <span className="stat-icon">
                    ⚡
                  </span>

                  <span className="stat-value">
                    {formatDuration(
                      durationStats.shortest
                        .duration_ms,
                    )}
                  </span>

                  <span className="stat-sub">
                    {
                      durationStats.shortest
                        .title
                    }
                  </span>
                </div>
              </>
            )}

            <div className="stat-tile">
              <span className="stat-title">
                Gemiddelde duur
              </span>

              <span className="stat-icon">
                📏
              </span>

              <span className="stat-value">
                {averageDuration
                  ? formatDuration(
                      averageDuration,
                    )
                  : "?"}
              </span>
            </div>

            <div className="stat-tile">
              <span className="stat-title">
                % Explicit
              </span>

              <span className="stat-icon">
                🔞
              </span>

              <span className="stat-value">
                {explicitPercentage.toFixed(
                  0,
                )}
                %
              </span>
            </div>

            {overlapStats && (
              <>
                <div className="stat-tile">
                  <span className="stat-title">
                    Meeste overlap
                  </span>

                  <span className="stat-icon">
                    🤝
                  </span>

                  <span className="stat-value">
                    {overlapStats.most.percentage.toFixed(
                      0,
                    )}
                    %
                  </span>

                  <span className="stat-sub">
                    {
                      overlapStats.most
                        .name
                    }
                  </span>
                </div>

                <div className="stat-tile">
                  <span className="stat-title">
                    Minste overlap
                  </span>

                  <span className="stat-icon">
                    🙃
                  </span>

                  <span className="stat-value">
                    {overlapStats.least.percentage.toFixed(
                      0,
                    )}
                    %
                  </span>

                  <span className="stat-sub">
                    {
                      overlapStats.least
                        .name
                    }
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="stat-tile">
            <span className="stat-title">
              📊 Stemverdeling per nummer
            </span>

            <div className="year-chart">
              {voteDistribution.map(
                ({ votes, count }) => (
                  <div
                    key={votes}
                    className="year-row"
                  >
                    <span className="year-label">
                      {votes}×
                    </span>

                    <div className="year-bar-wrapper">
                      <div
                        className="year-bar"
                        style={{
                          width: `${Math.min(
                            count * 4,
                            100,
                          )}%`,
                        }}
                      />
                    </div>

                    <span className="year-count">
                      {count}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>
        </section>
      )}

      {activeView === "languages" && (
        <>
          <section className="stat-block">
            <h3>
              🗣️ Talen in de Top 100
            </h3>

            {languageStats.length > 0 ? (
              <div className="language-chart-sticky">
                <LanguagePieChart
                  data={languageStats}
                />
              </div>
            ) : (
              <p>
                Geen taalgegevens
                beschikbaar.
              </p>
            )}
          </section>

          <section className="stat-block">
            <h3>
              🏆 Taal-podium per
              Slaajaan
            </h3>

            <select
              value={
                selectedPerson ?? ""
              }
              onChange={(event) =>
                setSelectedPerson(
                  event.target.value ||
                    null,
                )
              }
            >
              <option value="">
                Kies een vriend
              </option>

              {individualLists.map(
                (list, index) => (
                  <option
                    key={`${list.name}-${index}`}
                    value={list.name}
                  >
                    {list.name}
                  </option>
                ),
              )}
            </select>

            {friendLanguagePodium &&
              friendLanguagePodium.length >
                0 && (
                <div className="language-podium">
                  {friendLanguagePodium.map(
                    (
                      language,
                      index,
                    ) => {
                      const maximum =
                        friendLanguagePodium[0]
                          .count;

                      const height =
                        80 +
                        (language.count /
                          maximum) *
                          80;

                      const flag =
                        languageToFlagImg(
                          language.language,
                        );

                      return (
                        <div
                          key={
                            language.language
                          }
                          className={`podium-block place-${
                            index + 1
                          }`}
                          style={{
                            height: `${height}px`,
                          }}
                        >
                          <div className="medal">
                            {index === 0
                              ? "🥇"
                              : index === 1
                                ? "🥈"
                                : "🥉"}
                          </div>

                          <div className="flag">
                            {flag ? (
                              <img
                                src={
                                  flag
                                }
                                alt=""
                                width={20}
                                height={15}
                              />
                            ) : (
                              "🌍"
                            )}
                          </div>

                          <div className="language">
                            {
                              language.language
                            }
                          </div>

                          <div className="count">
                            {
                              language.count
                            }
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              )}
          </section>

          <section className="stat-block">
            <h3>
              🌍 Landen van artiesten
              (Top 100)
            </h3>

            {countryStats.map(
              (country) => {
                const code =
                  COUNTRY_CODE_MAP[
                    country.country
                  ];

                return (
                  <div
                    key={
                      country.country
                    }
                    className="country-row"
                  >
                    <span className="flag">
                      {code ? (
                        <img
                          src={countryToFlagImg(
                            code,
                          )}
                          alt=""
                          width={20}
                          height={15}
                        />
                      ) : (
                        "🌍"
                      )}
                    </span>

                    <span className="country-name">
                      {country.country}
                    </span>

                    <div className="country-bar">
                      <div
                        style={{
                          width: `${country.count * 4}px`,
                        }}
                      />
                    </div>

                    <span className="count">
                      {country.count}
                    </span>
                  </div>
                );
              },
            )}
          </section>
        </>
      )}
    </div>
  );
}
