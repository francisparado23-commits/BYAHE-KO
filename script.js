/* ================= Data (approximate, hand-placed) ================= */
const TOWNS = [
 ["Malolos",14.843,120.811],["Meycauayan",14.737,120.961],["San Jose del Monte",14.814,121.045],
 ["Angat",14.934,121.030],["Balagtas",14.815,120.911],["Baliuag",14.954,120.897],
 ["Bocaue",14.798,120.926],["Bulakan",14.793,120.879],["Bustos",14.955,120.913],
 ["Calumpit",14.916,120.763],["Doña Remedios Trinidad",15.030,121.100],["Guiguinto",14.833,120.878],
 ["Hagonoy",14.834,120.735],["Marilao",14.758,120.948],["Norzagaray",14.912,121.043],
 ["Obando",14.710,120.936],["Pandi",14.865,120.960],["Paombong",14.833,120.790],
 ["Plaridel",14.886,120.857],["Pulilan",14.899,120.847],["San Ildefonso",15.073,120.941],
 ["San Miguel",15.145,120.976],["San Rafael",14.978,120.945],["Santa Maria",14.819,121.019],
];
const OUTLINE = [[120.70,14.80],[120.72,14.87],[120.74,14.94],[120.80,14.97],[120.88,15.02],[120.88,15.10],[120.93,15.18],[121.02,15.20],[121.10,15.15],[121.17,15.05],[121.17,14.95],[121.12,14.85],[121.08,14.77],[121.03,14.75],[120.98,14.70],[120.93,14.68],[120.88,14.72],[120.80,14.74],[120.72,14.76]];
const SEA = [[120.65,14.65],[120.93,14.65],[120.93,14.68],[120.88,14.72],[120.80,14.74],[120.72,14.76],[120.70,14.80],[120.65,14.84]];

// Extra junctions that are not towns: [lat, lon]
const EXTRA = {
  "Valenzuela":[14.700,120.990], "Novaliches":[14.745,121.050], "Apalit":[14.950,120.745],
  "X Marilao":[14.768,120.957], "X Bocaue":[14.803,120.940], "X Balagtas":[14.828,120.921],
  "X Plaridel":[14.880,120.870], "X Pulilan":[14.905,120.835], "X Calumpit":[14.935,120.785],
};
// [name, class, node list]  class: exp | hwy | road | ramp
const ROADS = [
 ["NLEX","exp",["Valenzuela","X Marilao","X Bocaue","X Balagtas","X Plaridel","X Pulilan","X Calumpit","Apalit"]],
 ["Ramp","ramp",["X Marilao","Marilao"]],["Ramp","ramp",["X Bocaue","Bocaue"]],["Ramp","ramp",["X Balagtas","Balagtas"]],
 ["Ramp","ramp",["X Plaridel","Plaridel"]],["Ramp","ramp",["X Pulilan","Pulilan"]],["Ramp","ramp",["X Calumpit","Calumpit"]],
 ["MacArthur Hwy","hwy",["Valenzuela","Meycauayan","Marilao","Bocaue","Balagtas","Guiguinto","Malolos","Calumpit","Apalit"]],
 ["Cagayan Valley Rd","hwy",["Guiguinto","Plaridel","Baliuag","Bustos","San Rafael","San Ildefonso","San Miguel"]],
 ["Quirino Hwy","hwy",["Novaliches","San Jose del Monte","Norzagaray","Angat"]],
 ["Plaridel–Pulilan Rd","road",["Plaridel","Pulilan","Calumpit"]],
 ["Marilao–Sta. Maria Rd","road",["Marilao","Santa Maria","San Jose del Monte"]],
 ["Bocaue–Pandi Rd","road",["Bocaue","Pandi","Santa Maria"]],
 ["Pandi–Angat Rd","road",["Pandi","Angat"]],
 ["Angat–San Rafael Rd","road",["Angat","San Rafael"]],
 ["Angat–DRT Rd","road",["Angat","Doña Remedios Trinidad"]],
 ["Malolos–Hagonoy Rd","road",["Malolos","Paombong","Hagonoy"]],
 ["Calumpit–Hagonoy Rd","road",["Calumpit","Hagonoy"]],
 ["Coastal Rd","road",["Malolos","Bulakan","Obando","Meycauayan"]],
];
const W = {ramp:1.1, road:2.4, hwy:3.4, exp:4.6}, SPEED = {ramp:40, road:30, hwy:45, exp:80};
const MULT = [1, .55, .25], TCOL = ["#3ecf6d", "#ffa629", "#e5484d"];
const REPORTS = {police:"🚓", crash:"💥", hazard:"⚠️", jam:"🚗"};
const CURRENT_LOCATION_NODE = "__current_location__";

