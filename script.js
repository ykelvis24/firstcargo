/* =================================
   MOBILE NAVIGATION
================================= */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");

      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* =================================
   COPYRIGHT YEAR
================================= */

document.querySelectorAll("#year, .year").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

/* =================================
   TRACKING PLACEHOLDER
================================= */

const trackingForm = document.getElementById("trackingForm");

if (trackingForm) {
  trackingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const number = document.getElementById("trackingNumber").value.trim();
    const message = document.getElementById("trackingMessage");

    message.textContent = number
      ? "Live tracking integration is required to retrieve your shipment status. Please contact our team."
      : "Please enter your tracking number.";
  });
}

/* =================================
   QUOTE AND CONTACT EMAIL FORMS
================================= */

function setupEmailForm(formId, messageId, subjectText, fieldNames) {
  const form = document.getElementById(formId);
  const message = document.getElementById(messageId);

  if (!form || !message) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    let body = "";

    fieldNames.forEach((field) => {
      body += `${field.label}: ${data.get(field.name) || ""}\n`;
    });

    const subject = encodeURIComponent(subjectText);
    const emailBody = encodeURIComponent(body);

    message.textContent = "Opening your email application...";

    window.location.href = `mailto:info@Firstcargoair.com?subject=${subject}&body=${emailBody}`;
  });
}

setupEmailForm("quoteForm", "quoteMessage", "New Shipping Quote Request", [
  { name: "name", label: "Name" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Phone" },
  { name: "service", label: "Service" },
  { name: "origin", label: "Origin" },
  { name: "destination", label: "Destination" },
  { name: "cargo", label: "Cargo Description" },
]);

setupEmailForm("contactForm", "contactStatus", "Website Contact Message", [
  { name: "name", label: "Name" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Phone" },
  { name: "subject", label: "Subject" },
  { name: "message", label: "Message" },
]);

/* =================================
   SERVICE CARD LEARN MORE
================================= */

document.querySelectorAll(".learn-more").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".service-card");

    if (!card) return;

    const isExpanded = card.classList.toggle("expanded");

    button.textContent = isExpanded ? "Show Less −" : "Learn More +";

    button.setAttribute("aria-expanded", isExpanded);
  });
});

/* =================================
   HOMEPAGE SCROLL ANIMATIONS
================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
    },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("visible");
  });
}



/* AUTOMATIC LOGISTICS LOGO CAROUSEL */

const partnerSlides = document.querySelectorAll(".partner-slide");

if (partnerSlides.length > 0) {
  let currentPartner = 0;

  setInterval(() => {
    partnerSlides[currentPartner].classList.remove("active");

    currentPartner = (currentPartner + 1) % partnerSlides.length;

    partnerSlides[currentPartner].classList.add("active");
  }, 3000);
}
