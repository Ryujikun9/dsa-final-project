// Evacuation centers in Barangay 1 (Poblacion), Bacacay, Albay
// NOTE: occupied, capacity and amenities are PLACEHOLDERS. Replace them with
// real figures from the Barangay Council / MDRRMO.
const CENTERS = [
  {
    id: "barangay-hall",
    name: "Barangay 1 Barangay Hall",
    address: "Barangay 1 (Poblacion), Bacacay, Albay",
    barangay: "Barangay 1 / Purok 1 and 2",
    lat: 13.29670,
    lng: 123.79408,
    occupied: 0,
    capacity: 0,
    via: "Barangay Road",
    amenities: ["water", "restroom"]
  },
  {
    id: "basketball-court",
    name: "Barangay 1 Basketball Court",
    address: "Near the Barangay Hall, Barangay 1, Bacacay, Albay",
    barangay: "Barangay 1 / Purok 2",
    lat: 13.29665,
    lng: 123.79499,
    occupied: 0,
    capacity: 0,
    via: "Barangay Road",
    amenities: ["water", "restroom"]
  },
  {
    id: "east-central-school",
    name: "Bacacay East Central School",
    address: "Bacacay East Central School, Bacacay, Albay",
    barangay: "Bacacay East Central School area",
    lat: 13.28987,
    lng: 123.79230,
    occupied: 0,
    capacity: 0,
    via: "Municipal Road",
    amenities: ["water", "medical", "restroom", "bed"]
  }
];

// Road network nodes for Dijkstra shortest-path routing between user & centers
// NOTE: junction nodes (junction_1..3) are rough estimates read from the map.
const ROAD_NODES = {
  user_default: { lat: 13.29648, lng: 123.79367 },
  hall_center: { lat: 13.29670, lng: 123.79408 },
  court_center: { lat: 13.29665, lng: 123.79499 },
  junction_1: { lat: 13.29581, lng: 123.79401 },
  junction_2: { lat: 13.29414, lng: 123.79276 },
  junction_3: { lat: 13.29113, lng: 123.79203 },
  school_center: { lat: 13.28987, lng: 123.79230 }
};

const ROAD_EDGES = [
  ["user_default", "hall_center"],
  ["hall_center", "court_center"],
  ["user_default", "junction_1"],
  ["hall_center", "junction_1"],
  ["junction_1", "junction_2"],
  ["junction_2", "junction_3"],
  ["junction_3", "school_center"]
];

const AMENITY_META = {
  water: { icon: "i-water", label: "Clean drinking water" },
  medical: { icon: "i-medical", label: "First-aid station" },
  restroom: { icon: "i-restroom", label: "Restrooms" },
  bed: { icon: "i-bed", label: "Sleeping area" }
};

let userLocation = { lat: 13.29648, lng: 123.79367 };
let selectedId = "barangay-hall";
let activeRouteId = null;

let map = null;
let userMarker = null;
let routeLine = null;
const centerMarkers = new Map();

const searchEl = document.getElementById("barangay-search");
const filterEl = document.getElementById("filter-select");
const listEl = document.getElementById("centers-list");
const locateBtn = document.getElementById("locate-btn");
const startRouteBtn = document.getElementById("start-route-btn");
const routeBannerEl = document.getElementById("route-banner");
const routeSummaryEl = document.getElementById("route-summary");
const clearRouteBtn = document.getElementById("clear-route-btn");

const detailNameEl = document.getElementById("detail-name");
const detailMetaEl = document.getElementById("detail-meta");
const detailStatusEl = document.getElementById("detail-status");
const detailCapTextEl = document.getElementById("detail-capacity-text");
const detailProgressEl = document.getElementById("detail-progress");

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(km) {
  return km < 1 ? `${km.toFixed(1)} km` : `${km.toFixed(1)} km`;
}

function walkMinutes(km) {
  return Math.max(1, Math.round((km / 4.8) * 60));
}

function getStatus(center) {
  const ratio = center.occupied / center.capacity;
  if (ratio >= 1) return { key: "full", label: "Full" };
  if (ratio >= 0.85) return { key: "near", label: "Near Full" };
  return { key: "open", label: "Open" };
}

