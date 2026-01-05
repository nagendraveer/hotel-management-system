const rates = { Standard: 100, Deluxe: 150, Suite: 200 };

const form = document.getElementById("bookingForm");
const bookingsList = document.getElementById("bookingsList");
const submitBtn = document.getElementById("submitBtn");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const checkInDate = document.getElementById("checkInDate");
const checkOutDate = document.getElementById("checkOutDate");
const roomType = document.getElementById("roomType");
const guestsInput = document.getElementById("guests");
const totalCostEl = document.getElementById("totalCost");

let editingId = null;

/* ===== PRICE CALCULATION ===== */
function updateCost() {
  if (!checkInDate.value || !checkOutDate.value) {
    totalCostEl.textContent = "$0";
    return;
  }

  const inDate = new Date(checkInDate.value);
  const outDate = new Date(checkOutDate.value);

  if (outDate <= inDate) {
    totalCostEl.textContent = "$0";
    return;
  }

  const days = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24));
  const cost = days * rates[roomType.value];

  totalCostEl.textContent = `$${cost}`;
}

checkInDate.addEventListener("change", updateCost);
checkOutDate.addEventListener("change", updateCost);
roomType.addEventListener("change", updateCost);

/* ===== SUBMIT FORM ===== */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    checkInDate: checkInDate.value,
    checkOutDate: checkOutDate.value,
    roomType: roomType.value,
    guests: Number(guestsInput.value)
  };

  console.log("Sending data →", data);

  if (!data.name || !data.email || !data.checkInDate || !data.checkOutDate || !data.roomType || !data.guests) {
    alert("Please fill all fields");
    return;
  }

  const url = editingId ? `/api/bookings/${editingId}` : "/api/bookings";
  const method = editingId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await res.json();

  if (!res.ok) {
    alert(result.error);
    return;
  }

  alert(editingId ? "Booking Updated!" : "Booking Successful!");

  form.reset();
  editingId = null;
  submitBtn.textContent = "Confirm Booking";
  totalCostEl.textContent = "$0";
  loadBookings();
});

/* ===== LOAD BOOKINGS ===== */
async function loadBookings() {
  const res = await fetch("/api/bookings");
  const bookings = await res.json();

  bookingsList.innerHTML = "";

  bookings.forEach(b => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${b.name}</strong> | ${b.roomType}<br>
      ${b.checkInDate.split("T")[0]} → ${b.checkOutDate.split("T")[0]}<br>
      <strong>$${b.totalCost}</strong><br>
      <button onclick="editBooking('${b._id}')">Edit</button>
      <button onclick="deleteBooking('${b._id}')">Delete</button>
    `;
    bookingsList.appendChild(li);
  });
}

/* ===== EDIT ===== */
async function editBooking(id) {
  const res = await fetch("/api/bookings");
  const bookings = await res.json();
  const b = bookings.find(x => x._id === id);

  nameInput.value = b.name;
  emailInput.value = b.email;
  checkInDate.value = b.checkInDate.split("T")[0];
  checkOutDate.value = b.checkOutDate.split("T")[0];
  roomType.value = b.roomType;
  guestsInput.value = b.guests;

  updateCost();

  editingId = id;
  submitBtn.textContent = "Update Booking";
}

/* ===== DELETE ===== */
async function deleteBooking(id) {
  if (confirm("Delete this booking?")) {
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    loadBookings();
  }
}

/* INIT */
loadBookings();
