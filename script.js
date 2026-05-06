const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const filterButtons = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll("[data-category]");
const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
const year = document.querySelector("[data-year]");

if (year) {
  year.textContent = new Date().getFullYear();
}

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navMenu?.classList.toggle("is-open", !isOpen);
});

navMenu?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    navToggle?.setAttribute("aria-expanded", "false");
    navMenu.classList.remove("is-open");
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter ?? "all";

    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    projectCards.forEach((card) => {
      const categories = card.dataset.category?.split(" ") ?? [];
      card.hidden = filter !== "all" && !categories.includes(filter);
    });
  });
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!(contactForm instanceof HTMLFormElement)) return;

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }

  const submitButton = contactForm.querySelector("button[type='submit']");
  const originalLabel = submitButton?.textContent ?? "Send message";
  const formData = new FormData(contactForm);

  setStatus("Sending your message...", "pending");

  if (submitButton instanceof HTMLButtonElement) {
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
  }

  try {
    const response = await fetch(contactForm.action, {
      method: contactForm.method,
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });

    const isJson = response.headers.get("content-type")?.includes("application/json");
    const result = isJson ? await response.json().catch(() => ({})) : {};

    if (!response.ok) {
      if ([400, 422].includes(response.status) && result.message) {
        setStatus(result.message, "error");
        return;
      }

      throw new Error(result.message || "Contact endpoint is unavailable.");
    }

    contactForm.reset();
    setStatus(result.message || "Thanks. Your message was received.", "success");
  } catch (error) {
    if (openEmailFallback(formData)) {
      setStatus("Your email app is opening with the message ready to send.", "success");
      contactForm.reset();
      return;
    }

    setStatus(error.message || "Something went wrong. Please try again.", "error");
  } finally {
    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  }
});

function setStatus(message, state) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.dataset.state = state;
}

function openEmailFallback(formData) {
  if (!(contactForm instanceof HTMLFormElement)) return false;

  const recipient = contactForm.dataset.contactEmail;
  if (!recipient) return false;

  const name = getFormValue(formData, "name");
  const email = getFormValue(formData, "email");
  const projectType = getFormValue(formData, "projectType");
  const message = getFormValue(formData, "message");
  const subject = `Portfolio contact: ${projectType || "New message"}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Project type: ${projectType}`,
    "",
    message,
  ].join("\n");

  window.location.href =
    `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return true;
}

function getFormValue(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}