/* ================= Helpers & projection ================= */
const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const menuButton = $("#menu");
const homeMenu = document.querySelector(".map-home-menu");
const menuOverlay = document.querySelector(".map-menu-overlay");
const menuClose = homeMenu.querySelector(".home-menu-close");
function setMenu(open) {
  homeMenu.classList.toggle("open", open);
  menuOverlay.classList.toggle("open", open);
  homeMenu.setAttribute("aria-hidden", String(!open));
  menuOverlay.setAttribute("aria-hidden", String(!open));
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => setMenu(true));
menuClose.addEventListener("click", () => setMenu(false));
menuOverlay.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
const make = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};
const K = 966, LON0 = 120.65, LAT0 = 15.25;
const project = (lon, lat) => [(lon - LON0) * K, (LAT0 - lat) * 1000];
const unproject = (x, y) => [x / K + LON0, LAT0 - y / 1000];
const poly = (pts) => "M" + pts.map((p) => p.join(",")).join("L") + "Z";
const hav = (a, b) => {
  const r = Math.PI / 180, h = Math.sin((b[0]-a[0])*r/2)**2 + Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;
  return 12742 * Math.asin(Math.sqrt(h));
};
function isInsideBulacan(lon, lat) {
  let inside = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i];
    const [xj, yj] = OUTLINE[j];
    if ((yi > lat) !== (yj > lat) &&
        lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/* ================= Nodes, edges, graph ================= */
const NODE = {};
TOWNS.forEach(([n, la, lo]) => NODE[n] = { ll: [la, lo], xy: project(lo, la) });
for (const n in EXTRA) NODE[n] = { ll: EXTRA[n], xy: project(EXTRA[n][1], EXTRA[n][0]) };

const EDGES = [], ADJ = {};
for (const n in NODE) ADJ[n] = [];
let currentLocationEdge = null;
let tripActive = false;
ROADS.forEach(([name, cls, ids]) => {
  for (let i = 0; i < ids.length - 1; i++) {
    const a = ids[i], b = ids[i+1];
    const e = { a, b, name, cls, km: hav(NODE[a].ll, NODE[b].ll) * 1.15, speed: SPEED[cls], t: 0 };
    EDGES.push(e); ADJ[a].push({ to: b, e }); ADJ[b].push({ to: a, e });
  }
});
let seed = 1, trafficOn = false;
function rollTraffic() {
  seed++;
  EDGES.forEach((e, i) => {
    const x = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453, r = x - Math.floor(x);
    const lim = e.cls === "exp" ? [.75, .93] : [.6, .85];
    e.t = r < lim[0] ? 0 : r < lim[1] ? 1 : 2;
  });
}
rollTraffic();
const kmh = (e) => e.speed * (trafficOn ? MULT[e.t] : 1);

/* ================= Map base: sea, province, town cells ================= */
const outPts = OUTLINE.map(([lo, la]) => project(lo, la));
$("#sea").setAttribute("d", poly(SEA.map(([lo, la]) => project(lo, la))));
$("#outline").setAttribute("d", poly(outPts));

function clip(pg, a, b) {
  const mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2, dx = b[0]-a[0], dy = b[1]-a[1];
  const f = (p) => (p[0]-mx)*dx + (p[1]-my)*dy, out = [];
  pg.forEach((p, i) => {
    const q = pg[(i+1) % pg.length], fp = f(p), fq = f(q);
    if (fp <= 0) out.push(p);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp/(fp-fq); out.push([p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t]); }
  });
  return out;
}
const centers = TOWNS.map((t) => NODE[t[0]].xy);
TOWNS.forEach(([name], i) => {
  let pg = outPts;
  centers.forEach((b, j) => { if (j !== i) pg = clip(pg, centers[i], b); });
  make("path", { class: "cell", d: poly(pg) }, $("#cells")).addEventListener("click", () => {
    if (!dragged && !pending && !tripActive) { $("#to").value = name; plan(); }
  });
  const g = make("g", { transform: `translate(${centers[i]})` }, $("#labels"));
  make("circle", { class: "dot", r: 1.6 }, g);
  make("text", { class: "lbl", y: -5 }, g).textContent = name;
});

