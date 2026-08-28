"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { POLICY, SHOP } from "@data/shop";
import { MODEL_OPTIONS, YEAR_OPTIONS } from "@data/vehicles";
import type { DayAvailability } from "@/lib/types";
import { DEMO_MODE } from "@/lib/demo";
import { fromISODate, longDate, money, slotLabel, toISODate } from "@/lib/format";
import { useWorkOrder } from "@/components/WorkOrderProvider";

const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

interface Confirmation {
  id: string;
  date: string;
  time: string;
  googleCalendarUrl: string;
  icsUrl: string;
  heldParts: string[];
  emailed: boolean;
  notificationDetail: string;
}

interface BookingWindow {
  minDate: string;
  maxDate: string;
  unavailableDates: string[];
}

export function WorkOrderDrawer() {
  const { drawerOpen, closeDrawer } = useWorkOrder();

  return (
    <>
      <div
        onClick={closeDrawer}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-200 ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Work order"
        aria-hidden={!drawerOpen}
        className={`fixed right-0 top-0 z-[31] h-full w-[min(460px,100%)] overflow-auto border-l
          border-line bg-ink p-5 transition-transform duration-drawer ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        {/* Mounting the body only while open keeps the calendar from fetching
            availability for a drawer nobody has opened. */}
        {drawerOpen && <DrawerBody />}
      </aside>
    </>
  );
}

function DrawerBody() {
  const { state, totals, setField, setLoc, removePart, removeService, closeDrawer, reset, toast } =
    useWorkOrder();

  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [window, setWindow] = useState<BookingWindow | null>(null);
  const [day, setDay] = useState<DayAvailability | null>(null);
  const [loadingDay, setLoadingDay] = useState(false);

  // Which dates the calendar should grey out.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/availability")
      .then((r) => r.json())
      .then((data: BookingWindow) => {
        if (!cancelled) setWindow(data);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load the calendar. Call the shop and we'll book it.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Slots for whichever day is selected.
  useEffect(() => {
    if (!state.date) {
      setDay(null);
      return;
    }
    let cancelled = false;
    setLoadingDay(true);
    fetch(`/api/availability?date=${state.date}`)
      .then((r) => r.json())
      .then((data: DayAvailability) => {
        if (cancelled) return;
        setDay(data);
        // If the held time is no longer offered, drop it rather than submit it.
        if (state.time && !data.slots.some((s) => s.time === state.time && s.available)) {
          setField("time", null);
        }
      })
      .catch(() => {
        if (!cancelled) setDay(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDay(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.date]);

  const disabledMatchers = useMemo(() => {
    if (!window) return [{ before: new Date(2100, 0, 1) }];
    return [
      { before: fromISODate(window.minDate) },
      { after: fromISODate(window.maxDate) },
      ...window.unavailableDates.map(fromISODate),
    ];
  }, [window]);

  const handleSubmit = useCallback(async () => {
    setError(null);

    if (state.services.length === 0 && state.parts.length === 0) {
      toast("Pick a service or add a part first");
      return;
    }
    if (!state.date || !state.time) {
      toast("Choose a date and an arrival time");
      return;
    }
    if (!state.name.trim() || !state.phone.trim()) {
      toast("We need a name and a phone number");
      return;
    }
    if (state.loc === "mobile" && !state.serviceAddress.trim()) {
      toast("Mobile service needs an address");
      return;
    }
    if (!state.policyAccepted) {
      toast("Please confirm the parts policy");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "Something went wrong. Call the shop and we'll book it.");
        return;
      }
      setConfirmation(data as Confirmation);
    } catch {
      setError("Couldn't reach the shop. Call and we'll book it by phone.");
    } finally {
      setSubmitting(false);
    }
  }, [state, toast]);

  if (confirmation) {
    return (
      <Success
        confirmation={confirmation}
        onStartAnother={() => {
          reset();
          setConfirmation(null);
        }}
        onClose={closeDrawer}
      />
    );
  }

  return (
    <div>
      <div className="mb-3.5 flex items-center justify-between">
        <div>
          <h3 className="m-0 font-display text-[26px] uppercase">Work order</h3>
          <span className="font-mono text-xs text-muted">draft · not submitted</span>
        </div>
        <button
          type="button"
          onClick={closeDrawer}
          aria-label="Close"
          className="border-0 bg-transparent text-2xl leading-none text-muted hover:text-paper"
        >
          ×
        </button>
      </div>

      {/* --- where --- */}
      <Field label="Where">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLoc("shop")}
            aria-pressed={state.loc === "shop"}
            className={`ghost flex-1 ${state.loc === "shop" ? "ghost-on" : ""}`}
          >
            In shop
          </button>
          <button
            type="button"
            onClick={() => setLoc("mobile")}
            aria-pressed={state.loc === "mobile"}
            className={`ghost flex-1 ${state.loc === "mobile" ? "ghost-on" : ""}`}
          >
            Mobile — come to me
          </button>
        </div>
      </Field>

      {/* --- vehicle --- */}
      <Field label="Your car">
        <div className="grid grid-cols-2 gap-2.5">
          <select
            aria-label="Year"
            className="input"
            value={state.year}
            onChange={(e) => setField("year", e.target.value)}
          >
            {YEAR_OPTIONS.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select
            aria-label="Model"
            className="input"
            value={state.model}
            onChange={(e) => setField("model", e.target.value)}
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
      </Field>

      <Field label="Mileage">
        <input
          className="input"
          placeholder="e.g. 112,000"
          value={state.miles}
          onChange={(e) => setField("miles", e.target.value)}
        />
      </Field>

      {/* --- calendar --- */}
      <Field label="Pick a date">
        <div className="rounded-lg border border-line bg-panel p-2">
          <DayPicker
            mode="single"
            selected={state.date ? fromISODate(state.date) : undefined}
            onSelect={(d) => {
              setField("date", d ? toISODate(d) : null);
              setField("time", null);
            }}
            disabled={disabledMatchers}
            startMonth={window ? fromISODate(window.minDate) : undefined}
            endMonth={window ? fromISODate(window.maxDate) : undefined}
            showOutsideDays
          />
        </div>
        <p className="note mt-1.5">
          Sundays, holidays and fully-booked days are greyed out. Same-day booking is by phone.
        </p>
      </Field>

      {/* --- slots --- */}
      {state.date && (
        <Field label={`Arrival time · ${longDate(state.date)}`}>
          {loadingDay && <p className="note">Checking the calendar…</p>}
          {!loadingDay && day && !day.open && (
            <p className="note">{day.reason ?? "Nothing left on this day."}</p>
          )}
          {!loadingDay && day && day.open && (
            <div className="grid grid-cols-4 gap-1.5">
              {day.slots.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  title={s.reason}
                  onClick={() => setField("time", s.time)}
                  className={`slot-btn ${state.time === s.time ? "slot-on" : ""}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </Field>
      )}

      {/* --- customer --- */}
      <Field label="Your name">
        <input
          className="input"
          autoComplete="name"
          value={state.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Phone">
          <input
            className="input"
            type="tel"
            autoComplete="tel"
            value={state.phone}
            onChange={(e) => setField("phone", e.target.value)}
          />
        </Field>
        <Field label="Email">
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={state.email}
            onChange={(e) => setField("email", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Driving from">
        <input
          className="input"
          placeholder="Brooklyn, NY"
          value={state.city}
          onChange={(e) => setField("city", e.target.value)}
        />
      </Field>

      {state.loc === "mobile" && (
        <Field label="Service address">
          <input
            className="input"
            placeholder="Where should we meet the car?"
            value={state.serviceAddress}
            onChange={(e) => setField("serviceAddress", e.target.value)}
          />
        </Field>
      )}

      <Field label="Anything we should know?">
        <input
          className="input"
          placeholder="Noise, codes, what you've done already"
          value={state.notes}
          onChange={(e) => setField("notes", e.target.value)}
        />
      </Field>

      {/* --- line items --- */}
      <div className="lines">
        {state.services.length > 0 ? (
          state.services.map((s) => (
            <div className="line" key={s.id}>
              <span>
                {s.n}
                {s.t && <span className="text-muted"> · {s.t}</span>}
                <button
                  type="button"
                  onClick={() => removeService(s.id)}
                  aria-label={`Remove ${s.n}`}
                  className="ml-2 border-0 bg-transparent text-sm text-muted hover:text-paper"
                >
                  ✕
                </button>
              </span>
              <span>{s.quote ? "quoted" : money(s.p)}</span>
            </div>
          ))
        ) : (
          <div className="line italic text-muted">
            No service selected yet — labor-only bookings welcome.
          </div>
        )}

        {state.parts.map((p, i) => (
          <div className="line" key={`${p.id}-${i}`}>
            <span>
              {p.n} <span className="text-muted">· {p.mode === "shop" ? "held at shop" : "ships to you"}</span>
              <button
                type="button"
                onClick={() => removePart(i)}
                aria-label={`Remove ${p.n}`}
                className="ml-2 border-0 bg-transparent text-sm text-muted hover:text-paper"
              >
                ✕
              </button>
            </span>
            <span>{p.quote ? "quoted" : money(p.p)}</span>
          </div>
        ))}

        {totals.mobileFee > 0 && (
          <div className="line">
            <span className="text-muted">Mobile service</span>
            <span>{money(totals.mobileFee)}</span>
          </div>
        )}

        <div className="line">
          <span className="text-muted">Estimated total</span>
          <span>{money(totals.estimatedTotal)}</span>
        </div>

        <div className="line line-total">
          <span>Due today</span>
          <span>{money(totals.dueToday)}</span>
        </div>
      </div>

      <label className="my-2.5 flex items-start gap-2 text-[13px]">
        <input
          type="checkbox"
          className="mt-1"
          checked={state.policyAccepted}
          onChange={(e) => setField("policyAccepted", e.target.checked)}
        />
        <span>{POLICY.checkbox}</span>
      </label>

      {error && (
        <p className="mb-2.5 rounded-md border border-line bg-panel px-3 py-2 text-[13px] text-paper">
          {error}
        </p>
      )}

      <button
        type="button"
        className="cta w-full py-3.5"
        onClick={handleSubmit}
        disabled={submitting}
      >
        {submitting
          ? DEMO_MODE
            ? "Building the work order…"
            : "Sending to the shop…"
          : DEMO_MODE
            ? "See the confirmation"
            : PAYMENTS_ENABLED
              ? "Pay deposit & lock the date"
              : "Lock the date"}
      </button>

      <p className="note mt-2.5">
        {PAYMENTS_ENABLED ? (
          <>
            Deposit applies to the final invoice. Reschedule free up to {SHOP.rescheduleHours} hours
            before. Parts purchased here are charged today and shipped to the shop.
          </>
        ) : (
          <>
            <b className="text-paper">MVP:</b> no card is charged. The deposit of{" "}
            {money(totals.deposit)} and parts total of {money(totals.partsTotal)} are recorded on the
            work order and settled with the shop directly. Reschedule free up to{" "}
            {SHOP.rescheduleHours} hours before.
          </>
        )}
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3.5">
      <span className="field-label">{label}</span>
      {children}
    </div>
  );
}

function Success({
  confirmation,
  onStartAnother,
  onClose,
}: {
  confirmation: Confirmation;
  onStartAnother: () => void;
  onClose: () => void;
}) {
  return (
    <div className="py-4">
      <div className="mb-3.5 flex items-center justify-between">
        <span className="font-mono text-xs text-muted">{confirmation.id}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="border-0 bg-transparent text-2xl leading-none text-muted hover:text-paper"
        >
          ×
        </button>
      </div>

      <b
        className={`block text-center font-display text-[32px] uppercase ${
          DEMO_MODE ? "text-paper" : "text-ok"
        }`}
      >
        {DEMO_MODE ? "Preview booking" : "Locked in"}
      </b>

      <p className="mt-2 text-center">
        {longDate(confirmation.date)} at {slotLabel(confirmation.time)}.
      </p>

      {DEMO_MODE && (
        <p className="mt-3 rounded-lg border border-line bg-panel p-3 text-center text-[13px] leading-snug text-body">
          This is exactly what a customer would see — but nothing was saved and no work order
          reached the shop. To book for real, call{" "}
          <a href={SHOP.phoneHref} className="whitespace-nowrap text-paper underline">
            {SHOP.phone}
          </a>
          .
        </p>
      )}

      <div className="lines">
        <div className="line">
          <span className="text-muted">Work order</span>
          <span className="font-mono">{confirmation.id}</span>
        </div>
        <div className="line">
          <span className="text-muted">Questions</span>
          <a href={SHOP.phoneHref} className="underline">
            {SHOP.phone}
          </a>
        </div>
      </div>

      {confirmation.heldParts.length > 0 && (
        <div className="mb-3.5 rounded-lg border border-line bg-panel p-4">
          <b className="mb-1.5 block font-display text-lg uppercase">
            Ship these to the shop
          </b>
          <ul className="mb-2 list-none p-0 text-sm text-body">
            {confirmation.heldParts.map((p) => (
              <li key={p} className="border-t border-dashed border-line py-1 first:border-t-0">
                {p}
              </li>
            ))}
          </ul>
          <address className="not-italic text-sm text-paper">
            {SHOP.address.line1}
            <br />
            {SHOP.address.line2}
            <br />
            <a href={SHOP.phoneHref} className="underline">
              {SHOP.phone}
            </a>
          </address>
          <p className="note mt-2">
            Mark the box with {confirmation.id}. Parts must land at least {SHOP.partsLeadDays}{" "}
            business days before your appointment.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <a
          className="ghost w-full text-center"
          href={confirmation.googleCalendarUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Add to Google Calendar
        </a>
        <a className="ghost w-full text-center" href={confirmation.icsUrl}>
          Download .ics
        </a>
      </div>

      <p className="note mt-3">
        {DEMO_MODE
          ? "In the live site this is where the work order lands in the shop's inbox with a calendar invite attached."
          : confirmation.emailed
            ? "The work order is in the shop's inbox with a calendar invite attached."
            : `Heads up — the work order was saved but not emailed. ${confirmation.notificationDetail}`}
      </p>
      {!DEMO_MODE && (
        <p className="note mt-1">
          Text confirmations are a Phase 1 item — for now the shop will call to confirm.
        </p>
      )}

      <button type="button" className="ghost mt-3 w-full" onClick={onStartAnother}>
        Start another
      </button>
    </div>
  );
}
