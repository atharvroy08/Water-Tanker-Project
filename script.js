const STORAGE_KEY = "aquadrop_bookings_v1";
const DEFAULT_BOOKINGS = [
  {
    id: "#AQ-1021",
    tanker: "6,000 L Standard Tanker (Potable RO Drinking Water)",
    slot: "Urgent (Within 45–60 mins)",
    address: "42 Green Park Enclave",
    landmark: "Near City Hospital Gate 2",
    total: 1300,
    status: "Dispatched"
  },
  {
    id: "#AQ-1022",
    tanker: "10,000 L Commercial Sump (Ground Water)",
    slot: "Morning Slot (7:00 AM – 10:00 AM)",
    address: "Plot 18, Sunrise Residency",
    landmark: "Opposite Metro Pillar 14",
    total: 1700,
    status: "Scheduled"
  },
  {
    id: "#AQ-1023",
    tanker: "4,000 L Small Tanker (Potable RO Drinking Water)",
    slot: "Evening Slot (5:00 PM – 8:00 PM)",
    address: "9 Nehru Nagar Lane 3",
    landmark: "Behind Central Water Tank",
    total: 1000,
    status: "Delivered"
  }
];

let isAuthenticated = false;
let currentUser = "Guest";

function setAuthState(loggedIn, label) {
  isAuthenticated = loggedIn;
  currentUser = label || "Guest";
  document.getElementById("userBadge").textContent = currentUser;
  document.getElementById("logoutBtn").classList.toggle("hidden", !loggedIn);
  document.getElementById("mainNav").classList.toggle("hidden", !loggedIn);
}

function enterAsGuest() {
  setAuthState(true, "Guest");
  showPage("home");
}

function logout() {
  document.getElementById("loginForm").reset();
  setAuthState(false, "Guest");
  showPage("login");
}

function showPage(pageId) {
  if (!isAuthenticated && pageId !== "login") {
    pageId = "login";
  }

  document.querySelectorAll(".page").forEach((sec) => {
    sec.classList.toggle("active", sec.id === pageId);
  });

  document.querySelectorAll("nav button").forEach((btn) => {
    btn.classList.toggle("active", btn.id === "nav-" + pageId);
  });

  if (pageId === "bookings") {
    renderBookings();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getSelectedOption() {
  const capEl = document.querySelector('input[name="capacity"]:checked');
  const qualEl = document.querySelector('input[name="quality"]:checked');
  const distEl = document.getElementById("distanceZone");
  const selectedDist = distEl.options[distEl.selectedIndex];

  const basePrice = Number(capEl.dataset.price);
  const waterFee = Number(qualEl.dataset.fee);
  const freight = Number(selectedDist.dataset.freight);
  const total = basePrice + waterFee + freight;

  return {
    capLabel: capEl.dataset.label,
    qualLabel: qualEl.dataset.label,
    zoneLabel: distEl.value,
    basePrice,
    waterFee,
    freight,
    total
  };
}

function updateSummary() {
  document.querySelectorAll(".choice").forEach((card) => {
    const input = card.querySelector('input[type="radio"]');
    card.classList.toggle("selected", input.checked);
  });

  const info = getSelectedOption();
  const text =
    `Selected: <strong>${info.capLabel}</strong> + <strong>${info.qualLabel}</strong> ` +
    `(Base ₹${info.basePrice} + Water ₹${info.waterFee} + ${info.zoneLabel} Freight ₹${info.freight}) = ` +
    `<strong>Total: ₹${info.total}</strong>`;

  document.getElementById("selectSummary").innerHTML = text;
  document.getElementById("bookingSummary").innerHTML = text;
}

function loadBookings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
  } catch (e) {
    // Fallback to defaults if storage is unavailable
  }
  return [...DEFAULT_BOOKINGS];
}

function saveBookings(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    // Ignore storage quota errors
  }
}

function renderBookings() {
  const list = loadBookings();
  const tbody = document.getElementById("bookingsBody");
  tbody.innerHTML = list
    .map((b) => {
      const cls = b.status.toLowerCase();
      return `
        <tr>
          <td><strong>${b.id}</strong></td>
          <td>${b.tanker}</td>
          <td>${b.slot}</td>
          <td>${b.address}<br /><small class="muted">Landmark: ${b.landmark}</small></td>
          <td><strong>₹${b.total}</strong></td>
          <td><span class="status ${cls}">${b.status}</span></td>
        </tr>
      `;
    })
    .join("");
}

function resetBookings() {
  saveBookings([...DEFAULT_BOOKINGS]);
  renderBookings();
}

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const idVal = document.getElementById("loginId").value.trim();
  const passVal = document.getElementById("loginPass").value.trim();

  if (!idVal || !passVal) {
    alert("Please enter both Mobile/Email and Password, or click Continue as Guest.");
    return;
  }

  setAuthState(true, idVal);
  showPage("home");
});

document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const info = getSelectedOption();
  const slot = document.getElementById("timeSlot").value;
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("deliveryAddress").value.trim();
  const landmark = document.getElementById("emergencyLandmark").value.trim();

  const existing = loadBookings();
  const nextNum = 1021 + existing.length;
  const newBooking = {
    id: `#AQ-${nextNum}`,
    tanker: `${info.capLabel} (${info.qualLabel})`,
    slot,
    address: `${address} (${name}, ${phone})`,
    landmark,
    total: info.total,
    status: "Scheduled"
  };

  existing.unshift(newBooking);
  saveBookings(existing);

  const box = document.getElementById("confirmBox");
  box.classList.remove("hidden");
  box.innerHTML =
    `<strong>Booking Confirmed (${newBooking.id})!</strong> ` +
    `Tanker: ${newBooking.tanker} | Slot: ${slot} | Total: <strong>₹${info.total}</strong>. ` +
    `<button type="button" class="btn small" onclick="showPage('bookings')">View in My Bookings</button>`;

  this.reset();
  updateSummary();
});

updateSummary();
renderBookings();