/* ================= Roads (casing + fill, Waze-style) ================= */
function drawRoads() {
  const L = $("#roads"); L.innerHTML = "";
  ["ramp", "road", "hwy", "exp"].forEach((c) => {
    const es = EDGES.filter((e) => e.cls === c);
    const ln = (e, cls, w, extra = {}) => make("line", { class: cls, x1: NODE[e.a].xy[0], y1: NODE[e.a].xy[1], x2: NODE[e.b].xy[0], y2: NODE[e.b].xy[1], "stroke-width": w, ...extra }, L);
    es.forEach((e) => ln(e, "rc", W[c] + 1.4));
    es.forEach((e) => ln(e, "rf " + c, W[c], trafficOn ? { style: `stroke:${TCOL[e.t]}` } : {}));
  });
}
drawRoads();

/* ================= Routing (Dijkstra, traffic-aware) ================= */
const sel = { from: $("#from"), to: $("#to") };
TOWNS.forEach(([n]) => { sel.from.add(new Option(n, n)); sel.to.add(new Option(n, n)); });
sel.from.value = "Meycauayan"; sel.to.value = "Baliuag";
const requestedPlace = new URLSearchParams(window.location.search).get("place");
if (requestedPlace && TOWNS.some(([name]) => name === requestedPlace)) sel.to.value = requestedPlace;
const requestedFrom = new URLSearchParams(window.location.search).get("from");
if (requestedFrom && TOWNS.some(([name]) => name === requestedFrom)) sel.from.value = requestedFrom;
let cur = null;

function dijkstra(from, to) {
  const d = {}, prev = {}, done = new Set();
  for (const k in NODE) d[k] = Infinity;
  d[from] = 0;
  for (;;) {
    let u = null, best = Infinity;
    for (const k in d) if (!done.has(k) && d[k] < best) { best = d[k]; u = k; }
    if (u === null || u === to) break;
    done.add(u);
    ADJ[u].forEach(({ to: v, e }) => {
      const w = e.km / kmh(e);
      if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = { u, e }; }
    });
  }
  if (d[to] === Infinity) return null;
  const path = [];
  for (let v = to; v !== from; v = prev[v].u) path.unshift({ a: prev[v].u, b: v, e: prev[v].e });
  return path;
}

function plan() {
  const from = sel.from.value, to = sel.to.value, R = $("#route"); R.innerHTML = "";
  if (from === to) { cur = null; $("#eta").innerHTML = `<div class="big">${to}</div><div class="mu">Pick a different start to see a route.</div>`; return; }
  const path = dijkstra(from, to);
  if (!path) { cur = null; return; }
  const pts = [NODE[from].xy, ...path.map((s) => NODE[s.b].xy)].map((p) => p.join(",")).join(" ");
  make("polyline", { class: "rcase", points: pts, "stroke-width": 6.5 }, R);
  make("polyline", { class: "rline", points: pts, "stroke-width": 4.5 }, R);
  make("circle", { class: "stop", cx: NODE[to].xy[0], cy: NODE[to].xy[1], r: 4.5 }, R);
  const segs = path.map((s) => ({ a: NODE[s.a].xy, b: NODE[s.b].xy, km: s.e.km, v: kmh(s.e), name: s.e.name }));
  const km = segs.reduce((s, x) => s + x.km, 0), h = segs.reduce((s, x) => s + x.km / x.v, 0);
  const via = [...new Set(segs.map((s) => s.name).filter((n) => n !== "Ramp"))].join(" → ");
  cur = { via, to };
  showEta(h, km);
}
function showEta(h, km, speed) {
  const m = Math.max(1, Math.round(h * 60)), t = new Date(Date.now() + h * 3.6e6).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  $("#eta").innerHTML = `<div class="big">${m} min <small>· ${km.toFixed(1)} km${speed ? " · " + Math.round(speed) + " km/h" : ""}</small></div>
    <div class="mu">Arrive ${t} · to ${cur.to}</div><div class="mu">via ${cur.via}</div>`;
}

