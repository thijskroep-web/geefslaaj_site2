import Navbar from "../components/Navbar";
import "../styles/photos.css";

type PhotoAlbum = {
  id: number;
  title: string;
  year: number;
  cover: string;
  albumUrl: string;
};

const albums: PhotoAlbum[] = [
  
  {
    id: 1,
    title: "Geef Slaaj weekend",
    year: 2026,
    cover: "https://imgur.com/7zkYMqp.jpeg",
    albumUrl: "https://photos.app.goo.gl/8zsUpAeqjFWRQ6bp8",
  },

  {
    id: 2,
    title: "Geef Slaaj Wintersport",
    year: 2026,
    cover: "https://imgur.com/Q5ANELC.jpeg",
    albumUrl: "https://photos.app.goo.gl/DH5f66nawTjJuE8w9",
  },

  {
    id: 3,
    title: "Lowlands 2025",
    year: 2025,
    cover: "https://i.imgur.com/l4KLOKP.jpeg",
    albumUrl: "https://photos.app.goo.gl/Rtpz89WFg1ZWUPa28",
  },
  
  {
    id: 4,
    title: "Colours of Slaaj (roadtrip 2022)",
    year: 2022,
    cover: "https://i.imgur.com/Z37JPw3.jpeg",
    albumUrl: "https://photos.app.goo.gl/wwC6hCBpyHZCgMXs7",
  },

  /*
  Voeg nieuwe albums zo toe:

  {
    id: 2,
    title: "Zwarte Cross",
    year: 2026,
    cover: "https://i.imgur.com/JOUW_COVER.jpeg",
    albumUrl: "JOUW_GOOGLE_PHOTOS_LINK",
  },
  */
];

export default function Photos() {
  function openAlbum(albumUrl: string) {
    window.open(
      albumUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <main className="photos-page">
      <Navbar />

      <section className="photo-albums">
        {albums.map((album) => (
          <button
            key={album.id}
            type="button"
            className="photo-album"
            onClick={() => openAlbum(album.albumUrl)}
          >
            <div className="photo-album-cover">
              <img
                src={album.cover}
                alt=""
                draggable={false}
              />

              <span className="photo-album-year">
                {album.year}
              </span>

              <div className="photo-album-overlay">
                <span className="album-photo-icon">
                  📸
                </span>
              </div>
            </div>

            <div className="photo-album-info">
              <div>
                <h2>{album.title}</h2>

                <p>
                  Bekijk fotoalbum
                </p>
              </div>

              <span className="photo-album-arrow">
                →
              </span>
            </div>
          </button>
        ))}
      </section>
    </main>
  );
}
