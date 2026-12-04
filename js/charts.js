const chartInstances = {};
const chartColors = { purple: "#a895ff", blue: "#63b8ff", cyan: "#55d7d0", orange: "#ffad70", green: "#62d6ad", muted: "#74839e" };
Chart.defaults.color = "#8290aa";
Chart.defaults.font.family = "'DM Sans', sans-serif";
Chart.defaults.font.size = 10;

function destroyChart(id) {
  if (chartInstances[id]) chartInstances[id].destroy();
}
function makeChart(id, config) {
  destroyChart(id);
  const canvas = document.getElementById(id);
  if (!canvas) return;
  chartInstances[id] = new Chart(canvas, config);
}
function commonOptions() {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "#9ba9c1", usePointStyle: true, boxWidth: 7, padding: 16 } } },
    scales: {
      x: { grid: { color: "rgba(130,144,170,.09)" }, ticks: { color: "#8290aa" }, border: { display: false } },
      y: { beginAtZero: true, grid: { color: "rgba(130,144,170,.09)" }, ticks: { color: "#8290aa" }, border: { display: false } }
    }
  };
}
function renderCharts(asteroids, launches) {
  const sizeBuckets = [
    { label: "Under 10 m", min: 0, max: 10 },
    { label: "10–50 m", min: 10, max: 50 },
    { label: "50–100 m", min: 50, max: 100 },
    { label: "100–500 m", min: 100, max: 500 },
    { label: "500 m+", min: 500, max: Infinity }
  ];
  const sizeCounts = sizeBuckets.map(bucket => asteroids.filter(a => a.maxDiameter >= bucket.min && a.maxDiameter < bucket.max).length);
  const base = commonOptions();
  makeChart("diameterChart", {
    type: "bar",
    data: { labels: sizeBuckets.map(b => b.label), datasets: [{ label: "Asteroids", data: sizeCounts, backgroundColor: chartColors.purple, borderRadius: 5, maxBarThickness: 42 }] },
    options: { ...base, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.raw} objects` } } } }
  });

  const hazardous = asteroids.filter(a => a.hazardous).length;
  makeChart("hazardChart", {
    type: "doughnut",
    data: { labels: ["Potentially hazardous", "Other tracked objects"], datasets: [{ data: [hazardous, Math.max(asteroids.length - hazardous, 0)], backgroundColor: [chartColors.orange, "#354565"], borderColor: "#101a2e", borderWidth: 5, hoverOffset: 7 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "70%", plugins: { legend: { position: "bottom", labels: { color: "#9ba9c1", usePointStyle: true, boxWidth: 7, padding: 14 } } } }
  });

  const dateCounts = {};
  asteroids.forEach(a => { dateCounts[a.approachDate] = (dateCounts[a.approachDate] || 0) + 1; });
  const dates = Object.keys(dateCounts).sort();
  makeChart("timelineChart", {
    type: "line",
    data: { labels: dates, datasets: [{ label: "Close approaches", data: dates.map(d => dateCounts[d]), borderColor: chartColors.blue, backgroundColor: "rgba(99,184,255,.13)", fill: true, tension: .35, pointRadius: 4, pointBackgroundColor: chartColors.blue }] },
    options: { ...base, plugins: { legend: { display: false } }, scales: { ...base.scales, y: { ...base.scales.y, ticks: { ...base.scales.y.ticks, precision: 0 } } } }
  });

  const providerCounts = {};
  launches.forEach(l => { providerCounts[l.provider] = (providerCounts[l.provider] || 0) + 1; });
  const providers = Object.entries(providerCounts).sort((a,b) => b[1]-a[1]).slice(0, 8);
  makeChart("providerChart", {
    type: "bar",
    data: { labels: providers.map(p => p[0].length > 19 ? p[0].slice(0, 17) + "…" : p[0]), datasets: [{ label: "Upcoming launches", data: providers.map(p => p[1]), backgroundColor: chartColors.cyan, borderRadius: 5, maxBarThickness: 36 }] },
    options: { ...base, indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.raw} launches` } } }, scales: { x: { ...base.scales.x, ticks: { ...base.scales.x.ticks, precision: 0 } }, y: { ...base.scales.y, grid: { display: false } } } }
  });
}
