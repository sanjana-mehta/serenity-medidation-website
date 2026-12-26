import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Leaf,
  Heart,
  Sun,
  ChevronLeft,
  ChevronRight,
  Expand,
  Search,
} from "lucide-react";
import {
  Photo,
  Intro,
  Kicker,
  ProgramCard,
  Notice,
  Busy,
  Dialog,
} from "./components/UI";
import { centre, gallery } from "./content";
import { db, result, friendly } from "./backend";
import { Faq } from "./Home";
export function About() {
  return (
    <>
      <div className="container">
        <Intro tag="About the centre" title="Space to slow down.">
          A nature-inspired home for meditation, mindful movement and everyday
          wellbeing.
        </Intro>
        <div className="about-image">
          <Photo
            priority
            id="studio"
            alt="A concept rendering of Serenity’s garden-facing meditation hall"
          />
        </div>
        <div className="section split about-story">
          <div>
            <Kicker>Our philosophy</Kicker>
            <h2>
              Room for every
              <br />
              kind of beginning.
            </h2>
          </div>
          <div>
            <p>
              At Serenity, we make time for the simple act of paying attention.
              Our approach brings together guided stillness, breathing awareness
              and gentle movement, with room to adapt each practice to the
              person who arrives.
            </p>
            <p>
              Our mission is to make mindfulness approachable. Our vision is a
              community where people can meet everyday life with a little more
              patience and care.
            </p>
          </div>
        </div>
        <div className="values grid md:grid-cols-3">
          {[
            [
              Leaf,
              "A gentle approach",
              "Begin with a breath, find a comfortable seat and follow guidance at your own pace.",
            ],
            [
              Sun,
              "Thoughtful spaces",
              "Explore a light-filled meditation hall, a movement studio, a garden and a quiet lounge.",
            ],
            [
              Heart,
              "Personal attention",
              "Choose a group session, a private practice or a beginner class with time for questions.",
            ],
          ].map(([I, t, p]) => (
            <article key={t}>
              <I />
              <h3>{t}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </div>
      <Faq />
    </>
  );
}
export function Programs({ programs, instructors, onBook }) {
  const [category, setCategory] = useState("All programs"),
    [q, setQ] = useState("");
  const list = programs.filter(
    (p) =>
      (category === "All programs" || p.category === category) &&
      p.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="container page">
      <Intro tag="Our programs" title="Discover Your Practice">
        Find a gentle starting point or deepen a familiar practice with our
        guided sessions.
      </Intro>
      <div className="filterbar">
        <div className="filters">
          {[
            "All programs",
            "Meditation",
            "Movement",
            "Breathwork",
            "Workshop",
          ].map((c) => (
            <button
              aria-pressed={c === category}
              className={c === category ? "active" : ""}
              key={c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="Search programs"
            placeholder="Search programs"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>
      <div className="grid cards md:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <ProgramCard
            key={p.id}
            p={p}
            full
            onBook={onBook}
            instructor={instructors.find((t) => t.id === p.instructor_id)}
          />
        ))}
      </div>
      {!list.length && (
        <div className="empty">
          <p>No programs match your search.</p>
          <button
            className="btn outline"
            onClick={() => {
              setQ("");
              setCategory("All programs");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
export function Instructors({ instructors, programs, onBook }) {
  return (
    <div className="container page">
      <Intro tag="Our instructors" title="Meet your guides">
        A gentle introduction to the people and practices that shape Serenity.
      </Intro>
      <p className="sample-note">
        Sample biographies and illustrative portraits. Verified qualifications
        can be added to each profile.
      </p>
      <div className="profiles">
        {instructors.map((t) => (
          <article id={t.id} key={t.id}>
            <Photo id={t.image} alt={"Illustrative portrait for " + t.name} />
            <div>
              <Kicker>{t.focus}</Kicker>
              <h2>{t.name}</h2>
              <p>{t.bio}</p>
              {t.qualifications && <p>{t.qualifications}</p>}
              <h4>Available sessions</h4>
              <div className="session-chips">
                {programs
                  .filter((p) => p.instructor_id === t.id)
                  .map((p) => (
                    <button key={p.id} onClick={() => onBook(p.id)}>
                      {p.name}
                      <ArrowUpRight size={13} />
                    </button>
                  ))}
              </div>
              <Link className="line-link" to={"/contact?instructor=" + t.id}>
                Contact {t.name.split(" ")[0]} <ArrowUpRight size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
export function Gallery() {
  const [category, setCategory] = useState("All images"),
    [selected, setSelected] = useState(null);
  const list = gallery.filter(
    (g) => category === "All images" || g.type === category,
  );
  const step = (d) => setSelected((i) => (i + d + list.length) % list.length);
  return (
    <div className="container page">
      <Intro tag="Gallery" title="A glimpse of Serenity">
        Explore the spaces, surroundings and shared practices that inspire our
        centre.
      </Intro>
      <div className="filters">
        {["All images", "Spaces", "Nature", "Practice"].map((c) => (
          <button
            className={c === category ? "active" : ""}
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
            key={c}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="gallery-grid">
        {list.map((g, i) => (
          <button key={g.image} onClick={() => setSelected(i)}>
            <Photo id={g.image} alt={g.name} />
            <span>
              {g.name}
              <Expand size={16} />
            </span>
          </button>
        ))}
      </div>
      <p className="sample-note">
        Licensed photographs illustrate the spaces and practices that inspire
        this sample centre.
      </p>
      {selected !== null && (
        <Dialog
          title={list[selected].name}
          className="lightbox"
          close={() => setSelected(null)}
        >
          <Photo priority id={list[selected].image} alt={list[selected].name} />
          <div>
            <button
              className="icon-btn"
              onClick={() => step(-1)}
              aria-label="Previous gallery image"
            >
              <ChevronLeft />
            </button>
            <p>
              {list[selected].name}
              <small>
                {list[selected].credit ? (
                  <>
                    <a
                      href={list[selected].source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {list[selected].credit}
                    </a>{" "}
                    ·{" "}
                    <a
                      href={list[selected].licenseUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {list[selected].license}
                    </a>{" "}
                    · resized WebP
                  </>
                ) : (
                  "Licensed stock photograph"
                )}{" "}
                · {selected + 1} / {list.length}
              </small>
            </p>
            <button
              className="icon-btn"
              onClick={() => step(1)}
              aria-label="Next gallery image"
            >
              <ChevronRight />
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
export function Contact({ instructors }) {
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [error, setError] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget,
      f = Object.fromEntries(new FormData(form));
    setMsg("");
    setBusy(true);
    try {
      if (f.name.trim().length < 2 || f.body.trim().length < 5)
        throw new Error(
          "Please enter your name and a message of at least five characters.",
        );
      await result(
        db.rpc("contact_centre", {
          visitor: f.name,
          address: f.email,
          recipient: f.instructor || null,
          body: f.body,
        }),
      );
      form.reset();
      setError(false);
      setMsg("Your message has been saved in the demo centre inbox.");
    } catch (e) {
      setError(true);
      setMsg(friendly(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <Intro tag="Contact" title="Get in touch">
        Ask about a practice, reach an instructor or plan your first visit.
      </Intro>
      <div className="contact-grid">
        <form className="form-panel" onSubmit={send}>
          <h2>Send a message</h2>
          <div className="form-grid">
            <label>
              Full name
              <input
                name="name"
                required
                autoComplete="name"
                minLength="2"
                maxLength="100"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength="254"
              />
            </label>
          </div>
          <label>
            Recipient
            <select
              aria-label="Recipient"
              name="instructor"
              defaultValue={params.get("instructor") || ""}
            >
              <option value="">Centre reception</option>
              {instructors.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Your message
            <textarea
              name="body"
              rows="5"
              required
              minLength="5"
              maxLength="2000"
            />
          </label>
          {msg && <Notice error={error}>{msg}</Notice>}
          <button disabled={busy} className="btn primary">
            <Busy active={busy}>Send message</Busy>
            <ArrowRight size={16} />
          </button>
        </form>
        <aside className="contact-details">
          <Kicker>Visit the centre</Kicker>
          <h2>Centre details</h2>
          <small>Editable sample contact information</small>
          {[
            [MapPin, "Address", centre.address],
            [Phone, "Phone", centre.phone],
            [Mail, "Email", centre.email],
            [Clock3, "Opening hours", centre.openingHours + " UTC"],
          ].map(([I, k, v]) => (
            <div key={k}>
              <I size={20} />
              <p>
                <b>{k}</b>
                {v}
              </p>
            </div>
          ))}
          {centre.mapsEmbedUrl ? (
            <iframe
              title="Google Maps location of Serenity"
              src={centre.mapsEmbedUrl}
              loading="lazy"
            />
          ) : (
            <div className="map-placeholder">
              <MapPin size={26} />
              <p>
                Google Maps location
                <small>Awaiting the centre’s verified address</small>
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