function nearestRoadNode(point) {
  let bestKey = null;
  let bestDist = Infinity;
  for (const [key, node] of Object.entries(ROAD_NODES)) {
    const d = haversineKm(point, node);
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

// Dijkstra's shortest path on the local street graph
function computeShortestRoute(fromPoint, toCenter) {
  const startKey = nearestRoadNode(fromPoint);
  const endKey = nearestRoadNode(toCenter);

  const adj = {};
  for (const key of Object.keys(ROAD_NODES)) adj[key] = [];
  for (const [u, v] of ROAD_EDGES) {
    const w = haversineKm(ROAD_NODES[u], ROAD_NODES[v]);
    adj[u].push({ to: v, w });
    adj[v].push({ to: u, w });
  }

  const dist = {};
  const prev = {};
  const unvisited = new Set(Object.keys(ROAD_NODES));
  for (const key of unvisited) dist[key] = Infinity;
  dist[startKey] = 0;

  while (unvisited.size > 0) {
    let curr = null;
    for (const key of unvisited) {
      if (curr === null || dist[key] < dist[curr]) curr = key;
    }
    if (curr === null || dist[curr] === Infinity || curr === endKey) break;
    unvisited.delete(curr);

    for (const edge of adj[curr]) {
      if (!unvisited.has(edge.to)) continue;
      const alt = dist[curr] + edge.w;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = curr;
      }
    }
  }

  const pathNodes = [];
  let step = endKey;
  while (step) {
    pathNodes.unshift(ROAD_NODES[step]);
    step = prev[step];
  }

  return [
    [fromPoint.lat, fromPoint.lng],
    ...pathNodes.map(n => [n.lat, n.lng]),
    [toCenter.lat, toCenter.lng]
  ];
}

function getVisibleCenters() {
  const query = searchEl.value.trim().toLowerCase();
  const filter = filterEl.value;

  let list = CENTERS.map(c => ({
    ...c,
    distanceKm: haversineKm(userLocation, c),
    status: getStatus(c)
  }));

  if (query) {
    list = list.filter(
      c =>
        c.name.toLowerCase().includes(query) ||
        c.address.toLowerCase().includes(query) ||
        c.barangay.toLowerCase().includes(query)
    );
  }

  if (filter === "open") {
    list = list.filter(c => c.status.key === "open");
  }

  if (filter === "available") {
    list.sort((a, b) => (b.capacity - b.occupied) - (a.capacity - a.occupied));
  } else {
    list.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  return list;
}

function renderList(list) {
  listEl.replaceChildren();

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-centers";
    empty.textContent = "No evacuation centers match your search.";
    listEl.append(empty);
    return;
  }

  for (const c of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "center-item" + (c.id === selectedId ? " selected" : "");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(c.id === selectedId));

    const iconWrap = document.createElement("span");
    iconWrap.className = `center-item-icon ${c.status.key}`;
    iconWrap.innerHTML = '<svg><use href="#i-center"/></svg>';

    const title = document.createElement("h3");
    title.textContent = c.name;

    const meta = document.createElement("p");
    meta.textContent = `${c.address} · ${formatDistance(c.distanceKm)}`;

    const amenities = document.createElement("div");
    amenities.className = "amenities";
    for (const key of c.amenities) {
      const a = AMENITY_META[key];
      const span = document.createElement("span");
      span.title = a.label;
      span.setAttribute("aria-label", a.label);
      span.innerHTML = `<svg><use href="#${a.icon}"/></svg>`;
      amenities.append(span);
    }

    btn.append(iconWrap, title, meta, amenities);
    btn.addEventListener("click", () => selectCenter(c.id, true));
    listEl.append(btn);
  }
}

function renderDetailCard() {
  const center = CENTERS.find(c => c.id === selectedId) || CENTERS[0];
  const distKm = haversineKm(userLocation, center);
  const mins = walkMinutes(distKm);
  const status = getStatus(center);
  const pct = Math.min(100, Math.round((center.occupied / center.capacity) * 100));

  detailNameEl.textContent = center.name;
  detailMetaEl.textContent = `${formatDistance(distKm)} away • ${mins} mins walk via ${center.via}`;
  detailStatusEl.textContent = status.label;
  detailStatusEl.className = `status-badge ${status.key}`;

  detailCapTextEl.textContent = `Capacity: ${center.occupied} / ${center.capacity}`;
  detailProgressEl.style.width = `${pct}%`;
  detailProgressEl.className = `progress-fill ${status.key === "open" ? "" : status.key}`.trim();

  const isRoutingThis = activeRouteId === center.id;
  startRouteBtn.textContent = isRoutingThis ? "Stop Route" : "Start Route";
  startRouteBtn.classList.toggle("active", isRoutingThis);
}

