
"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

type ContactVendorFormProps = {
  vendorName: string;
  listingTitle: string;
};

export function ContactVendorForm(props: ContactVendorFormProps) {
  return <ContactDemo key={JSON.stringify([props.vendorName, props.listingTitle])} {...props} />;
}

function ContactDemo({
  vendorName,
  listingTitle,
}: ContactVendorFormProps) {
  const [message, setMessage] = useState(
    `Hello ${vendorName}, I am interested in ${listingTitle}. Is it available?`,
  );
  const [submitted, setSubmitted] = useState(false);
  const [invalidAttempt, setInvalidAttempt] = useState(0);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const invalid = invalidAttempt > 0;

  useEffect(() => {
    if (invalidAttempt > 0) textarea.current?.focus();
  }, [invalidAttempt]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim()) {
      setSubmitted(false);
      setInvalidAttempt((attempt) => attempt + 1);
      return;
    }

    setInvalidAttempt(0);
    setSubmitted(true);
  }

  return (
    <div className="detail-panel contact-vendor-panel">
      <p className="detail-eyebrow">Contact step demo</p>
      <h2 className="detail-section-title">Contact vendor</h2>

      <p id={`${id}-help`} className="detail-muted mt-3 leading-6">
        Try the intended contact step by writing a message about availability, quantity, condition or collection.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label
          htmlFor={`${id}-message`}
          className="block text-sm font-medium text-text"
        >
          Your message (required)
        </label>

        <textarea
          ref={textarea}
          id={`${id}-message`}
          rows={5}
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-help ${id}-limit ${id}-prototype${invalid ? ` ${id}-error` : ""}`}
          required
          maxLength={1000}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setSubmitted(false);
            setInvalidAttempt(0);
          }}
          className="contact-vendor-textarea"
        />
        <p id={`${id}-limit`} className="detail-muted">Maximum 1,000 characters.</p>
        {invalid && (
          <p id={`${id}-error`} role="alert" className="text-sm text-error">
            Enter a message containing more than spaces.
          </p>
        )}

        <button
          type="submit"
          className="detail-action detail-action-primary w-full"
        >
          Try contact demo
        </button>
      </form>

      <p role="status" aria-live="polite" aria-atomic="true"
        className={submitted ? "contact-demo-feedback" : "sr-only"}>
        {submitted ? "Contact demo completed. Nothing was sent to the vendor or saved, and no order was created." : ""}
      </p>

      <p id={`${id}-prototype`} className="contact-prototype-note">
        Prototype only: this demonstrates the contact step. Messages are not sent or saved, and orders are not created.
      </p>
    </div>
  );
}
