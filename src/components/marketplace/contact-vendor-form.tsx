
"use client";

import { useState, type FormEvent } from "react";

type ContactVendorFormProps = {
  vendorName: string;
  listingTitle: string;
};

export function ContactVendorForm({
  vendorName,
  listingTitle,
}: ContactVendorFormProps) {
  const [message, setMessage] = useState(
    `Hello ${vendorName}, I am interested in ${listingTitle}. Is it available?`,
  );
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim()) {
      return;
    }

    setSubmitted(true);
  }

  return (
    <div className="detail-panel contact-vendor-panel">
      <p className="detail-eyebrow">Enquiry demo</p>
      <h2 className="detail-section-title">Contact vendor</h2>

      <p id="vendor-message-help" className="detail-muted mt-3 leading-6">
        Ask about availability, quantity, material condition, or collection.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label
          htmlFor="vendor-message"
          className="block text-sm font-medium text-text"
        >
          Your message
        </label>

        <textarea
          id="vendor-message"
          rows={5}
          aria-describedby="vendor-message-help vendor-message-prototype"
          required
          maxLength={1000}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setSubmitted(false);
          }}
          className="contact-vendor-textarea"
        />

        <button
          type="submit"
          className="detail-action detail-action-primary w-full"
        >
          Send message
        </button>
      </form>

      {submitted && (
        <p
          role="status"
          className="contact-demo-feedback"
        >
          Demo interaction completed. No message has been sent to {vendorName};
          backend messaging integration is still required.
        </p>
      )}

      <p id="vendor-message-prototype" className="contact-prototype-note">
        Prototype only: messages are not saved or delivered to a real vendor.
      </p>
    </div>
  );
}
