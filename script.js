// localStorage keys
alert("THIRD EYE JavaScript is working!");
const CONTACTS_KEY = "wsa_contacts_v1";
const ALERTS_KEY = "wsa_alerts_v1";

// DOM refs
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

// helpers to load/save
function loadContacts() {
  try {
    return JSON.parse(localStorage.getItem(CONTACTS_KEY)) || [];
  } catch {
    return [];
  }
}
function saveContacts(list) {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(list));
}
function loadAlerts() {
  try {
    return JSON.parse(localStorage.getItem(ALERTS_KEY)) || [];
  } catch { return []; }
}
function saveAlerts(list) {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(list));
}

// render contacts
function renderContacts() {
  const list = loadContacts();
  contactList.innerHTML = "";
  if (list.length === 0) {
    contactList.innerHTML = "<p class='small'>No contacts saved. Add one above.</p>";
    return;
  }
  list.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerHTML = `
      <div>
        <div><strong>${escapeHtml(c.name)}</strong></div>
        <div class="meta">${escapeHtml(c.number)}</div>
      </div>
      <div>
        <button class="secondary" data-action="delete" data-index="${i}">Delete</button>
      </div>
    `;
    contactList.appendChild(div);
  });
}

// render alerts
function renderAlerts() {
  const alerts = loadAlerts();
  alertsArea.innerHTML = "";
  if (alerts.length === 0) {
    alertsArea.innerHTML = "<p class='small'>No alerts yet.</p>";
    return;
  }
  alerts.forEach(a => {
    const card = document.createElement("div");
    card.className = "alert-card";
    card.innerHTML = `<div><strong>${escapeHtml(a.type)}</strong>: ${escapeHtml(a.message)}</div>
                      <div class="alert-meta">${escapeHtml(a.time)}</div>`;
    alertsArea.appendChild(card);
  });
}

// add contact
contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const name = contactName.value.trim();
  const number = contactPhone.value.trim();
  if (!name || !number) {
    alert("Please provide name and phone.");
    return;
  }
  const list = loadContacts();
  list.push({ name, number });
  saveContacts(list);
  contactName.value = "";
  contactPhone.value = "";
  renderContacts();
});

// delete contact (delegate)
contactList.addEventListener("click", function (e) {
  if (e.target && e.target.dataset.action === "delete") {
    const idx = parseInt(e.target.dataset.index);
    let list = loadContacts();
    list.splice(idx, 1);
    saveContacts(list);
    renderContacts();
  }
});

// clear contacts
clearContactsBtn.addEventListener("click", function () {
  if (!confirm("Clear all contacts?")) return;
  saveContacts([]);
  renderContacts();
});


// SOS - Prepare emergency SMS
sosBtn.addEventListener("click", async function () {
  const contacts = loadContacts();

  if (contacts.length === 0) {
    alert("Please add an emergency contact first.");
    return;
  }

  const choices = contacts.map(
    (c, i) => `${i + 1}. ${c.name} (${c.number})`
  ).join("\n");

  const choice = prompt(
    "Choose an emergency contact:\n" + choices
  );

  if (choice === null) return;

  const index = Number(choice) - 1;

  if (!Number.isInteger(index) || index < 0 || index >= contacts.length) {
    alert("Invalid contact selection.");
    return;
  }

  const contact = contacts[index];

  if (!confirm(`Prepare an emergency SMS for ${contact.name}?`)) {
    return;
  }

  const openSMS = (locationText) => {
    const message =
      "EMERGENCY! I need help. " + locationText;

    const rec = {
      type: "SOS",
      message,
      time: new Date().toLocaleString()
    };

    const alerts = loadAlerts();
    alerts.unshift(rec);
    saveAlerts(alerts);
    renderAlerts();

    window.location.href =
      `sms:${contact.number}&body=${encodeURIComponent(message)}`;
  };

  if (!navigator.geolocation) {
    openSMS("My location is unavailable.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const mapLink =
        `https://maps.google.com/?q=${lat},${lon}`;

      openSMS("My location: " + mapLink);
    },
    () => {
      openSMS("My location is unavailable.");
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
});


    const alerts = loadAlerts();
    alerts.unshift(rec);
    saveAlerts(alerts);
    renderAlerts();

    window.location.href =
      `sms:${contact.number}&body=${encodeURIComponent(message)}`;
  };

  if (!navigator.geolocation) {
    openSMS("My location is unavailable.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const mapLink =
        `https://maps.google.com/?q=${lat},${lon}`;

      openSMS("My location: " + mapLink);
    },
    () => {
      openSMS("My location is unavailable.");
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
});


  // simulate sending
  list.forEach(c => console.log(`[SIM-SEND] To ${c.name} (${c.number}): ${message}`));
  alert("✅ SOS simulated and logged. Check console for simulated sends.");
});

// scene analyze
analyzeBtn.addEventListener("click", function () {
  const men = parseInt(menCount.value) || 0;
  const women = parseInt(womenCount.value) || 0;
  const useNow = useCurrentTime.checked;
  const t = useNow ? ((new Date().getHours() < 6 || new Date().getHours() >= 18) ? "night" : "day") : manualTime.value;
  let messages = [];

  if (women === 1 && men === 0 && t === "night") {
    messages.push("Lone woman detected at night");
  }
  if (women === 1 && men >= 3) {
    messages.push("A woman may be surrounded by multiple men");
  }

  const msg = messages.length ? messages.join(" & ") : "No unusual pattern detected";
  if (messages.length) {
    const rec = { type: "Scene Alert", message: msg, time: new Date().toLocaleString() };
    const alerts = loadAlerts();
    alerts.unshift(rec);
    saveAlerts(alerts);
    renderAlerts();

    if (notifyIfAlert.checked) {
      const contacts = loadContacts();
      if (contacts.length === 0) {
        alert("Alert found but no contacts to notify.");
      } else {
        contacts.forEach(c => console.log(`[SIM-SEND] To ${c.name} (${c.number}): ${msg}`));
        alert(`⚠️ ${msg}\nNotifications simulated to saved contacts (see console).`);
      }
    } else {
      alert(`⚠️ ${msg}`);
    }
  } else {
    alert("✅ " + msg);
  }
});

// clear alerts
clearAlertsBtn.addEventListener("click", function () {
  if (!confirm("Clear all alerts?")) return;
  saveAlerts([]);
  renderAlerts();
});

// show/hide manual time select
useCurrentTime.addEventListener("change", function () {
  manualTimeBox.style.display = useCurrentTime.checked ? "none" : "block";
});

// helper: escape for display
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]; });
}

// init render
renderContacts();
renderAlerts();
