# SpaceTrack — Space Intelligence Dashboard

SpaceTrack is a responsive, dark-themed dashboard that combines two public APIs to explore near-Earth asteroids and upcoming rocket launches. It uses vanilla HTML, CSS and JavaScript with Chart.js.

## APIs used

### 1. NASA Near Earth Object Web Service (NeoWs)
- Documentation: https://api.nasa.gov/
- Data used: asteroid name, estimated diameter, close-approach date, relative velocity, miss distance and potentially hazardous classification.
- Example request (replace `DEMO_KEY` with your own key):

```text
https://api.nasa.gov/neo/rest/v1/feed?start_date=2026-12-04&end_date=2026-12-10&api_key=DEMO_KEY
```

NASA NeoWs Feed accepts a start date and end date, with a maximum seven-day window. The application calculates the next seven calendar days automatically.

Get a free NASA API key: https://api.nasa.gov/

### 2. The Space Devs — Launch Library 2
- Documentation: https://ll.thespacedevs.com/docs/
- Data used: launch name, launch date, status, provider, rocket configuration and launch location.
- Example request:

```text
https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=100&ordering=net
```

The free unauthenticated service is rate-limited to 15 requests per hour. Avoid repeatedly refreshing during development. The dashboard requests data on page load and when the user presses Refresh.

## Charts and reasons

1. **Asteroid size distribution (bar chart):** groups objects by estimated maximum diameter. A bar chart makes comparisons between size ranges straightforward.
2. **Hazard classification (doughnut chart):** compares the number of potentially hazardous objects with other tracked objects. A doughnut chart communicates proportions.
3. **Close approach timeline (line chart):** counts close approaches per date. A line chart makes changes over time easier to see.
4. **Launches by provider (horizontal bar chart):** counts upcoming launches by service provider. A bar chart supports comparison across providers.

All chart values are calculated from live API responses. If an API returns no matching records, its chart may be empty.

## Data transformation

- NASA's `near_earth_objects` object is grouped under date keys. The application flattens those arrays into one asteroid list.
- Diameter values are taken from `estimated_diameter.meters`.
- Close-approach information is read from `close_approach_data`.
- Asteroids are grouped into five diameter buckets for the size chart.
- Hazardous status is counted from `is_potentially_hazardous_asteroid`.
- Asteroids are counted by `close_approach_date` for the timeline.
- Launch records are grouped by `launch_service_provider.name`.
- Missing launch fields are displayed with fallback labels rather than causing the page to fail.

## Interactivity

- Refresh button requests updated data from both APIs.
- Asteroid search filters the watchlist by asteroid name.
- Charts show values and labels in tooltips on hover.
- Sidebar navigation scrolls to dashboard sections.
- Responsive sidebar menu is available on small screens.
- Loading and API error messages are displayed on the page.

## Project structure

```text
spacetrack-dashboard/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── style.css
└── js/
    ├── api.js
    ├── app.js
    └── charts.js
```

## Run locally

Because the app uses browser `fetch()`, run it through a local development server rather than opening the HTML file directly.

**VS Code:** install/use Live Server, right-click `index.html`, then choose **Open with Live Server**.

**Python (optional):**
```bash
python -m http.server 5500
```
Open `http://localhost:5500`.

## Deploy to Vercel

1. Create a public GitHub repository named `spacetrack-dashboard`.
2. Upload/push this project to the repository.
3. Sign in to https://vercel.com/ and choose **Add New → Project**.
4. Import the GitHub repository.
5. Framework Preset: **Other**.
6. Build Command: leave empty.
7. Output Directory: `.` (the project root).
8. Deploy and open the generated live URL.

This is a static website; no build command is required.

## Important API notes

- Replace `DEMO_KEY` in `js/api.js` with your personal NASA API key for more reliable quota.
- Do not publish a paid/private API key in a public repository. NASA's free key is suitable for this client-side classroom demo, but a production app should proxy secret keys through a backend.
- Launch Library 2 documents a limit of 15 requests per hour for unauthenticated users. Do not put the refresh function on an automatic rapid timer.
- API availability, rate limits and data completeness are controlled by the API providers.
- SpaceTrack is an educational project and is not affiliated with NASA or The Space Devs.

## Credits
- NASA Open APIs / NeoWs: https://api.nasa.gov/
- The Space Devs Launch Library 2: https://ll.thespacedevs.com/docs/
- Chart.js: https://www.chartjs.org/

## live link

https://spacetrack-six.vercel.app/
