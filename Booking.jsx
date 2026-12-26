import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, CalendarDays, Check, Leaf } from "lucide-react";
import {
  Dialog,
  Kicker,
  Busy,
  Notice,
  dateLabel,
  timeLabel,
} from "./components/UI";
import { db, result, friendly } from "./backend";
import { slots } from "./content";
export const utcDate = (offset = 0) =>
  new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
export default function Booking({
  initial,
  programs,
  instructors,
  user,
  close,
  onBooked,
}) {
  const [step, setStep] = useState(1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [ref] = useState(() => crypto.randomUUID());
  const [f, setF] = useState({
    program: initial.program || programs[0].id,
    date: initial.date || "",
    time: initial.time || "",
    party: 1,
    name: user?.user_metadata?.name || "",
    email: user?.email || "",
    phone: "",
    message: "",
  });
  const p = programs.find((x) => x.id === f.program),
    instructor = instructors.find((x) => x.id === p.instructor_id);
  const set = (k, v) => {
    setError("");
    setF((old) => ({
      ...old,
      [k]: v,
      ...(k === "program" && v === "personal" ? { party: 1 } : {}),
      ...(k === "date" ? { time: "" } : {}),
    }));
  };
  const [available, setAvailable] = useState(null),
    [loadingTimes, setLoadingTimes] = useState(false),
    [refreshTimes, setRefreshTimes] = useState(0);
  useEffect(() => {
    let live = true;
    setAvailable(null);
    if (!f.date) {
      setLoadingTimes(false);
      return;
    }
    setLoadingTimes(true);
    result(
      db.rpc("session_availability", {
        program: f.program,
        preferred_date: f.date,
      }),
    )
      .then((rows) => {
        if (live)
          setAvailable(
            Object.fromEntries(
              rows.map((r) => [r.slot.slice(0, 5), r.remaining]),
            ),
          );
      })
      .catch((e) => {
        if (live) setError(friendly(e));
      })
      .finally(() => {
        if (live) setLoadingTimes(false);
      });
    return () => {
      live = false;
    };
  }, [f.program, f.date, refreshTimes]);
  const field = (k) => ({
    value: f[k],
    onChange: (e) => set(k, e.target.value),
  });
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (
      !f.time ||
      !available ||
      Number(f.party) > available[f.time] ||
      new Date(f.date + "T" + f.time + ":00Z") <= new Date()
    ) {
      setError("Choose an available future time.");
      setStep(1);
      return;
    }
    if (step === 1) {
      setStep(2);
      return;
    }
    if (
      f.name.trim().length < 2 ||
      f.phone.replace(/\D/g, "").length < 7 ||
      f.phone.replace(/\D/g, "").length > 15
    ) {
      setError("Enter your name and a phone number with 7–15 digits.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await result(
        db.rpc("book_session", {
          request_id: ref,
          program: p.id,
          visitor: f.name,
          address: f.email,
          telephone: f.phone,
          preferred_date: f.date,
          preferred_time: f.time,
          party: Number(f.party),
          note: f.message,
        }),
      );
      onBooked();
      setStep(3);
    } catch (e) {
      setError(friendly(e));
      if (/places/.test(e.message)) {
        setStep(1);
        setRefreshTimes((v) => v + 1);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title="Book a session"
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="dialog-pad">
        {step === 3 ? (
          <div className="success">
            <span className="success-icon">
              <Check />
            </span>
            <Kicker>Booking confirmation</Kicker>
            <h2>Your session is booked.</h2>
            <p>
              Thank you, {f.name.split(" ")[0]}. Your sample session has been
              saved.
            </p>
            <div className="summary">
              <b>{p.name}</b>
              <p>
                {dateLabel(f.date)} · {timeLabel(f.time)} UTC
              </p>
              <p>
                {f.party} participant{f.party > 1 ? "s" : ""} · {p.duration}{" "}
                minutes
              </p>
              <small>Booking reference</small>
              <code>{ref}</code>
            </div>
            {user ? (
              <Link to="/member" className="btn primary" onClick={close}>
                View my bookings <ArrowRight size={16} />
              </Link>
            ) : (
              <button className="btn primary" onClick={close}>
                Done <Check size={16} />
              </button>
            )}
          </div>
        ) : (
          <>
            <Kicker>Book a session · {step} of 2</Kicker>
            <h2>{step === 1 ? "Choose your practice" : "Your details"}</h2>
            <p className="subtle">
              {step === 1
                ? "Select a sample session. All times are in UTC."
                : "Add your contact details to complete this sample booking."}
            </p>
            <form onSubmit={submit}>
              {step === 1 ? (
                <>
                  <label>
                    Program
                    <select aria-label="Program" {...field("program")}>
                      {programs.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="booking-detail">
                    <Leaf size={19} />
                    <span>
                      {p.duration} minutes · {p.format}
                      <br />
                      <small>With {instructor?.name}</small>
                    </span>
                  </div>
                  <div className="form-grid">
                    <label>
                      Preferred date
                      <input
                        type="date"
                        min={utcDate()}
                        max={utcDate(365)}
                        required
                        {...field("date")}
                      />
                    </label>
                    <label>
                      Participants
                      <select aria-label="Participants" {...field("party")}>
                        {Array.from(
                          { length: p.id === "personal" ? 1 : 12 },
                          (_, i) => (
                            <option key={i}>{i + 1}</option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                  <fieldset>
                    <legend>Preferred time</legend>
                    <div className="times">
                      {slots.map((t) => (
                        <label key={t} className={f.time === t ? "chosen" : ""}>
                          <input
                            type="radio"
                            name="slot"
                            value={t}
                            required
                            checked={f.time === t}
                            disabled={
                              !available ||
                              Number(f.party) > available[t] ||
                              new Date(f.date + "T" + t + ":00Z") <= new Date()
                            }
                            onChange={() => set("time", t)}
                          />
                          {timeLabel(t)}
                        </label>
                      ))}
                    </div>
                    {loadingTimes && (
                      <small role="status">Checking available places…</small>
                    )}
                    {f.date && !loadingTimes && !available && (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => {
                          setError("");
                          setRefreshTimes((v) => v + 1);
                        }}
                      >
                        Retry availability
                      </button>
                    )}
                    {available &&
                      slots.every((t) => available[t] < Number(f.party)) && (
                        <small>
                          No times have enough places. Choose another day or
                          group size.
                        </small>
                      )}
                    {!f.date && (
                      <small>Select a date to see available times.</small>
                    )}
                  </fieldset>
                </>
              ) : (
                <>
                  <div className="booking-detail">
                    <CalendarDays size={20} />
                    <span>
                      {p.name}
                      <br />
                      <small>
                        {dateLabel(f.date)} · {timeLabel(f.time)} UTC ·{" "}
                        {f.party} guest{f.party > 1 ? "s" : ""}
                      </small>
                    </span>
                  </div>
                  <label>
                    Full name
                    <input
                      required
                      minLength="2"
                      maxLength="100"
                      autoComplete="name"
                      {...field("name")}
                    />
                  </label>
                  <div className="form-grid">
                    <label>
                      Email address
                      <input
                        required
                        type="email"
                        maxLength="254"
                        autoComplete="email"
                        {...field("email")}
                      />
                    </label>
                    <label>
                      Phone number
                      <input
                        required
                        type="tel"
                        pattern="[+0-9\s\(\)\-]{7,30}"
                        autoComplete="tel"
                        {...field("phone")}
                      />
                    </label>
                  </div>
                  <label>
                    Additional message <small>(optional)</small>
                    <textarea maxLength="1500" rows="3" {...field("message")} />
                  </label>
                </>
              )}
              {error && <Notice error>{error}</Notice>}
              <div className="form-actions">
                {step === 2 && (
                  <button
                    type="button"
                    className="btn outline"
                    disabled={busy}
                    onClick={() => {
                      setError("");
                      setStep(1);
                    }}
                  >
                    <ArrowLeft size={15} />
                    Back
                  </button>
                )}
                <button className="btn primary" disabled={busy}>
                  <Busy active={busy}>
                    {step === 1
                      ? "Continue"
                      : busy
                        ? "Booking…"
                        : "Confirm booking"}
                  </Busy>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </Dialog>
  );
}
