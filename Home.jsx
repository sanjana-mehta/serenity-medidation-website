import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  Leaf,
  Sun,
  UsersRound,
  Sprout,
  Plus,
  Minus,
  MapPin,
} from "lucide-react";
import {
  Photo,
  Kicker,
  ProgramCard,
  dateLabel,
  timeLabel,
} from "./components/UI";
import { faq } from "./content";
const slides = [
  ["studio", "The meditation hall"],
  ["garden", "The quiet garden"],
  ["gardens", "The lakeside retreat"],
];
export function Benefits() {
  return (
    <div className="benefit-wrap">
      <div className="container benefits">
        {[
          [Leaf, "Calm your mind", "Make space for stillness."],
          [Sun, "Restore your balance", "Reconnect body and breath."],
          [UsersRound, "Find your community", "Grow in a welcoming space."],
        ].map(([I, h, d]) => (
          <div className="benefit" key={h}>
            <span>
              <I size={26} strokeWidth={1.35} />
            </span>
            <div>
              <h3>{h}</h3>
              <p>{d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Faq() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="section faq container">
      <div>
        <Kicker>Before you visit</Kicker>
        <h2>Common questions</h2>
      </div>
      <div>
        {faq.map(([q, a], i) => (
          <div className="faq-item" key={q}>
            <button
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? -1 : i)}
            >
              {q}
              {open === i ? <Minus /> : <Plus />}
            </button>
            {open === i && <p>{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
export function TeacherCard({ teacher: t }) {
  return (
    <Link className="teacher-card" to={"/instructors#" + t.id}>
      <Photo id={t.image} alt={"Illustrative portrait for " + t.name} />
      <div>
        <h3>{t.name}</h3>
        <p>{t.focus}</p>
      </div>
      <ArrowUpRight size={19} />
    </Link>
  );
}
export default function Home({ programs, instructors, events, onBook }) {
  const [slide, setSlide] = useState(0);
  return (
    <>
      <section className="hero" aria-label="Serenity retreat">
        <Photo
          key={slide}
          id={slides[slide][0]}
          alt={slides[slide][1]}
          priority
          className="hero-img"
        />
        <div className="hero-shade" />
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="hero-label">
              <Sprout size={15} /> A MINDFUL RETREAT
            </span>
            <h1>
              Find Your
              <br />
              <em>Inner Peace.</em>
            </h1>
            <p>
              Reconnect with yourself through meditation,
              <br className="desktop-br" /> mindfulness, and mindful living.
            </p>
            <div className="hero-actions">
              <Link to="/programs" className="btn pale">
                Explore Programs <ArrowRight size={17} />
              </Link>
              <button className="btn glass" onClick={() => onBook()}>
                <CalendarDays size={16} /> Book a Session
              </button>
            </div>
          </div>
          <div className="hero-bottom">
            <a href="#featured">
              <ArrowDown size={14} /> SCROLL TO EXPLORE
            </a>
            <div className="carousel">
              <span className="slide-num">
                0{slide + 1} <i /> <b>03</b>
              </span>
              <button
                aria-label="Previous retreat image"
                onClick={() => setSlide((slide + 2) % 3)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Next retreat image"
                onClick={() => setSlide((slide + 1) % 3)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      </section>
      <Benefits />
      <section id="featured" className="section container featured">
        <div className="section-head">
          <div>
            <Kicker>Our programs</Kicker>
            <h2>Discover Your Practice</h2>
          </div>
          <Link className="line-link" to="/programs">
            View all programs <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="grid cards md:grid-cols-3">
          {programs.slice(0, 3).map((p) => (
            <ProgramCard key={p.id} p={p} onBook={onBook} />
          ))}
        </div>
      </section>
      <section className="about-panel">
        <div className="container split">
          <Photo
            id="room"
            alt="An inviting lounge with plants and natural light"
          />
          <div>
            <Kicker>About Serenity</Kicker>
            <h2>
              A quieter place
              <br />
              to begin.
            </h2>
            <p>
              Serenity is a meditation and wellness centre built around a simple
              idea. A little space to pause can change how we meet the day.
            </p>
            <p>
              Come as you are for guided meditation, gentle yoga and shared
              moments of stillness.
            </p>
            <Link className="line-link" to="/about">
              Explore the centre <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-head">
          <div>
            <Kicker>Our instructors</Kicker>
            <h2>Meet your guides</h2>
          </div>
          <Link className="line-link" to="/instructors">
            View profiles <ArrowUpRight size={17} />
          </Link>
        </div>
        <p className="sample-note">
          Sample instructor profiles · illustrative portraits
        </p>
        <div className="grid cards md:grid-cols-3">
          {instructors.map((t) => (
            <TeacherCard key={t.id} teacher={t} />
          ))}
        </div>
      </section>
      <section className="testimonial">
        <Kicker>Community reflections · Sample testimonial</Kicker>
        <blockquote>
          “I came looking for a quiet hour and left with a breathing practice I
          could take home.”
        </blockquote>
        <p>
          Alex M. <span>·</span> Sample participant
        </p>
      </section>
      <section className="section container">
        <div className="section-head">
          <div>
            <Kicker>Events & workshops</Kicker>
            <h2>On the calendar</h2>
          </div>
        </div>
        <div className="grid cards md:grid-cols-2">
          {events.map((e) => (
            <article className="event" key={e.id}>
              <div className="date-tile">
                <small>
                  {new Date(e.event_date + "T12:00Z").toLocaleDateString("en", {
                    month: "short",
                    timeZone: "UTC",
                  })}
                </small>
                <b>{e.event_date.slice(8, 10)}</b>
              </div>
              <div>
                <div className="meta">
                  Sample event · {timeLabel(e.event_time)} UTC
                </div>
                <h3>{e.name}</h3>
                <p>{e.description}</p>
                <button
                  className="text-btn"
                  onClick={() =>
                    onBook(e.program_id, e.event_date, e.event_time.slice(0, 5))
                  }
                >
                  Book workshop <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          ))}
          {!events.length && <p>New dates will be announced here.</p>}
        </div>
      </section>
      <Faq />
    </>
  );
}
