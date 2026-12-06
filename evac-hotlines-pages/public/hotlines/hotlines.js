// ---------------------------------------------------------------
// HOTLINE DATA - edit this part to add or change hotlines.
// logo: path to an image in public/images/ (leave "" for a blank circle)
// ---------------------------------------------------------------
const HOTLINES = {
  police: [
    { name: "National Emergency Hotline", number: "911", logo: "../images/emergency-911.png"},
    { name: "Bacacay Municipal Police Station", number: "0998-598-5935",
      logo: "../images/pnp.png" },
    { name: "PNP Albay Hotline", number: "0909 441 0630",
      logo: "../images/pnp.png" },
    { name: "PNP Bacacay Hotline", number: "0908 571 5110",
      logo: "../images/pnp.png" }
  ],
  medical: [
    { name: "Provincial Health Office", number: "(052) 437 8150",
      logo: "../images/pho-albay.png" },
    { name: "Philippine Red Cross", number: "0907-933-8303", logo: "../images/red-cross.png"},
    { name: "Albay Emergency Medical Services", number: "0947-570-0332", logo: "../images/albay-ems.png"},
    { name: "Philippine Red Cross Albay Hotline", number: "(052) 742 2199", logo: "../images/red-cross.png"}
  ],
  fire: [
    { name: "BFP Albay Hotline", number: "(052) 481 5013",
      logo: "../images/bfp.png" },
    { name: "BFP Bacacay Hotline", number: "0917-524-0697",
      logo: "../images/bfp.png" }
  ],
  // TODO: replace with the real rescue (MDRRMO) numbers
  rescue: [
    { name: "National Emergency Hotline", number: "911",
      logo: "../images/pnp.png" },
    { name: "Bacacay Municipal Police Station", number: "0998-598-5935",
      logo: "../images/pnp.png" }
  ],
  // TODO: replace with the real Barangay 1 numbers
  barangay: [
    { name: "National Emergency Hotline", number: "911",
      logo: "../images/pnp.png" },
    { name: "Bacacay Municipal Police Station", number: "0998-598-5935",
      logo: "../images/pnp.png" }
  ]
};

const TITLES = {
  police: "Police Hotlines",
  medical: "Medical Hotlines",
  fire: "Fire Hotlines",
  rescue: "Rescue Hotlines",
  barangay: "Barangay Hotlines"
};

const PHONE_ICON = '<svg><use href="#i-phone"/></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>';

const cardsEl = document.getElementById("cards");
const titleEl = document.getElementById("section-title");
const searchEl = document.getElementById("search");
const tabs = document.querySelectorAll(".tab");
let activeCat = "police";

async function copyNumber(number, button) {
  const label = button.querySelector("span");
  try {
    await navigator.clipboard.writeText(number);
  } catch (err) {
    // Fallback for browsers that block the clipboard API
    const box = document.createElement("textarea");
    box.value = number;
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.append(box);
    box.select();
    document.execCommand("copy");
    box.remove();
  }
  label.textContent = "Copied!";
  setTimeout(() => { label.textContent = "Copy"; }, 1500);
}

function render(list, emptyMessage) {
  cardsEl.replaceChildren();

  if (list.length === 0) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = emptyMessage;
    cardsEl.append(p);
    return;
  }

  for (const item of list) {
    const card = document.createElement("article");
    card.className = "hotline";

    // Logo (blank circle if there is no image or it fails to load)
    if (item.logo) {
      const img = document.createElement("img");
      img.className = "logo";
      img.src = item.logo;
      img.alt = "";
      img.onerror = () => img.replaceWith(Object.assign(document.createElement("div"), { className: "logo-empty" }));
      card.append(img);
    } else {
      card.append(Object.assign(document.createElement("div"), { className: "logo-empty" }));
    }

    // Name + number
    const info = document.createElement("div");
    info.className = "info";
    const h3 = document.createElement("h3");
    h3.textContent = item.name;
    const num = document.createElement("div");
    num.className = "number";
    num.textContent = item.number;
    info.append(h3, num);

    // Buttons
    const actions = document.createElement("div");
    actions.className = "actions";

    const callable = item.number.replace(/\D/g, "").length >= 3;

    const call = document.createElement(callable ? "a" : "span");
    call.className = "call" + (callable ? "" : " disabled");
    if (callable) {
      call.href = "tel:" + item.number.replace(/[^\d+]/g, "");
      call.setAttribute("aria-label", "Call " + item.name);
    }
    call.append("Call");
    call.insertAdjacentHTML("beforeend", PHONE_ICON);

    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy";
    copy.disabled = !callable;
    copy.setAttribute("aria-label", "Copy number of " + item.name);
    const label = document.createElement("span");
    label.textContent = "Copy";
    copy.append(label);
    copy.insertAdjacentHTML("beforeend", COPY_ICON);
    copy.addEventListener("click", () => copyNumber(item.number, copy));

    actions.append(call, copy);
    card.append(info, actions);
    
    cardsEl.append(card);
  }
}

function showCategory(cat) {
  activeCat = cat;
  tabs.forEach(t => {
    const on = t.dataset.cat === cat;
    t.classList.toggle("active", on);
    if (on) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
  });
  titleEl.textContent = TITLES[cat];
  render(HOTLINES[cat], "No hotlines added yet for this category.");
}

function runSearch() {
  const q = searchEl.value.trim().toLowerCase();
  if (!q) { showCategory(activeCat); return; }

  const all = Object.values(HOTLINES).flat();
  const hits = all.filter(h =>
    h.name.toLowerCase().includes(q) || h.number.replace(/\s/g, "").includes(q.replace(/\s/g, "")));
  titleEl.textContent = "Search results";
  render(hits, "No hotlines match \"" + searchEl.value.trim() + "\".");
}

// Clicking a tab changes the URL hash (#police, #medical, ...).
// The page reacts to the hash, so back/forward buttons and direct links work too.
function fromHash() {
  const cat = location.hash.slice(1);
  searchEl.value = "";
  showCategory(HOTLINES[cat] ? cat : "police");
}

window.addEventListener("hashchange", fromHash);
searchEl.addEventListener("input", runSearch);
fromHash();