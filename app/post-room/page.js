"use client";

import { useState } from "react";

const initialForm = {
  title: "",
  area: "",
  nearbyCollege: "",
  distanceKm: "2",
  rent: "7000",
  roomType: "Single",
  availability: "Immediate",
  genderPreference: "Any",
  amenities: "",
  description: "",
  contactName: "",
  contactPhone: ""
};

export default function PostRoomPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  function updateField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Failed to create listing.");
      }

      setStatus({
        type: "success",
        message: "Room listing posted successfully. It now appears in Browse Rooms."
      });
      setForm(initialForm);
    } catch (submitError) {
      setStatus({
        type: "error",
        message: submitError.message
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-card">
      <h1>Post a new room listing</h1>
      <p>Add verified room details so students can find nearby housing quickly.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Listing Title</span>
            <input
              required
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Single room near metro station"
            />
          </label>

          <label className="field">
            <span>Area / Locality</span>
            <input
              required
              value={form.area}
              onChange={(event) => updateField("area", event.target.value)}
              placeholder="Laxmi Nagar"
            />
          </label>

          <label className="field">
            <span>Nearby College</span>
            <input
              required
              value={form.nearbyCollege}
              onChange={(event) => updateField("nearbyCollege", event.target.value)}
              placeholder="City College"
            />
          </label>

          <label className="field">
            <span>Distance from College (km)</span>
            <input
              required
              type="number"
              min="0.1"
              step="0.1"
              value={form.distanceKm}
              onChange={(event) => updateField("distanceKm", event.target.value)}
            />
          </label>

          <label className="field">
            <span>Monthly Rent (₹)</span>
            <input
              required
              type="number"
              min="1000"
              step="100"
              value={form.rent}
              onChange={(event) => updateField("rent", event.target.value)}
            />
          </label>

          <label className="field">
            <span>Room Type</span>
            <select
              value={form.roomType}
              onChange={(event) => updateField("roomType", event.target.value)}
            >
              <option value="Single">Single</option>
              <option value="Shared">Shared</option>
              <option value="Studio">Studio</option>
            </select>
          </label>

          <label className="field">
            <span>Availability</span>
            <select
              value={form.availability}
              onChange={(event) => updateField("availability", event.target.value)}
            >
              <option value="Immediate">Immediate</option>
              <option value="Within 7 days">Within 7 days</option>
              <option value="From next month">From next month</option>
            </select>
          </label>

          <label className="field">
            <span>Gender Preference</span>
            <select
              value={form.genderPreference}
              onChange={(event) => updateField("genderPreference", event.target.value)}
            >
              <option value="Any">Any</option>
              <option value="Girls">Girls</option>
              <option value="Boys">Boys</option>
            </select>
          </label>

          <label className="field full-width">
            <span>Amenities (comma separated)</span>
            <input
              value={form.amenities}
              onChange={(event) => updateField("amenities", event.target.value)}
              placeholder="WiFi, Study Table, Laundry, Power Backup"
            />
          </label>

          <label className="field full-width">
            <span>Description</span>
            <textarea
              rows="3"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Safe building, close to market, available meals nearby..."
            />
          </label>

          <label className="field">
            <span>Owner Name</span>
            <input
              required
              value={form.contactName}
              onChange={(event) => updateField("contactName", event.target.value)}
              placeholder="Mr. Sharma"
            />
          </label>

          <label className="field">
            <span>Contact Phone</span>
            <input
              required
              value={form.contactPhone}
              onChange={(event) => updateField("contactPhone", event.target.value)}
              placeholder="+91 90000 12345"
            />
          </label>
        </div>

        <div className="form-grid">
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Posting..." : "Post Listing"}
          </button>
        </div>
      </form>

      {status.message ? (
        <div className={`status-box ${status.type === "success" ? "success" : "error"}`}>
          {status.message}
        </div>
      ) : null}
    </section>
  );
}
