const monthYear = document.getElementById("monthYear");
const daysContainer = document.getElementById("days");
const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const eventList = document.getElementById("eventList");
const eventForm = document.getElementById("eventForm");
const eventInput = document.getElementById("eventInput");
const eventItemTemplate = document.getElementById("eventItemTemplate");

const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const todayBtn = document.getElementById("todayBtn");
const themeToggleBtn = document.getElementById("themeToggle");

const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

let currentDate = new Date();
let selectedDate = new Date();
let eventsByDate = loadEvents();

function getPreferredTheme() {
    const savedTheme = localStorage.getItem("calendarTheme");
    if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
    document.body.dataset.theme = theme;
    themeToggleBtn.textContent = theme === "dark" ? "Light" : "Dark";
    themeToggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
}

function initializeTheme() {
    applyTheme(getPreferredTheme());

    themeToggleBtn.addEventListener("click", () => {
        const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        localStorage.setItem("calendarTheme", nextTheme);
    });
}

function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function isSameDate(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function loadEvents() {
    try {
        const saved = localStorage.getItem("calendarEvents");
        return saved ? JSON.parse(saved) : {};
    } catch (error) {
        return {};
    }
}

function saveEvents() {
    localStorage.setItem("calendarEvents", JSON.stringify(eventsByDate));
}

function populateSelectors() {
    months.forEach((monthName, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = monthName;
        monthSelect.appendChild(option);
    });

    const currentYear = new Date().getFullYear();
    for (let year = currentYear - 50; year <= currentYear + 50; year += 1) {
        const option = document.createElement("option");
        option.value = String(year);
        option.textContent = String(year);
        yearSelect.appendChild(option);
    }
}

function createDayCell(date, isMutedDay) {
    const dayButton = document.createElement("button");
    dayButton.type = "button";
    dayButton.className = "day";

    if (date.getDay() === 6) {
        dayButton.classList.add("saturday");
    }

    if (isMutedDay) {
        dayButton.classList.add("muted");
    }

    if (isSameDate(date, new Date())) {
        dayButton.classList.add("today");
    }

    if (isSameDate(date, selectedDate)) {
        dayButton.classList.add("selected");
    }

    const dayNumber = document.createElement("div");
    dayNumber.className = "day-number";
    dayNumber.textContent = String(date.getDate());
    dayButton.appendChild(dayNumber);

    const dayKey = toDateKey(date);
    if (eventsByDate[dayKey] && eventsByDate[dayKey].length > 0) {
        const eventDot = document.createElement("div");
        eventDot.className = "event-dot";
        dayButton.appendChild(eventDot);
    }

    dayButton.addEventListener("click", () => {
        selectedDate = new Date(date);
        currentDate = new Date(date.getFullYear(), date.getMonth(), 1);
        syncSelectors();
        renderCalendar();
        renderSelectedDateEvents();
    });

    return dayButton;
}

function syncSelectors() {
    monthSelect.value = String(currentDate.getMonth());
    yearSelect.value = String(currentDate.getFullYear());
}

function renderCalendar() {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();

    monthYear.textContent = `${months[month]} ${year}`;
    daysContainer.innerHTML = "";

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    for (let i = firstDayOfMonth - 1; i >= 0; i -= 1) {
        const date = new Date(year, month - 1, prevMonthDays - i);
        daysContainer.appendChild(createDayCell(date, true));
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const date = new Date(year, month, day);
        daysContainer.appendChild(createDayCell(date, false));
    }

    const totalCells = daysContainer.children.length;
    const remainingCells = totalCells <= 35 ? 35 - totalCells : 42 - totalCells;

    for (let day = 1; day <= remainingCells; day += 1) {
        const date = new Date(year, month + 1, day);
        daysContainer.appendChild(createDayCell(date, true));
    }
}

function renderSelectedDateEvents() {
    const readableDate = selectedDate.toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    selectedDateTitle.textContent = readableDate;
    eventList.innerHTML = "";

    const key = toDateKey(selectedDate);
    const events = eventsByDate[key] || [];

    if (events.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-state";
        emptyItem.textContent = "No events for this date.";
        eventList.appendChild(emptyItem);
        return;
    }

    events.forEach((eventText, index) => {
        const item = eventItemTemplate.content.firstElementChild.cloneNode(true);
        item.querySelector(".event-text").textContent = eventText;

        const deleteButton = item.querySelector(".delete-event");
        deleteButton.addEventListener("click", () => {
            eventsByDate[key].splice(index, 1);
            if (eventsByDate[key].length === 0) {
                delete eventsByDate[key];
            }
            saveEvents();
            renderCalendar();
            renderSelectedDateEvents();
        });

        eventList.appendChild(item);
    });
}

function addSelectedDateEvent(eventText) {
    const key = toDateKey(selectedDate);
    if (!eventsByDate[key]) {
        eventsByDate[key] = [];
    }
    eventsByDate[key].push(eventText);
    saveEvents();
}

prevBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    syncSelectors();
    renderCalendar();
});

nextBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    syncSelectors();
    renderCalendar();
});

todayBtn.addEventListener("click", () => {
    const today = new Date();
    currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedDate = today;
    syncSelectors();
    renderCalendar();
    renderSelectedDateEvents();
});

monthSelect.addEventListener("change", () => {
    currentDate.setMonth(Number(monthSelect.value));
    renderCalendar();
});

yearSelect.addEventListener("change", () => {
    currentDate.setFullYear(Number(yearSelect.value));
    renderCalendar();
});

eventForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = eventInput.value.trim();
    if (!value) {
        return;
    }

    addSelectedDateEvent(value);
    eventInput.value = "";
    renderCalendar();
    renderSelectedDateEvents();
});

initializeTheme();
populateSelectors();
currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
syncSelectors();
renderCalendar();
renderSelectedDateEvents();
