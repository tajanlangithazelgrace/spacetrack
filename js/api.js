/* SpaceTrack API layer
   NASA NeoWs: asteroid feed (maximum seven-day date window).
   Launch Library 2: upcoming launch records.
*/
const API_CONFIG = {
  nasaKey: "DEMO_KEY", // Replace with your personal key from https://api.nasa.gov/
  nasaBase: "https://api.nasa.gov/neo/rest/v1",
  launchBase: "https://ll.thespacedevs.com/2.3.0"
};

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    let detail = "";
    try { const body = await response.json(); detail = body.error?.message || body.detail || ""; } catch (_) {}
    throw new Error(`Request failed (${response.status})${detail ? ": " + detail : ""}`);
  }
  return response.json();
}

function dateOnly(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function getAsteroids() {
  const start = new Date();
  const end = new Date(start);
  end.setDate(end.getDate() + 6); // NASA NeoWs feed supports up to seven calendar days.
  const url = `${API_CONFIG.nasaBase}/feed?start_date=${dateOnly(start)}&end_date=${dateOnly(end)}&api_key=${encodeURIComponent(API_CONFIG.nasaKey)}`;
  const data = await fetchJSON(url);
  const objects = Object.values(data.near_earth_objects || {}).flat();
  return objects.map(item => {
    const approach = item.close_approach_data?.[0] || {};
    const diameter = item.estimated_diameter?.meters || {};
    return {
      id: item.id,
      name: item.name || "Unnamed object",
      hazardous: Boolean(item.is_potentially_hazardous_asteroid),
      minDiameter: Number(diameter.estimated_diameter_min || 0),
      maxDiameter: Number(diameter.estimated_diameter_max || 0),
      approachDate: approach.close_approach_date || "Unknown",
      velocity: Number(approach.relative_velocity?.kilometers_per_hour || 0),
      missDistance: Number(approach.miss_distance?.kilometers || 0)
    };
  }).sort((a, b) => a.approachDate.localeCompare(b.approachDate));
}

async function getLaunches() {
  const url = `${API_CONFIG.launchBase}/launches/upcoming/?limit=100&ordering=net`;
  const data = await fetchJSON(url);
  return (data.results || []).map(item => ({
    id: item.id,
    name: item.name || "Unnamed launch",
    date: item.net || null,
    status: item.status?.name || "Status unknown",
    provider: item.launch_service_provider?.name || "Unknown provider",
    rocket: item.rocket?.configuration?.name || "Rocket details unavailable",
    location: item.pad?.location?.name || item.pad?.name || "Launch location unavailable",
    image: item.image || ""
  }));
}