/* ================= Pan & zoom ================= */
const svg = $("#map"), root = $("#root");
let view = { k: 1, x: 0, y: 0 }, dragged = false, drag = null;
const applyView = () => root.setAttribute("transform", `translate(${view.x},${view.y}) scale(${view.k})`);
const toSvg = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
const toWorld = (s) => [(s.x - view.x) / view.k, (s.y - view.y) / view.k];
function zoomAt(sx, sy, f) {
  const k = Math.min(10, Math.max(1, view.k * f)), r = k / view.k;
  view.x = sx - (sx - view.x) * r; view.y = sy - (sy - view.y) * r; view.k = k;
  if (k === 1) view.x = view.y = 0;
  applyView();
}
svg.addEventListener("wheel", (e) => { e.preventDefault(); const s = toSvg(e); zoomAt(s.x, s.y, e.deltaY < 0 ? 1.2 : 1/1.2); }, { passive: false });
svg.addEventListener("pointerdown", (e) => { const s = toSvg(e); drag = { sx: s.x, sy: s.y, vx: view.x, vy: view.y, m: 0 }; dragged = false; });
window.addEventListener("pointermove", (e) => {
  const s = toSvg(e);
  if (drag) {
    const dx = s.x - drag.sx, dy = s.y - drag.sy; drag.m = Math.max(drag.m, Math.hypot(dx, dy));
    if (drag.m > 4) { dragged = true; view.x = drag.vx + dx; view.y = drag.vy + dy; applyView(); }
  }
  if (e.target.closest && e.target.closest("#map")) { const [lo, la] = unproject(...toWorld(s)); $("#coord").textContent = `${la.toFixed(4)}°N ${lo.toFixed(4)}°E`; }
});
window.addEventListener("pointerup", () => { drag = null; setTimeout(() => dragged = false, 0); });
$("#zin").onclick = () => zoomAt(265, 300, 1.4);
$("#zout").onclick = () => zoomAt(265, 300, 1/1.4);
$("#zreset").onclick = () => { view = { k: 1, x: 0, y: 0 }; applyView(); };

