"use client";

import { useState } from "react";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactForm() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Please enter your name.";
    }
    if (!form.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!emailRe.test(form.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!form.subject.trim()) {
      newErrors.subject = "Please enter a subject.";
    }
    if (!form.message.trim()) {
      newErrors.message = "Please enter your message.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitted(true);
    setForm({ name: "", email: "", subject: "", message: "" });
    setErrors({});

    setTimeout(() => {
      setSubmitted(false);
    }, 6000);
  };

  return (
    <div className="contact__formwrap">
      <h2 className="contact__h2">Send a Message</h2>

      <form id="contactForm" className="cform" onSubmit={handleSubmit} noValidate>
        <div className="fld">
          <label htmlFor="cName">Your Name</label>
          <input
            id="cName"
            name="name"
            type="text"
            placeholder="Ananya Sharma"
            value={form.name}
            onChange={handleChange}
            className={errors.name ? "is-error" : ""}
            required
            data-cursor="link"
          />
          <small className="fld__err" id="errName">
            {errors.name}
          </small>
        </div>

        <div className="fld">
          <label htmlFor="cEmail">Email</label>
          <input
            id="cEmail"
            name="email"
            type="email"
            placeholder="you@email.com"
            value={form.email}
            onChange={handleChange}
            className={errors.email ? "is-error" : ""}
            required
            data-cursor="link"
          />
          <small className="fld__err" id="errEmail">
            {errors.email}
          </small>
        </div>

        <div className="fld">
          <label htmlFor="cSubject">Subject</label>
          <input
            id="cSubject"
            name="subject"
            type="text"
            placeholder="Custom commission enquiry"
            value={form.subject}
            onChange={handleChange}
            className={errors.subject ? "is-error" : ""}
            required
            data-cursor="link"
          />
          <small className="fld__err" id="errSubject">
            {errors.subject}
          </small>
        </div>

        <div className="fld">
          <label htmlFor="cMessage">Message</label>
          <textarea
            id="cMessage"
            name="message"
            rows={6}
            placeholder="Tell us about the space, mood, or size you have in mind…"
            value={form.message}
            onChange={handleChange}
            className={errors.message ? "is-error" : ""}
            required
            data-cursor="link"
          ></textarea>
          <small className="fld__err" id="errMessage">
            {errors.message}
          </small>
        </div>

        <button
          type="submit"
          className="btn-gold btn-gold--lg btn-gold--block"
          data-magnetic
          data-cursor="link"
        >
          <span>Send Message</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>

        {submitted && (
          <p className="cform__ok is-shown" id="formOk">
            Thank you for reaching out! We will get back to you soon.
          </p>
        )}
      </form>
    </div>
  );
}
