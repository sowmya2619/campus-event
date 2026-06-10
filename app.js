const storageKey = "campus-eventhub-state-v2";

const demoEvents = [
  {
    id: "event-hackathon",
    title: "CodeSprint Inter-College Hackathon",
    college: "GVP College of Engineering for Women",
    category: "Hackathon",
    mode: "Offline",
    date: "2026-06-14",
    venue: "Innovation Lab, Visakhapatnam",
    capacity: 120,
    skills: ["Java", "Python", "Problem Solving", "REST APIs"],
    description: "A 24-hour coding challenge for building practical web and automation solutions."
  },
  {
    id: "event-cloud-workshop",
    title: "Cloud Foundations Workshop",
    college: "AANM & VVRSR Polytechnic",
    category: "Workshop",
    mode: "Hybrid",
    date: "2026-06-22",
    venue: "Seminar Hall + Online Meet",
    capacity: 80,
    skills: ["Cloud", "Deployment", "Git", "PythonAnywhere"],
    description: "Hands-on session covering cloud basics, app deployment, and project documentation."
  },
  {
    id: "event-tech-quiz",
    title: "Tech Quiz League",
    college: "Andhra University",
    category: "Technical",
    mode: "Online",
    date: "2026-07-03",
    venue: "Virtual Platform",
    capacity: 200,
    skills: ["DBMS", "Networking", "DSA", "Cybersecurity"],
    description: "A competitive quiz event focused on core computer science and emerging technologies."
  },
  {
    id: "event-cultural-fest",
    title: "Cultural Fest Auditions",
    college: "Gayatri Vidya Parishad",
    category: "Cultural",
    mode: "Offline",
    date: "2026-07-11",
    venue: "Main Auditorium",
    capacity: 150,
    skills: ["Teamwork", "Creativity", "Presentation"],
    description: "Inter-college auditions for music, painting, dance, and stage performances."
  }
];

const demoRegistrations = [
  {
    id: "registration-demo",
    studentName: "Sowmya Sushma Balla",
    studentCollege: "GVP College of Engineering for Women",
    studentEmail: "sowmysushma2619@gmail.com",
    eventId: "event-hackathon"
  }
];

let state = loadState();

const elements = {
  totalEvents: document.getElementById("totalEvents"),
  totalRegistrations: document.getElementById("totalRegistrations"),
  totalColleges: document.getElementById("totalColleges"),
  upcomingEvents: document.getElementById("upcomingEvents"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  modeFilter: document.getElementById("modeFilter"),
  eventGrid: document.getElementById("eventGrid"),
  eventSelect: document.getElementById("eventSelect"),
  registrationForm: document.getElementById("registrationForm"),
  eventForm: document.getElementById("eventForm"),
  registrationRows: document.getElementById("registrationRows"),
  seedDataBtn: document.getElementById("seedDataBtn"),
  toast: document.getElementById("toast"),
  views: document.querySelectorAll(".app-view"),
  viewButtons: document.querySelectorAll("[data-view]")
};

document.addEventListener("DOMContentLoaded", () => {
  render();
  wireEvents();
});

function wireEvents() {
  elements.searchInput.addEventListener("input", renderEvents);
  elements.categoryFilter.addEventListener("change", renderEvents);
  elements.modeFilter.addEventListener("change", renderEvents);
  elements.registrationForm.addEventListener("submit", handleRegistration);
  elements.eventForm.addEventListener("submit", handleEventCreate);
  elements.viewButtons.forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });
  elements.seedDataBtn.addEventListener("click", () => {
    state = createDemoState();
    saveState();
    render();
    showView("homeView");
    toast("Demo data restored");
  });
}

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return createDemoState();

  try {
    return JSON.parse(saved);
  } catch (_error) {
    return createDemoState();
  }
}