function updateMarkers(visibleList) {
  if (!map || typeof L === "undefined") return;

  const visibleIds = new Set(visibleList.map(c => c.id));
  for (const c of CENTERS) {
    const marker = centerMarkers.get(c.id);
    if (!marker) continue;

    const status = getStatus(c);
    const isSelected = c.id === selectedId;
    marker.setIcon(
      L.divIcon({
        className: "custom-pin",
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        html: `<div class="pin-badge ${status.key} ${isSelected ? "selected" : ""}"><span>E</span></div>`
      })
    );

    if (visibleIds.has(c.id)) {
      if (!map.hasLayer(marker)) marker.addTo(map);
    } else {
      if (map.hasLayer(marker)) map.removeLayer(marker);
    }
  }
}

function drawRoute() {
  if (routeLine && map) {
    map.removeLayer(routeLine);
    routeLine = null;
  }

  if (!activeRouteId) {
    routeBannerEl.hidden = true;
    return;
  }

  const center = CENTERS.find(c => c.id === activeRouteId);
  if (!center) return;

  const distKm = haversineKm(userLocation, center);
  const mins = walkMinutes(distKm);
  routeSummaryEl.textContent = `Route to ${center.name} (${formatDistance(distKm)}, ~${mins} min walk)`;
  routeBannerEl.hidden = false;

  if (map && typeof L !== "undefined") {
    const coords = computeShortestRoute(userLocation, center);
    routeLine = L.polyline(coords, {
      color: "#1f60aa",
      weight: 5,
      opacity: 0.9,
      dashArray: "8, 6"
    }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [45, 45] });
  }
}

function selectCenter(id, panMap = false) {
  selectedId = id;
  if (activeRouteId && activeRouteId !== id) {
    activeRouteId = null;
    drawRoute();
  }
  const visible = getVisibleCenters();
  renderList(visible);
  renderDetailCard();
  updateMarkers(visible);

  if (panMap && map) {
    const c = CENTERS.find(item => item.id === id);
    if (c) map.panTo([c.lat, c.lng], { animate: true });
  }
}

function setUserLocation(lat, lng) {
  userLocation = { lat, lng };
  if (userMarker) userMarker.setLatLng([lat, lng]);
  refresh();
  if (activeRouteId) drawRoute();
}

function refresh() {
  const visible = getVisibleCenters();
  if (visible.length > 0 && !visible.some(c => c.id === selectedId)) {
    selectedId = visible[0].id;
    if (activeRouteId && activeRouteId !== selectedId) {
      activeRouteId = null;
      drawRoute();
    }
  }
  renderList(visible);
  renderDetailCard();
  updateMarkers(visible);
}

function initMap() {
  if (typeof L === "undefined") return;

  map = L.map("map", { zoomControl: true }).setView([13.2933, 123.7936], 15);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
  }).addTo(map);

  userMarker = L.marker([userLocation.lat, userLocation.lng], {
    icon: L.divIcon({
      className: "",
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      html: '<div class="user-dot-marker"></div>'
    })
  })
    .addTo(map)
    .bindPopup("<strong>Your Current Location</strong><br>Click anywhere on the map to move.");

  for (const c of CENTERS) {
    const status = getStatus(c);
    const marker = L.marker([c.lat, c.lng], {
      icon: L.divIcon({
        className: "custom-pin",
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        html: `<div class="pin-badge ${status.key}"><span>E</span></div>`
      })
    })
      .addTo(map)
      .bindTooltip(c.name, { direction: "top", offset: [0, -24] });

    marker.on("click", () => selectCenter(c.id, true));
    centerMarkers.set(c.id, marker);
  }

  // Allow clicking on the map to test different starting barangay locations
  map.on("click", e => {
    setUserLocation(e.latlng.lat, e.latlng.lng);
  });
}

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    if (map) map.setView([userLocation.lat, userLocation.lng], 15);
    return;
  }

  locateBtn.disabled = true;
  navigator.geolocation.getCurrentPosition(
    pos => {
      locateBtn.disabled = false;
      setUserLocation(pos.coords.latitude, pos.coords.longitude);
      if (map) map.setView([pos.coords.latitude, pos.coords.longitude], 15);
    },
    () => {
      locateBtn.disabled = false;
      if (map) map.setView([userLocation.lat, userLocation.lng], 15);
    },
    { timeout: 6000 }
  );
});

startRouteBtn.addEventListener("click", () => {
  activeRouteId = activeRouteId === selectedId ? null : selectedId;
  drawRoute();
  renderDetailCard();
});

clearRouteBtn.addEventListener("click", () => {
  activeRouteId = null;
  drawRoute();
  renderDetailCard();
});

searchEl.addEventListener("input", refresh);
filterEl.addEventListener("change", refresh);

initMap();
refresh();
