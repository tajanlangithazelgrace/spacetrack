let allAsteroids = [];
let allLaunches = [];

const $ = id => document.getElementById(id);
const number = value => new Intl.NumberFormat().format(value);
const compact = value => new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(value);
const dateLabel = value => value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC" : "Date to be confirmed";

function setNotice(message, type = "") {
  const notice = $("notice");
  notice.textContent = message;
  notice.className = `notice ${type}`;
}
function renderStats() {
  $("totalAsteroids").textContent = number(allAsteroids.length);
  $("hazardousAsteroids").textContent = number(allAsteroids.filter(a => a.hazardous).length);
  $("totalLaunches").textContent = number(allLaunches.length);
  const largest = allAsteroids.reduce((max, a) => Math.max(max, a.maxDiameter), 0);
  $("largestAsteroid").textContent = largest ? `${largest >= 1000 ? (largest / 1000).toFixed(2) + " km" : Math.round(largest) + " m"}` : "—";
}
function renderAsteroidTable(filter = "") {
  const filtered = allAsteroids.filter(a => a.name.toLowerCase().includes(filter.toLowerCase()));
  const rows = filtered.slice(0, 30).map(a => `
    <tr>
      <td><div class="object-name">${escapeHTML(a.name)}</div><div class="sub-id">NASA ID: ${escapeHTML(a.id)}</div></td>
      <td>${escapeHTML(a.approachDate)}</td>
      <td>${a.minDiameter.toFixed(1)}–${a.maxDiameter.toFixed(1)} m</td>
      <td>${number(Math.round(a.velocity))} km/h</td>
      <td>${compact(a.missDistance)} km</td>
      <td><span class="status-pill ${a.hazardous ? "hazard" : ""}">${a.hazardous ? "Potentially hazardous" : "Not flagged"}</span></td>
    </tr>`).join("");
  $("asteroidTable").innerHTML = rows || `<tr><td colspan="6" class="empty-cell">No asteroids match your search.</td></tr>`;
  $("tableFooter").textContent = `Showing ${Math.min(filtered.length, 30)} of ${filtered.length} matching objects · NASA NeoWs`;
}
function renderLaunches() {
  const list = allLaunches.slice(0, 8);
  $("launchList").innerHTML = list.length ? list.map(l => `
    <div class="launch-item">
      <div><div class="launch-name">${escapeHTML(l.name)}</div><div class="launch-provider">${escapeHTML(l.provider)} · ${escapeHTML(l.rocket)}</div></div>
      <div class="launch-date">${escapeHTML(dateLabel(l.date))}</div>
      <div class="launch-location">⌖ ${escapeHTML(l.location)} · ${escapeHTML(l.status)}</div>
    </div>`).join("") : `<div class="loading-line">No upcoming launches were returned.</div>`;
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}
async function loadDashboard() {
  $("refreshButton").disabled = true;
  $("refreshButton").textContent = "Loading…";
  setNotice("Fetching live information from NASA NeoWs and Launch Library 2…");
  const [asteroidResult, launchResult] = await Promise.allSettled([getAsteroids(), getLaunches()]);
  const errors = [];
  if (asteroidResult.status === "fulfilled") allAsteroids = asteroidResult.value;
  else errors.push(`NASA: ${asteroidResult.reason.message}`);
  if (launchResult.status === "fulfilled") allLaunches = launchResult.value;
  else errors.push(`Launch Library 2: ${launchResult.reason.message}`);

  renderStats();
  renderAsteroidTable($("asteroidSearch").value);
  renderLaunches();
  if (asteroidResult.status === "fulfilled" && launchResult.status === "fulfilled") {
    renderCharts(allAsteroids, allLaunches);
    setNotice("Both API connections are working. Dashboard data was loaded successfully.", "success");
  } else {
    if (allAsteroids.length || allLaunches.length) renderCharts(allAsteroids, allLaunches);
    setNotice(`${errors.join(" | ")}. Check your connection or API limits, then try again.`, "warning");
  }
  $("lastUpdated").textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  $("refreshButton").disabled = false;
  $("refreshButton").innerHTML = "<span>↻</span> Refresh data";
}

$("refreshButton").addEventListener("click", loadDashboard);
$("asteroidSearch").addEventListener("input", event => renderAsteroidTable(event.target.value));
$("currentDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
$("menuButton").addEventListener("click", () => $("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => $("sidebar").classList.remove("open")));
loadDashboard();
