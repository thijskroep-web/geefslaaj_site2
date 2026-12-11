import Navbar from "../components/Navbar";

export default function Events() {
  return (
    <>
      <Navbar />

      <main className="agenda-page">
        <div className="agenda-container">
          <iframe
            src="https://calendar.google.com/calendar/embed?src=geefslaaj%40gmail.com&ctz=Europe%2FAmsterdam"
            style={{ border: 0 }}
            width="100%"
            height="700"
            frameBorder="0"
            scrolling="no"
            title="Geef Slaaj Agenda"
          />
        </div>
      </main>
    </>
  );
}