// Lal Patang - page behaviour
// 1. Mobile navigation  2. Menu filter  3. Open/closed status  4. Form validation

// ---------- 1. Mobile navigation ----------
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");

function setNav(open) {
  siteNav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.textContent = open ? "Close" : "Menu";
}

navToggle.addEventListener("click", function () {
  setNav(!siteNav.classList.contains("is-open"));
});

// Close the mobile menu after a link is chosen
siteNav.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    setNav(false);
  }
});

// ---------- 2. Menu filter (DOM manipulation) ----------
const filterButtons = document.querySelectorAll(".filter");
const dishes = document.querySelectorAll(".dish");
const menuCount = document.getElementById("menuCount");

function filterMenu(category) {
  let visible = 0;

  dishes.forEach(function (dish) {
    // A dish can belong to more than one category, e.g. "karahi veg"
    const categories = dish.dataset.category.split(" ");
    const show = category === "all" || categories.includes(category);
    dish.hidden = !show;
    if (show) {
      visible++;
    }
  });

  menuCount.textContent = "Showing " + visible + " of " + dishes.length + " dishes";
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (other) {
      const active = other === button;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-pressed", String(active));
    });
    filterMenu(button.dataset.filter);
  });
});

filterMenu("all");

// ---------- 3. Open/closed status ----------
// Karachi is always UTC+5, so shift the clock and read it with the UTC methods.
function karachiNow() {
  return new Date(Date.now() + 5 * 60 * 60 * 1000);
}

function updateOpenStatus() {
  const now = karachiNow();
  const isMonday = now.getUTCDay() === 1;
  const hour = now.getUTCHours();
  const status = document.getElementById("openStatus");

  if (isMonday) {
    status.textContent = "Closed today. We are back on Tuesday at 5 pm.";
  } else if (hour >= 17) {
    status.textContent = "Open now, until midnight.";
  } else {
    status.textContent = "Closed right now. We open today at 5 pm.";
  }
}

updateOpenStatus();
document.getElementById("year").textContent = karachiNow().getUTCFullYear();

// ---------- 4. Booking form validation ----------
const form = document.getElementById("bookingForm");
const formSuccess = document.getElementById("formSuccess");
const today = karachiNow().toISOString().slice(0, 10); // YYYY-MM-DD

document.getElementById("date").min = today;

// Each function returns an error message, or "" when the value is valid
const validators = {
  name: function (value) {
    return value.length >= 2 ? "" : "Enter your name (at least 2 letters).";
  },
  email: function (value) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value) ? "" : "Enter an email like name@example.com.";
  },
  date: function (value) {
    if (value === "") return "Choose a date.";
    if (value < today) return "Choose today or a later date.";
    if (new Date(value).getUTCDay() === 1) return "Closed Mondays. Pick another day.";
    return "";
  },
  guests: function (value) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= 12
      ? ""
      : "Enter a number from 1 to 12.";
  }
};

function validateField(id) {
  const input = document.getElementById(id);
  const message = validators[id](input.value.trim());

  document.getElementById(id + "Error").textContent = message;
  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", String(message !== ""));
  return message === "";
}

// Check each field when the visitor finishes changing it
Object.keys(validators).forEach(function (id) {
  document.getElementById(id).addEventListener("change", function () {
    validateField(id);
  });
});

form.addEventListener("submit", function (event) {
  event.preventDefault(); // Static site: there is no server to send to
  formSuccess.textContent = "";

  const invalidIds = Object.keys(validators).filter(function (id) {
    return !validateField(id);
  });

  if (invalidIds.length > 0) {
    document.getElementById(invalidIds[0]).focus();
    return;
  }

  const name = document.getElementById("name").value.trim();
  const guests = document.getElementById("guests").value;
  const date = document.getElementById("date").value;

  // textContent (not innerHTML) keeps typed text from being run as HTML
  formSuccess.textContent =
    "Thanks, " + name + ". Your details for " + guests + " on " + date +
    " look right. This is a demo site, so no booking was sent.";
  form.reset();
});
