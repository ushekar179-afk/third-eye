"use strict";

// ==========================================
// THIRD EYE - WOMEN SAFETY WEB PROTOTYPE
// ==========================================

// LocalStorage keys
const CONTACTS_KEY = "wsa_contacts_v1";
const ALERTS_KEY = "wsa_alerts_v1";

// DOM Elements
const contactForm = document.getElementById("contactForm");
const contactName = document.getElementById("contactName");
const contactPhone = document.getElementById("contactPhone");
const contactList = document.getElementById("contactList");
const clearContactsBtn = document.getElementById("clearContacts");

const sosBtn = document.getElementById("sosBtn");
const menCount = document.getElementById("menCount");
const womenCount = document.getElementById("womenCount");
const useCurrentTime = document.getElementById("useCurrentTime");
const manualTimeBox = document.getElementById("manualTimeBox");
const manualTime = document.getElementById("manualTime");
const notifyIfAlert = document.getElementById("notifyIfAlert");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearAlertsBtn = document.getElementById("clearAlerts");

const alertsArea = document.getElementById("alertsArea");

// ==========================================
// CHECK REQUIRED HTML ELEMENTS
// ==========================================

if (
  !contactForm ||
  !contactName ||
  !contactPhone ||
  !contactList ||
  !clearContactsBtn ||
  !sosBtn ||
  !menCount ||
  !womenCount ||
  !useCurrentTime ||
  !manualTimeBox ||
  !manualTime ||
  !notifyIfAlert ||
  !analyzeBtn ||
  !clearAlertsBtn ||
  !alertsArea
) {
  console.error(
    "Third Eye Error: Some HTML element IDs are missing. Check index.html."
  );
}

// ==========================================
// LOCAL STORAGE FUNCTIONS
// ==========================================

function loadContacts() {
  try {
    const data = JSON.parse(localStorage.getItem(CONTACTS_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Unable to load contacts:", error);
    return [];
  }
}

function saveContacts(list) {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    console.error("Unable to save contacts:", error);
    alert("Unable to save contacts. Check browser storage settings.");
    return false;
  }
}

function loadAlerts() {
  try {
    const data = JSON.parse(localStorage.getItem(ALERTS_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Unable to load alerts:", error);
    return [];
  }
}

function saveAlerts(list) {
  try {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    console.error("Unable to save alerts:", error);
    alert("Unable to save alerts.");
    return false;
  }
}

// ==========================================
// SECURITY HELPER
// ==========================================

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character];
  });
}

// ==========================================
// RENDER CONTACTS
// ==========================================

