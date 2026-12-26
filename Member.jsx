import React, { useEffect, useState } from "react";
import { ArrowRight, UserRound, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { db, result, friendly } from "./backend";
import {
  Intro,
  Kicker,
  Notice,
  Busy,
  Dialog,
  dateLabel,
  timeLabel,
} from "./components/UI";
export default function Member({
  user,
  programs,
  onBook,
  authReady,
  bookingVersion,
}) {
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [cancel, setCancel] = useState(null),
    [items, setItems] = useState(null),
    [version, refresh] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    setItems(null);
    if (user)
      result(
        db
          .from("bookings")
          .select("id,program_id,session_date,session_time,participants,status")
          .eq("user_id", user.id)
          .order("session_date")
          .order("session_time"),
      )
        .then((r) => {
          if (live) setItems(r);
        })
        .catch((e) => {
          if (live) setError(friendly(e));
        });
    return () => {
      live = false;
    };
  }, [user?.id, version, bookingVersion]);
  async function auth(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setNotice("");
    setError("");
    try {
      if (mode === "register") {
        if (f.name.trim().length < 2)
          throw new Error("Please enter your full name.");
        const r = await result(
          db.auth.signUp({
            email: f.email.trim(),
            password: f.password,
            options: {
              data: { name: f.name.trim() },
              emailRedirectTo: location.origin + "/member",
            },
          }),
        );
        if (!r.session)
          setNotice(
            "Check your email to confirm your registration, then sign in.",
          );
      } else
        await result(
          db.auth.signInWithPassword({
            email: f.email.trim(),
            password: f.password,
          }),
        );
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setError("");
    try {
      await result(db.rpc("cancel_session", { booking_id: cancel }));
      setCancel(null);
      refresh((v) => v + 1);
      setNotice("Your booking has been cancelled.");
    } catch (e) {
      setCancel(null);
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  }
  if (!authReady)
    return <div className="container section">Loading member area…</div>;
  if (!user)
    return (
      <div className="member-shell">
        <div className="auth-panel">
          <Kicker>Member space</Kicker>
          <h1>{mode === "login" ? "Welcome back" : "Create an account"}</h1>
          <p>Manage your Serenity bookings in one quiet place.</p>
          <div className="switch-tabs">
            {["login", "register"].map((m) => (
              <button
                key={m}
                className={m === mode ? "active" : ""}
                onClick={() => {
                  setMode(m);
                  setNotice("");
                  setError("");
                }}
              >
                {m === "login" ? "Sign in" : "Register"}
              </button>
            ))}
          </div>
          <form key={mode} onSubmit={auth}>
            {mode === "register" && (
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength="2"
                  maxLength="100"
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength="254"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                type="password"
                minLength={mode === "register" ? 8 : 1}
                maxLength="128"
                required
              />
              {mode === "register" && <small>Use at least 8 characters.</small>}
            </label>
            {error && <Notice error>{error}</Notice>}
            {notice && <Notice>{notice}</Notice>}
            <button disabled={busy} className="btn primary w-full">
              <Busy active={busy}>
                {mode === "login" ? "Sign in" : "Create account"}
              </Busy>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    );
  const future = (b) =>
    new Date(b.session_date + "T" + b.session_time + "Z") > new Date() &&
    b.status === "confirmed";
  return (
    <div className="container member-page">
      <Intro
        tag="Member dashboard"
        title={
          "Welcome, " +
          (user.user_metadata?.name?.split(" ")[0] || "friend") +
          "."
        }
      >
        Your bookings with Serenity.
      </Intro>
      <div className="dashboard-actions">
        <button className="btn primary" onClick={() => onBook()}>
          Book a Session <ArrowRight size={16} />
        </button>
        <button
          className="btn outline"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await result(db.auth.signOut());
              navigate("/");
            } catch (e) {
              setError(friendly(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Sign out
        </button>
      </div>
      {error && (
        <Notice error>
          {error}{" "}
          <button
            className="text-btn"
            onClick={() => {
              setError("");
              refresh((v) => v + 1);
            }}
          >
            Retry
          </button>
        </Notice>
      )}
      {notice && <Notice>{notice}</Notice>}
      {items === null ? (
        <p>Loading bookings…</p>
      ) : (
        ["Upcoming sessions", "Booking history"].map((title, i) => (
          <section className="dashboard-list" key={title}>
            <h2>{title}</h2>
            {!items.some((b) => (i ? !future(b) : future(b))) && (
              <p>
                {i ? "No previous bookings." : "You have no upcoming sessions."}
              </p>
            )}
            {items
              .filter((b) => (i ? !future(b) : future(b)))
              .map((b) => (
                <article key={b.id}>
                  <CalendarDays />
                  <div>
                    <h3>{programs.find((p) => p.id === b.program_id)?.name}</h3>
                    <p>
                      {dateLabel(b.session_date)} · {timeLabel(b.session_time)}{" "}
                      UTC · {b.participants} participant
                      {b.participants > 1 ? "s" : ""}
                    </p>
                    <small>
                      {b.status === "cancelled" ? "Cancelled" : "Confirmed"} ·
                      Ref {b.id}
                    </small>
                  </div>
                  {!i && (
                    <button
                      className="btn outline"
                      onClick={() => setCancel(b.id)}
                    >
                      Cancel booking
                    </button>
                  )}
                </article>
              ))}
          </section>
        ))
      )}
      {cancel && (
        <Dialog
          title="Cancel booking"
          close={() => {
            if (!busy) setCancel(null);
          }}
        >
          <div className="dialog-pad">
            <Kicker>Your booking</Kicker>
            <h2>Cancel this session?</h2>
            <p>
              Your place will be released. You can book a new session at any
              time.
            </p>
            <div className="form-actions">
              <button
                className="btn outline"
                disabled={busy}
                onClick={() => setCancel(null)}
              >
                Keep booking
              </button>
              <button className="btn primary" disabled={busy} onClick={remove}>
                <Busy active={busy}>Yes, cancel</Busy>
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
