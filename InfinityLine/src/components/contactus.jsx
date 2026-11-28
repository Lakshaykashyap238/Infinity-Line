import React, { useState } from "react";
import "./contactus.css";

// Replace with your WhatsApp number: country code + number, digits only (no + or spaces)
const WHATSAPP_NUMBER = "919999999999";
const WHATSAPP_DEFAULT_TEXT = "Hello! I would like to know more about your services.";

const initialForm = { name: "", email: "", mobile: "", message: "" };

// Blocks obvious fake numbers like 9999999999, 9876543210, 9898989898
const isFakeNumber = (num) => {
  // all same digit: 9999999999, 8888888888
  if (/^(\d)\1{9}$/.test(num)) return true;

  // sequential: 1234567890, 9876543210
  if ("01234567890123456789".includes(num)) return true;
  if ("98765432109876543210".includes(num)) return true;

  // repeating pairs: 9898989898, 1212121212
  if (/^(\d{2})\1{4}$/.test(num)) return true;

  // repeating halves: 9876598765
  if (/^(\d{5})\1$/.test(num)) return true;

  // too few different digits: 9090909090, 9988998899
  if (new Set(num).size <= 3) return true;

  return false;
};

export default function ContactUs() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === "mobile") {
      // allow only digits, maximum 10
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Please enter your name";

    if (!form.email.trim()) newErrors.email = "Please enter your email";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      newErrors.email = "Please enter a valid email";

    if (!form.mobile.trim()) {
      newErrors.mobile = "Please enter your mobile number";
    } else if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number";
    } else if (isFakeNumber(form.mobile)) {
      newErrors.mobile = "Please enter a real mobile number";
    }

    if (!form.message.trim()) newErrors.message = "Please write a message";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus("sending");
    try {
      // TODO: replace this with your real API call, for example:
      // await fetch("/api/contact", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(form),
      // });
      await new Promise((resolve) => setTimeout(resolve, 800));

      setStatus("success");
      setForm(initialForm);
    } catch (err) {
      setStatus("error");
    }
  };

  const openWhatsApp = (text) => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleWhatsAppChat = () => openWhatsApp(WHATSAPP_DEFAULT_TEXT);

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        <div className="contact-header">
          <h2>Contact Us</h2>
          <p>Have a question? Fill out the form or chat with us on WhatsApp.</p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange}
              className={errors.name ? "input-error" : ""}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your Email"
              value={form.email}
              onChange={handleChange}
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="mobile">Mobile No.</label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={form.mobile}
              onChange={handleChange}
              className={errors.mobile ? "input-error" : ""}
            />
            {errors.mobile && <span className="error-text">{errors.mobile}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              rows="5"
              placeholder="How can we help you?"
              value={form.message}
              onChange={handleChange}
              className={errors.message ? "input-error" : ""}
            />
            {errors.message && <span className="error-text">{errors.message}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>

          {status === "success" && (
            <p className="status-msg success">
              Thank you! Your message has been sent. We'll get back to you soon.
            </p>
          )}
          {status === "error" && (
            <p className="status-msg error">
              Something went wrong. Please try again or chat with us on WhatsApp.
            </p>
          )}
        </form>

        <div className="divider">
          <span>or</span>
        </div>

        <button
          type="button"
          className="btn btn-whatsapp"
          onClick={handleWhatsAppChat}
        >
          <svg
            className="whatsapp-icon"
            viewBox="0 0 32 32"
            width="22"
            height="22"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M16.003 3C9.375 3 4 8.373 4 15c0 2.385.697 4.607 1.894 6.48L4 29l7.7-1.857A11.94 11.94 0 0 0 16.003 27C22.63 27 28 21.627 28 15S22.63 3 16.003 3zm0 21.8a9.77 9.77 0 0 1-4.98-1.363l-.357-.213-4.57 1.102 1.13-4.455-.233-.366A9.77 9.77 0 0 1 6.2 15c0-5.413 4.39-9.8 9.803-9.8 5.412 0 9.797 4.387 9.797 9.8s-4.385 9.8-9.797 9.8zm5.37-7.34c-.294-.147-1.74-.858-2.01-.956-.27-.098-.466-.147-.662.148-.196.294-.76.956-.932 1.152-.172.196-.343.22-.637.074-.294-.147-1.242-.458-2.366-1.46-.874-.78-1.465-1.744-1.637-2.038-.172-.294-.018-.453.13-.6.133-.132.294-.343.44-.515.148-.172.197-.294.295-.49.098-.197.05-.368-.025-.515-.074-.147-.662-1.595-.907-2.184-.239-.574-.482-.496-.662-.505l-.564-.01c-.196 0-.515.074-.785.368-.27.294-1.03 1.007-1.03 2.455 0 1.447 1.054 2.846 1.2 3.043.148.196 2.074 3.167 5.025 4.44.702.303 1.25.484 1.677.62.705.224 1.347.192 1.854.117.565-.084 1.74-.711 1.985-1.398.245-.687.245-1.276.172-1.398-.073-.123-.27-.196-.564-.343z"
            />
          </svg>
          Chat on WhatsApp
        </button>
      </div>
    </section>
  );
}