function renderContacts() {
  const contacts = loadContacts();

  contactList.innerHTML = "";

  if (contacts.length === 0) {
    contactList.innerHTML =
      "<p class='small'>No contacts saved. Add one above.</p>";
    return;
  }

  contacts.forEach(function (contact, index) {
    const div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <strong>${escapeHtml(contact.name)}</strong>
        <div class="meta">${escapeHtml(contact.number)}</div>
      </div>

      <button type="button"
        class="secondary"
        data-action="delete"
        data-index="${index}">
        Delete
      </button>
    `;

    contactList.appendChild(div);
  });
}

// ==========================================
// ADD CONTACT
// ==========================================

contactForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = contactName.value.trim();
  const number = contactPhone.value.trim();

  if (!name || !number) {
    alert("Please enter both name and phone number.");
    return;
  }

  // Basic phone validation: 7 to 15 digits
  const digits = number.replace(/[\s+()-]/g, "");

  if (!/^\d{7,15}$/.test(digits)) {
    alert("Please enter a valid phone number.");
    return;
  }

  const contacts = loadContacts();

  const duplicate = contacts.some(function (contact) {
    return contact.number.replace(/\D/g, "") === digits.replace(/\D/g, "");
  });

  if (duplicate) {
    alert("This phone number is already saved.");
    return;
  }

  contacts.push({
    name: name,
    number: number
  });

  if (saveContacts(contacts)) {
    contactForm.reset();
    renderContacts();
    alert("Contact added successfully!");
  }
});

// ==========================================
// DELETE CONTACT
// ==========================================

contactList.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action='delete']");

  if (!button) return;

  const index = Number(button.dataset.index);

  const contacts = loadContacts();

  if (!Number.isInteger(index) || index < 0 || index >= contacts.length) {
    return;
  }

  contacts.splice(index, 1);

  if (saveContacts(contacts)) {
    renderContacts();
  }
});

// ==========================================
// CLEAR ALL CONTACTS
// ==========================================

clearContactsBtn.addEventListener("click", function () {
  if (!confirm("Are you sure you want to delete all contacts?")) {
    return;
  }

  if (saveContacts([])) {
    renderContacts();
    alert("All contacts cleared.");
  }
});

// ==========================================
// RENDER ALERT HISTORY
// ==========================================

function renderAlerts() {
  const alerts = loadAlerts();

  alertsArea.innerHTML = "";

  if (alerts.length === 0) {
    alertsArea.innerHTML = "<p class='small'>No alerts yet.</p>";
    return;
  }

  alerts.forEach(function (alertItem) {
    const card = document.createElement("div");

    card.className = "alert-card";

    card.innerHTML = `
      <div>
        <strong>${escapeHtml(alertItem.type)}</strong>:
        ${escapeHtml(alertItem.message)}
      </div>

      <div class="alert-meta">
        ${escapeHtml(alertItem.time)}
      </div>
    `;

    alertsArea.appendChild(card);
  });
}

// ==========================================
// SOS EMERGENCY FUNCTION
// ==========================================

sosBtn.addEventListener("click", function () {
  const contacts = loadContacts();

  if (contacts.length === 0) {
    alert("Please add an emergency contact first.");
    return;
  }

  const choices = contacts.map(function (contact, index) {
    return `${index + 1}. ${contact.name} (${contact.number})`;
  }).join("\n");

  const choice = prompt(
    "Choose an emergency contact:\n\n" + choices
  );

  if (choice === null) return;

  const index = Number(choice) - 1;

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= contacts.length
  ) {
    alert("Invalid contact selection.");
    return;
  }

  const contact = contacts[index];

  if (!confirm("Prepare emergency SMS for " + contact.name + "?")) {
    return;
  }

  function prepareSMS(locationText) {
    const message =
      "EMERGENCY! I need help. " + locationText;

    const record = {
      type: "SOS",
      message: message,
      time: new Date().toLocaleString()
    };

    const alerts = loadAlerts();
    alerts.unshift(record);

    saveAlerts(alerts);
    renderAlerts();

    const separator = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ? "&"
      : "?";

    window.location.href =
      "sms:" + encodeURIComponent(contact.number) +
      separator + "body=" + encodeURIComponent(message);
  }

  if (!navigator.geolocation) {
    prepareSMS("My location is unavailable.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function (position) {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const mapLink =
        "https://maps.google.com/?q=" +
        latitude + "," + longitude;

      prepareSMS("My location: " + mapLink);
    },

    function () {
      prepareSMS("My location is unavailable.");
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
});

// ==========================================
// SCENE ANALYSIS
// ==========================================

analyzeBtn.addEventListener("click", function () {
  const men = Math.max(0, parseInt(menCount.value, 10) || 0);
  const women = Math.max(0, parseInt(womenCount.value, 10) || 0);

  const useNow = useCurrentTime.checked;

  const currentHour = new Date().getHours();

  const time = useNow
    ? (currentHour < 6 || currentHour >= 18 ? "night" : "day")
    : manualTime.value;

  const messages = [];

  if (women === 1 && men === 0 && time === "night") {
    messages.push("Lone woman detected at night.");
  }

  if (women === 1 && men >= 3) {
    messages.push("A woman may be surrounded by multiple men.");
  }

  const message = messages.length
    ? messages.join(" ")
    : "No unusual pattern detected.";

  if (messages.length > 0) {
    const record = {
      type: "Scene Alert",
      message: message,
      time: new Date().toLocaleString()
    };

    const alerts = loadAlerts();
    alerts.unshift(record);

    saveAlerts(alerts);
    renderAlerts();

    if (notifyIfAlert.checked) {
      const contacts = loadContacts();

      if (contacts.length === 0) {
        alert(
          "Alert detected, but no emergency contacts are saved."
        );
      } else {
        alert(
          "Alert detected!\nNotifications are simulated only."
        );

        contacts.forEach(function (contact) {
          console.log(
            "[SIMULATION] To " +
            contact.name + " (" + contact.number + "): " +
            message
          );
        });
      }
    } else {
      alert("Warning: " + message);
    }

  } else {
    alert(message);
  }
});

// ==========================================
// CLEAR ALERT HISTORY
// ==========================================

clearAlertsBtn.addEventListener("click", function () {
  if (!confirm("Clear all alert history?")) {
    return;
  }

  if (saveAlerts([])) {
    renderAlerts();
  }
});

// ==========================================
// SHOW / HIDE MANUAL TIME
// ==========================================

useCurrentTime.addEventListener("change", function () {
  manualTimeBox.style.display =
    useCurrentTime.checked ? "none" : "block";
});

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

renderContacts();
renderAlerts();

manualTimeBox.style.display =
  useCurrentTime.checked ? "none" : "block";

console.log("Third Eye JavaScript loaded successfully!");