const useLocationButton = $("#use-location");
const locationStatus = $("#location-status");
function setCurrentLocation(position, { live = false } = {}) {
  const { latitude, longitude, accuracy } = position.coords;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    locationStatus.textContent = "The device returned an invalid location. Try again.";
    return false;
  }
  if (!isInsideBulacan(longitude, latitude)) {
    locationStatus.textContent = "Your location is outside Bulacan. Choose a Bulacan town as your start.";
    return false;
  }

  const nearestTown = TOWNS.reduce((closest, [name, lat, lon]) => {
    const distance = hav([latitude, longitude], [lat, lon]);
    return !closest || distance < closest.distance ? { name, lat, lon, distance } : closest;
  }, null);
  if (!nearestTown) {
    locationStatus.textContent = "Could not find a nearby Bulacan town for routing.";
    return false;
  }

  if (!NODE[CURRENT_LOCATION_NODE]) {
    NODE[CURRENT_LOCATION_NODE] = {};
    ADJ[CURRENT_LOCATION_NODE] = [];
    sel.from.add(new Option("My location", CURRENT_LOCATION_NODE));
    sel.to.add(new Option("My location", CURRENT_LOCATION_NODE));
  }
  if (currentLocationEdge) {
    ADJ[CURRENT_LOCATION_NODE] = ADJ[CURRENT_LOCATION_NODE].filter(({ e }) => e !== currentLocationEdge);
    ADJ[currentLocationEdge.b] = ADJ[currentLocationEdge.b].filter(({ e }) => e !== currentLocationEdge);
    const edgeIndex = EDGES.indexOf(currentLocationEdge);
    if (edgeIndex !== -1) EDGES.splice(edgeIndex, 1);
  }

  NODE[CURRENT_LOCATION_NODE] = {
    ll: [latitude, longitude],
    xy: project(longitude, latitude)
  };
  currentLocationEdge = {
    a: CURRENT_LOCATION_NODE,
    b: nearestTown.name,
    name: "Local access road",
    cls: "road",
    km: hav([latitude, longitude], [nearestTown.lat, nearestTown.lon]) * 1.15,
    speed: SPEED.road,
    t: 0
  };
  EDGES.push(currentLocationEdge);
  ADJ[CURRENT_LOCATION_NODE].push({ to: nearestTown.name, e: currentLocationEdge });
  ADJ[nearestTown.name].push({ to: CURRENT_LOCATION_NODE, e: currentLocationEdge });

  const locationLayer = $("#user-location");
  locationLayer.innerHTML = "";
  const marker = make("g", {
    transform: `translate(${NODE[CURRENT_LOCATION_NODE].xy[0]},${NODE[CURRENT_LOCATION_NODE].xy[1]})`
  }, locationLayer);
  make("circle", { class: "my-location-halo", r: 11 }, marker);
  make("circle", { class: "my-location-dot", r: 5 }, marker);

  sel.from.value = CURRENT_LOCATION_NODE;
  drawRoads();
  plan();
  view.k = Math.max(view.k, 2.4);
  view.x = 265 - NODE[CURRENT_LOCATION_NODE].xy[0] * view.k;
  view.y = 300 - NODE[CURRENT_LOCATION_NODE].xy[1] * view.k;
  applyView();
  const accuracyText = Number.isFinite(accuracy) ? ` GPS accuracy: ±${Math.round(accuracy)} m.` : "";
  locationStatus.textContent = live
    ? `Live GPS location active. Route updated near ${nearestTown.name}.${accuracyText}`
    : `Route starts at your location and joins the road network near ${nearestTown.name}.${accuracyText}`;
  return true;
}

function locateStart() {
  if (tripActive) {
    locationStatus.textContent = "Stop the trip before changing your start location.";
    return;
  }
  if (!navigator.geolocation) {
    locationStatus.textContent = "This browser does not support GPS location.";
    return;
  }
  if (window.isSecureContext === false) {
    locationStatus.textContent = "Location access needs a secure page (HTTPS or localhost).";
    return;
  }

  useLocationButton.disabled = true;
  locationStatus.textContent = "Finding your location…";
  try {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        useLocationButton.disabled = false;
        setCurrentLocation(position);
      },
      (error) => {
        useLocationButton.disabled = false;
        if (error.code === 1) {
          locationStatus.textContent = "Location permission was denied. Allow location access and try again.";
        } else if (error.code === 3) {
          locationStatus.textContent = "Location request timed out. Check your GPS and try again.";
        } else {
          locationStatus.textContent = `Could not get your location: ${error.message || "try again."}`;
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  } catch (error) {
    useLocationButton.disabled = false;
    locationStatus.textContent = `Could not start location access: ${error.message || "try again."}`;
  }
}

const startTripButton = $("#start-trip");
const stopTripButton = $("#stop-trip");
const swapButton = $("#swap");
const tripStatus = $("#trip-status");
const ARRIVAL_RADIUS_METERS = 300;
let tripWatchId = null;
let tripTarget = null;
let arrivalAudioContext = null;
let arrivalSoundAvailable = true;

function prepareArrivalSound() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    arrivalSoundAvailable = false;
    return;
  }
  try {
    if (!arrivalAudioContext) arrivalAudioContext = new AudioContextConstructor();
    if (arrivalAudioContext.state === "suspended") {
      arrivalAudioContext.resume().catch(() => {
        arrivalSoundAvailable = false;
        tripStatus.textContent = "Sound is blocked by the browser; on-screen alerts and vibration when supported will still work.";
      });
    }
  } catch (error) {
    arrivalSoundAvailable = false;
    tripStatus.textContent = "Sound is unavailable; on-screen alerts and vibration when supported will still work.";
  }
}

