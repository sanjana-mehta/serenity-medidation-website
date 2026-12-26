import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  CalendarDays,
  UserRound,
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { Brand, Busy, Notice } from "./components/UI";
import {
  centre,
  programs as initialPrograms,
  instructors as initialTeachers,
} from "./content";
import { db, result, friendly } from "./backend";
import Home from "./Home";
import Booking from "./Booking";
import Member from "./Member";
import { About, Programs, Instructors, Gallery, Contact } from "./Pages";
import "./style.css";
const nav = [
  ["Home", "/"],
  ["About", "/about"],
  ["Programs", "/programs"],
  ["Instructors", "/instructors"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
];
const descriptions = {
  Home: "Discover Serenity Meditation & Wellness Centre. Explore mindful practices, welcoming instructors and upcoming workshops.",
  About: "Discover the philosophy, facilities and gentle approach at Serenity.",
  Programs:
    "Compare eight guided meditation, breathing and yoga programs and book a session.",
  Instructors:
    "Explore sample instructor profiles, specializations and available sessions.",
  Gallery:
    "View Serenity’s nature-inspired studio, garden and practice gallery.",
  Contact:
    "Contact Serenity reception or send a message to a meditation instructor.",
  Member: "Sign in to manage your upcoming meditation sessions and bookings.",
};
function Footer() {
  const [state, setState] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  async function subscribe(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setState("");
    try {
      await result(
        db.rpc("subscribe", { address: new FormData(form).get("email") }),
      );
      form.reset();
      setState("You’re on the demo newsletter list.");
      setError(false);
    } catch (e) {
      setState(friendly(e));
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              {centre.address}
              <br />
              {centre.email}
              <br />
              {centre.phone}
            </p>
            <small>Sample centre details</small>
          </div>
          <div>
            <h4>Explore</h4>
            {nav.slice(1).map(([t, u]) => (
              <Link key={u} to={u}>
                {t}
              </Link>
            ))}
          </div>
          <div>
            <h4>Community</h4>
            <Link to="/member">Member space</Link>
            {Object.entries(centre.socials).map(([t, u]) => (
              <a key={t} href={u} target="_blank" rel="noreferrer">
                {t} <ArrowUpRight size={13} />
              </a>
            ))}
            <small>Sample social links</small>
          </div>
          <div>
            <h4>Stay connected</h4>
            <p>Occasional notes on classes and workshops.</p>
            <form onSubmit={subscribe} className="newsletter">
              <input
                name="email"
                type="email"
                required
                maxLength="254"
                aria-label="Newsletter email address"
                placeholder="Your email address"
              />
              <button aria-label="Subscribe to newsletter" disabled={busy}>
                <Busy active={busy}>
                  <ArrowRight size={19} />
                </Busy>
              </button>
            </form>
            {state && <Notice error={error}>{state}</Notice>}
          </div>
        </div>
        <div className="footer-base">
          <span>
            © {new Date().getFullYear()} Serenity Meditation & Wellness Centre
          </span>
          <span>Demo centre · Sample programs, people and events</span>
        </div>
      </div>
    </footer>
  );
}
function App() {
  const loc = useLocation();
  const [menu, setMenu] = useState(false),
    [booking, setBooking] = useState(null),
    [bookingVersion, booked] = useState(0),
    [user, setUser] = useState(null),
    [authReady, setAuthReady] = useState(false),
    [programs, setPrograms] = useState(initialPrograms),
    [instructors, setInstructors] = useState(initialTeachers),
    [events, setEvents] = useState([]),
    [catalogError, setCatalogError] = useState(""),
    [reload, setReload] = useState(0);
  useEffect(() => {
    let alive = true;
    Promise.all([
      result(db.from("programs").select("*").order("position")),
      result(db.from("instructors").select("*").order("name")),
      result(
        db
          .from("events")
          .select("*")
          .gte("event_date", new Date().toISOString().slice(0, 10))
          .order("event_date"),
      ),
    ])
      .then(([p, t, e]) => {
        if (alive) {
          setPrograms(p);
          setInstructors(t);
          setEvents(e);
          setCatalogError("");
        }
      })
      .catch(() => {
        if (alive)
          setCatalogError(
            "Showing sample programs while the centre reconnects.",
          );
      });
    return () => {
      alive = false;
    };
  }, [reload]);
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user || null);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    setMenu(false);
    const name =
      nav.find((n) => n[1] === loc.pathname)?.[0] ||
      (loc.pathname === "/member" ? "Member" : "Page not found");
    document.title =
      name === "Home"
        ? "Serenity | Meditation & Wellness Centre"
        : name + " | Serenity Meditation & Wellness Centre";
    document.querySelector('meta[name="description"]').content =
      descriptions[name] || "Discover Serenity.";
    if (loc.hash)
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(loc.hash.slice(1)))
          ?.scrollIntoView(),
      );
    else window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);
  const onBook = (program, date, time) => {
      setMenu(false);
      setBooking({ program, date, time });
    },
    props = { programs, instructors, events, onBook };
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav aria-label="Main navigation" className="desktop-nav">
            {nav.map(([t, u]) => (
              <NavLink end key={u} to={u}>
                {t}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Link
              className="account"
              aria-label={user ? "Member dashboard" : "Member login"}
              to="/member"
            >
              <UserRound size={19} strokeWidth={1.5} />
            </Link>
            <button className="btn header-book" onClick={() => onBook()}>
              <CalendarDays size={15} />
              Book a Session
            </button>
            <button
              className="menu-btn icon-btn"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {[...nav, ["Member space", "/member"]].map(([t, u]) => (
              <NavLink key={u} end to={u} onClick={() => setMenu(false)}>
                {t}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main id="main">
        {catalogError && (
          <div className="connection">
            {catalogError}{" "}
            <button onClick={() => setReload((n) => n + 1)}>Retry</button>
          </div>
        )}
        <Routes>
          <Route path="/" element={<Home {...props} />} />
          <Route path="/about" element={<About {...props} />} />
          <Route path="/programs" element={<Programs {...props} />} />
          <Route path="/instructors" element={<Instructors {...props} />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route
            path="/contact"
            element={<Contact instructors={instructors} />}
          />
          <Route
            path="/member"
            element={
              <Member
                bookingVersion={bookingVersion}
                user={user}
                authReady={authReady}
                {...props}
              />
            }
          />
          <Route
            path="*"
            element={
              <div className="container section">
                <h1>Page not found</h1>
                <Link to="/" className="line-link">
                  Return home <ArrowRight size={16} />
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
      {booking && (
        <Booking
          onBooked={() => booked((v) => v + 1)}
          initial={booking}
          programs={programs}
          instructors={instructors}
          user={user}
          close={() => setBooking(null)}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
