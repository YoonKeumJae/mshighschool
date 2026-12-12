// Set an ISO local date-time here to test a specific moment, or use null for the current time.
const TEST_NOW = null;

const eventStart = new Date(2026, 11, 12, 10, 0, 0);
const eventEnd = new Date(2026, 11, 12, 15, 0, 0);
const countdownLabel = document.getElementById("countdown-label");
const countdown = document.getElementById("countdown");
const countdownState = document.getElementById("countdown-state");
const liveSection = document.getElementById("live-section");
const liveEvent = document.getElementById("live-event");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("primary-navigation");
const themeToggle = document.querySelector(".theme-toggle");
const notice = document.getElementById("notice");
const themeColor = document.querySelector('meta[name="theme-color"]');
let noticeTimeout;

function applyTheme(theme, persist = false) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환");
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeColor.setAttribute("content", theme === "dark" ? "#10191f" : "#d7d4ce");

  if (persist) {
    localStorage.setItem("maso-festival-theme", theme);
  }

  void root.offsetHeight;
  window.requestAnimationFrame(() => root.classList.remove("theme-switching"));
}

const schedule = [
  { start: 10 * 60, end: 10 * 60 + 20, content: "개회(학생자치회 진행)", location: "체육관 2층 대강당(마소홀)" },
  { start: 10 * 60 + 20, end: 12 * 60 + 20, content: "1차 부스 운영", location: "4개 부스" },
  { start: 12 * 60 + 20, end: 13 * 60 + 10, content: "점심(급식)", location: "급식실" },
  { start: 13 * 60 + 10, end: 14 * 60 + 40, content: "2차 부스 운영", location: "4개 부스" },
  { start: 14 * 60 + 40, end: 15 * 60, content: "폐회·정리, 만족도 설문", location: "각 부스·교실" },
];

function getNow() {
  return TEST_NOW === null ? new Date() : new Date(TEST_NOW);
}

function updateCountdown(now) {
  const remaining = eventStart.getTime() - now.getTime();

  if (remaining > 0) {
    const totalSeconds = Math.floor(remaining / 1000);
    document.getElementById("countdown-days").textContent = String(Math.floor(totalSeconds / 86400)).padStart(2, "0");
    document.getElementById("countdown-hours").textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0");
    document.getElementById("countdown-minutes").textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    document.getElementById("countdown-seconds").textContent = String(totalSeconds % 60).padStart(2, "0");
    countdownLabel.hidden = false;
    countdown.hidden = false;
    countdownState.hidden = true;
    return;
  }

  countdownLabel.hidden = true;
  countdown.hidden = true;
  countdownState.hidden = false;
  countdownState.textContent = now < eventEnd ? "축제 진행 중" : "축제가 종료되었습니다";
}

function updateLiveEvent(now) {
  const isEventDay = now.getFullYear() === eventStart.getFullYear()
    && now.getMonth() === eventStart.getMonth()
    && now.getDate() === eventStart.getDate();
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const current = isEventDay
    ? schedule.find((item) => minutesNow >= item.start && minutesNow < item.end)
    : undefined;

  liveSection.hidden = !current;
  if (current) {
    liveEvent.textContent = `지금 진행 중: ${current.content} (${current.location})`;
  }
}

function updateEventStatus() {
  const now = getNow();
  updateCountdown(now);
  updateLiveEvent(now);
}

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  navigation.classList.toggle("is-open", isOpen);
}

function showComingSoon() {
  notice.hidden = false;
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => {
    notice.hidden = true;
  }, 2500);
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
});

navigation.addEventListener("click", (event) => {
  const target = event.target.closest("a, button");
  if (!target) {
    return;
  }
  setMenuOpen(false);
});

document.querySelectorAll("[data-coming-soon]").forEach((button) => {
  button.addEventListener("click", showComingSoon);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

applyTheme(document.documentElement.dataset.theme);
updateEventStatus();
window.setInterval(updateEventStatus, 1000);