function playArrivalSound() {
  if (!arrivalSoundAvailable || !arrivalAudioContext || arrivalAudioContext.state === "closed") return false;

  const playTones = () => {
    [880, 1047, 1319].forEach((frequency, index) => {
      const startAt = arrivalAudioContext.currentTime + index * 0.18;
      const oscillator = arrivalAudioContext.createOscillator();
      const gain = arrivalAudioContext.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.15);
      oscillator.connect(gain);
      gain.connect(arrivalAudioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.16);
    });
  };

  try {
    if (arrivalAudioContext.state === "suspended") {
      arrivalAudioContext.resume().then(playTones).catch(() => {
        arrivalSoundAvailable = false;
        tripStatus.textContent += " Sound playback was blocked.";
      });
    } else {
      playTones();
    }
    return true;
  } catch (error) {
    arrivalSoundAvailable = false;
    tripStatus.textContent += " Sound playback failed.";
    return false;
  }
}

async function requestArrivalNotifications() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    return await Notification.requestPermission() === "granted";
  } catch (error) {
    tripStatus.textContent = "Browser notification permission could not be requested; on-screen alerts, sound, and vibration will be used when supported.";
    return false;
  }
}

function stopTripAlerts(message) {
  if (tripWatchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(tripWatchId);
  }
  tripWatchId = null;
  tripActive = false;
  tripTarget = null;
  sel.from.disabled = false;
  sel.to.disabled = false;
  swapButton.disabled = false;
  useLocationButton.disabled = false;
  startTripButton.disabled = false;
  stopTripButton.disabled = true;
  if (message) tripStatus.textContent = message;
}

function arriveAtDestination() {
  const destination = tripTarget;
  stopTripAlerts();
  $("#eta").innerHTML = `<div class="big">You have arrived</div><div class="mu">${destination}</div>`;

  let notificationSent = false;
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      const notification = new Notification(`Arrived at ${destination}`, {
        body: `You are within ${ARRIVAL_RADIUS_METERS} meters of your destination.`,
        icon: "bulacan-logo.jpg"
      });
      notification.onclick = () => window.focus();
      notificationSent = true;
    } catch (error) {
      tripStatus.textContent = "Arrival detected, but the browser notification could not be shown.";
    }
  }

  const soundPlayed = playArrivalSound();
  let vibrationStarted = false;
  if (typeof navigator.vibrate === "function") {
    try {
      vibrationStarted = navigator.vibrate([180, 100, 180, 100, 420]);
    } catch (error) {
      vibrationStarted = false;
    }
  }
  const alertDetails = [
    notificationSent ? "notification sent" : "browser notifications unavailable",
    soundPlayed ? "sound played" : "sound unavailable",
    vibrationStarted ? "vibration started" : "vibration unavailable"
  ].join("; ");
  tripStatus.textContent = `You have arrived at ${destination}. ${alertDetails}.`;
}

function handleTripPosition(position) {
  if (!tripActive || !tripTarget) return;
  const accuracy = position.coords.accuracy;
  if (!Number.isFinite(accuracy) || accuracy > ARRIVAL_RADIUS_METERS) {
    tripStatus.textContent = "Waiting for a more accurate GPS fix before checking arrival.";
    return;
  }
  if (!setCurrentLocation(position, { live: true })) {
    tripStatus.textContent = locationStatus.textContent;
    return;
  }
  const destination = NODE[tripTarget].ll;
  const currentLocation = [position.coords.latitude, position.coords.longitude];
  const distance = hav(currentLocation, destination) * 1000;
  if (distance <= ARRIVAL_RADIUS_METERS) {
    arriveAtDestination();
    return;
  }

  const distanceText = distance >= 1000
    ? `${(distance / 1000).toFixed(1)} km`
    : `${Math.round(distance)} m`;
  tripStatus.textContent = `${distanceText} from ${tripTarget}. Live GPS navigation is active.`;
}

function handleTripLocationError(error) {
  if (error.code === 1) {
    stopTripAlerts("Location permission was denied. Allow location access to follow your trip.");
  } else if (error.code === 3) {
    tripStatus.textContent = "GPS timed out; still waiting for a location update.";
  } else {
    tripStatus.textContent = `Location unavailable: ${error.message || "check your device GPS and try again."}`;
  }
}