function createDemoState() {
  return {
    events: structuredClone(demoEvents),
    registrations: structuredClone(demoRegistrations)
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function render() {
  renderStats();
  renderEvents();
  renderEventOptions();
  renderRegistrations();
}

function renderStats() {
  const colleges = new Set(state.events.map((event) => event.college));
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = state.events.filter((event) => event.date >= today);

  elements.totalEvents.textContent = state.events.length;
  elements.totalRegistrations.textContent = state.registrations.length;
  elements.totalColleges.textContent = colleges.size;
  elements.upcomingEvents.textContent = upcoming.length;
}

function renderEvents() {
  const search = elements.searchInput.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  const mode = elements.modeFilter.value;

  const filtered = state.events.filter((event) => {
    const text = [
      event.title,
      event.college,
      event.category,
      event.mode,
      event.venue,
      event.skills.join(" ")
    ].join(" ").toLowerCase();

    return (!search || text.includes(search))
      && (category === "All" || event.category === category)
      && (mode === "All" || event.mode === mode);
  });

  if (!filtered.length) {
    elements.eventGrid.innerHTML = '<div class="empty-state">No events match the current filters.</div>';
    return;
  }

  elements.eventGrid.innerHTML = filtered
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => {
      const registered = state.registrations.filter((item) => item.eventId === event.id).length;
      return `
        <article class="event-card">
          <header>
            <div>
              <h3>${escapeHtml(event.title)}</h3>
              <div class="event-meta">${escapeHtml(event.college)} | ${formatDate(event.date)}</div>
            </div>
            <span class="badge">${escapeHtml(event.category)}</span>
          </header>
          <p>${escapeHtml(event.description)}</p>
          <div class="tag-list">
            ${event.skills.map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`).join("")}
          </div>
          <div class="event-footer">
            <span class="event-meta">${escapeHtml(event.mode)} | ${escapeHtml(event.venue)}</span>
            <strong>${registered}/${event.capacity} registered</strong>
          </div>
          <button class="event-register-button" type="button" data-register-event="${event.id}">Register Student</button>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-register-event]").forEach((button) => {
    button.addEventListener("click", () => {
      elements.eventSelect.value = button.dataset.registerEvent;
      showView("studentView");
    });
  });
}

function renderEventOptions() {
  elements.eventSelect.innerHTML = state.events
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => `<option value="${event.id}">${escapeHtml(event.title)}</option>`)
    .join("");
}

function renderRegistrations() {
  if (!state.registrations.length) {
    elements.registrationRows.innerHTML = '<tr><td colspan="4">No registrations yet.</td></tr>';
    return;
  }

  elements.registrationRows.innerHTML = state.registrations
    .slice()
    .reverse()
    .map((registration) => {
      const event = state.events.find((item) => item.id === registration.eventId);
      return `
        <tr>
          <td>${escapeHtml(registration.studentName)}</td>
          <td>${escapeHtml(registration.studentCollege)}</td>
          <td>${escapeHtml(event?.title || "Event removed")}</td>
          <td>${escapeHtml(registration.studentEmail)}</td>
        </tr>
      `;
    })
    .join("");
}

function handleRegistration(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const selectedEvent = state.events.find((item) => item.id === data.eventId);
  const registered = state.registrations.filter((item) => item.eventId === data.eventId).length;

  if (selectedEvent && registered >= Number(selectedEvent.capacity)) {
    toast("Event capacity is full");
    return;
  }

  state.registrations.push({
    id: makeId("registration"),
    studentName: data.studentName.trim(),
    studentCollege: data.studentCollege.trim(),
    studentEmail: data.studentEmail.trim(),
    eventId: data.eventId
  });

  saveState();
  event.currentTarget.reset();
  render();
  showView("homeView");
  toast("Student registered successfully");
}

function handleEventCreate(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));

  state.events.push({
    id: makeId("event"),
    title: data.title.trim(),
    college: data.college.trim(),
    category: data.category,
    mode: data.mode,
    date: data.date,
    venue: data.venue.trim(),
    capacity: Number(data.capacity),
    skills: data.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
    description: data.description.trim()
  });

  saveState();
  event.currentTarget.reset();
  render();
  showView("homeView");
  toast("Event published successfully");
}

function showView(viewId) {
  elements.views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  document.querySelectorAll(".nav-button[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${dateValue}T00:00:00`));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function toast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  setTimeout(() => elements.toast.classList.remove("show"), 2200);
}
