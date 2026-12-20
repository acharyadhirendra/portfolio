"use strict";

const CONTACT_EMAIL = "acharyadhirendra10@gmail.com";
// Optional: paste your Formspree URL here (https://formspree.io/f/xxxxxx).
// Leave empty to open the visitor's email app instead.
const FORM_ENDPOINT = "";

// 1. Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 2. Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.textContent = open ? "Close" : "Menu";
}

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}

// 3. Highlight the nav link for the section in view (home page only)
if (nav) {
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  if (sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }
}

// 4. Hide the portrait photo if the file is missing, so the initials show
const portraitImg = document.querySelector(".portrait img");
if (portraitImg) portraitImg.addEventListener("error", () => portraitImg.remove());

// 5. Contact form
const form = document.getElementById("contact-form");
if (form) {
  const status = form.querySelector(".form-status");
  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Enter your name."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com."),
    message: (v) => (v.trim().length >= 10 ? "" : "Write a message of at least 10 characters."),
  };

  function validateField(field) {
    const message = rules[field.name](field.value);
    form.querySelector(`[data-for="${field.name}"]`).textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const results = fields.map(validateField);
    const firstInvalid = fields[results.indexOf(false)];
    if (firstInvalid) { firstInvalid.focus(); return; }

    const data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
    };

    if (FORM_ENDPOINT) {
      status.textContent = "Sending...";
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Request failed");
        status.textContent = "Thanks, your message was sent.";
        form.reset();
      } catch (err) {
        status.textContent = "Sorry, that did not send. Please email me at " + CONTACT_EMAIL + ".";
      }
    } else {
      const subject = encodeURIComponent("Portfolio message from " + data.name);
      const body = encodeURIComponent(data.message + "\n\nFrom: " + data.name + " (" + data.email + ")");
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      status.textContent = "Opening your email app to send the message.";
      form.reset();
    }
    fields.forEach((f) => f.removeAttribute("aria-invalid"));
  });
}