function startTrip() {
  if (tripActive) return;
  if (!navigator.geolocation) {
    tripStatus.textContent = "This browser does not support GPS location tracking.";
    return;
  }
  if (window.isSecureContext === false) {
    tripStatus.textContent = "Location tracking needs a secure page (HTTPS or localhost).";
    return;
  }
  if (!NODE[sel.to.value]) {
    tripStatus.textContent = "Choose a destination before starting the trip.";
    return;
  }
  if (sel.to.value === CURRENT_LOCATION_NODE) {
    tripStatus.textContent = "Choose a town as your destination before starting a trip.";
    return;
  }

  tripTarget = sel.to.value;
  tripActive = true;
  sel.from.disabled = true;
  sel.to.disabled = true;
  swapButton.disabled = true;
  useLocationButton.disabled = true;
  startTripButton.disabled = true;
  stopTripButton.disabled = false;
  tripStatus.textContent = `Starting live GPS navigation to ${tripTarget}…`;
  prepareArrivalSound();
  requestArrivalNotifications();

  try {
    tripWatchId = navigator.geolocation.watchPosition(
      handleTripPosition,
      handleTripLocationError,
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  } catch (error) {
    stopTripAlerts(`Could not start GPS tracking: ${error.message || "try again."}`);
  }
}

useLocationButton.addEventListener("click", locateStart);
startTripButton.addEventListener("click", startTrip);
stopTripButton.addEventListener("click", () => stopTripAlerts("Trip alerts stopped."));
window.addEventListener("pagehide", () => {
  if (tripWatchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(tripWatchId);
  }
});

sel.from.onchange = sel.to.onchange = plan;
$("#swap").onclick = () => {
  const from = sel.from.value;
  sel.from.value = sel.to.value;
  sel.to.value = from;
  plan();
};

/* ================= Traffic, theme, GeoJSON ================= */
$("#traffic").onclick = () => {
  trafficOn = !trafficOn; if (trafficOn) rollTraffic();
  $("#traffic").classList.toggle("on", trafficOn);
  drawRoads(); plan();
};
$("#theme").onclick = () => {
  const el = document.documentElement;
  el.dataset.theme = el.dataset.theme === "dark" ? "light" : "dark";
};
document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

// Load real road data (e.g. an OpenStreetMap export) — drawn as extra, non-routable roads
$("#geo").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const gj = JSON.parse(await f.text()), G = $("#extra"); G.innerHTML = "";
    (gj.features || []).forEach((ft) => {
      const g = ft.geometry; if (!g) return;
      const lines = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
      lines.forEach((ln) => make("path", { class: "xtra", d: "M" + ln.map(([lo, la]) => project(lo, la).join(",")).join("L") }, G));
    });
  } catch (err) { alert("Could not read that GeoJSON file."); }
};

/* ================= Reports (police, crash, hazard, jam) ================= */
let pending = null, pins = [];
try { pins = JSON.parse(localStorage.getItem("bulacanReports") || "[]"); } catch (e) {}
const save = () => { try { localStorage.setItem("bulacanReports", JSON.stringify(pins)); } catch (e) {} };
document.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => {
  pending = pending === b.dataset.r ? null : b.dataset.r;
  document.querySelectorAll("[data-r]").forEach((x) => x.classList.toggle("on", x.dataset.r === pending));
  svg.style.cursor = pending ? "crosshair" : "grab";
});
$("#clearpins").onclick = () => { pins = []; save(); drawPins(); };
svg.addEventListener("click", (e) => {
  if (!pending || dragged) return;
  const [lon, lat] = unproject(...toWorld(toSvg(e)));
  pins.push({ type: pending, lon, lat }); save(); drawPins();
  pending = null; svg.style.cursor = "grab";
  document.querySelectorAll("[data-r]").forEach((x) => x.classList.remove("on"));
});
function drawPins() {
  const g = $("#pins"); g.innerHTML = "";
  pins.forEach((p) => {
    const [x, y] = project(p.lon, p.lat), pg = make("g", { transform: `translate(${x},${y})` }, g);
    make("circle", { class: "rep", r: 8 }, pg);
    make("text", { class: "repicon" }, pg).textContent = REPORTS[p.type];
  });
}
drawPins();
plan();