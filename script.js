
let currentLocation = null;
let incidents = [];

const guides = {
  medical: "Call 112 for immediate assistance. Check responsiveness and normal breathing. Follow the emergency operator's instructions. Do not move someone with a suspected serious injury unless they are in immediate danger.",

  fire: "Evacuate immediately using a safe exit. Stay low if there is smoke. Never use elevators. Do not re-enter the building. Call 112 from a safe location.",

  accident: "Call 112 if anyone is injured. Stay away from moving traffic. Do not move seriously injured people unless they face immediate danger. Follow responders' instructions.",

  flood: "Move to higher ground. Avoid walking or driving through floodwater. Stay away from electrical wires. Follow official evacuation instructions.",

  crime: "Move to a safe public location if possible. Avoid confrontation. Call 112 if you are in immediate danger. Contact someone you trust.",

  other: "Move away from danger. Contact emergency services if urgent help is needed. Explain your location and situation clearly."
};

// SMART EMERGENCY ASSISTANT
function askAI() {
  const question = document.getElementById("question")
    .value.trim().toLowerCase();

  if (!question) {
    alert("Please describe your emergency.");
    return;
  }

  let category = "other";

  if (/heart|bleed|medical|injury|unconscious|breath/.test(question))
    category = "medical";

  else if (/fire|smoke|burn/.test(question))
    category = "fire";

  else if (/accident|crash|vehicle/.test(question))
    category = "accident";

  else if (/flood|earthquake|storm|disaster/.test(question))
    category = "flood";

  else if (/attack|threat|crime|unsafe/.test(question))
    category = "crime";

  document.getElementById("answer").textContent =
    "EMERGENCY SAFETY GUIDANCE\n\n" +
    guides[category] +
    "\n\nThis is basic rule-based guidance, not a live AI response.";
}

// REPORT EMERGENCY
function reportEmergency() {
  const description =
    document.getElementById("description").value.trim();

  if (!description) {
    alert("Please describe the emergency.");
    return;
  }

  const incident = {
    id: Date.now(),
    name: document.getElementById("name").value.trim() || "Anonymous",
    type: document.getElementById("type").value,
    severity: document.getElementById("severity").value,
    description: description,
    location: currentLocation
      ? currentLocation.lat + ", " + currentLocation.lon
      : "Not available",
    time: new Date().toLocaleString()
  };

  incidents.unshift(incident);

  renderHistory();

  document.getElementById("description").value = "";

  alert("Emergency report saved locally. It has NOT been sent to emergency services.");
}

// INCIDENT HISTORY
function renderHistory() {
  const history = document.getElementById("history");

  document.getElementById("total").textContent =
    incidents.length;

  document.getElementById("high").textContent =
    incidents.filter(x => x.severity === "High").length;

  if (!incidents.length) {
    history.textContent = "No incidents reported yet.";
    return;
  }

  history.innerHTML = incidents.map(item => `
    <div class="incident">
      <b>${safeText(item.type)}</b>
      <span class="badge">${safeText(item.severity)}</span>
      <br>${safeText(item.description)}
      <br><small>${safeText(item.time)} | ${safeText(item.name)}</small>
      <br><small>Location: ${safeText(item.location)}</small>
    </div>
  `).join("");
}

// PREVENT HTML INJECTION
function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// CLEAR INCIDENT HISTORY
function clearHistory() {
  if (confirm("Delete all locally recorded incidents?")) {
    incidents = [];
    renderHistory();
  }
}

// GPS LOCATION
function getLocation() {
  const box = document.getElementById("location");

  if (!navigator.geolocation) {
    box.textContent = "GPS not supported.";
    return;
  }

  box.textContent = "Detecting your location...";

  navigator.geolocation.getCurrentPosition(
    position => {
      currentLocation = {
        lat: position.coords.latitude,
        lon: position.coords.longitude
      };

      document.getElementById("gps").textContent = "ACTIVE";

      box.innerHTML =
        "📍 Latitude: " + currentLocation.lat.toFixed(5) +
        "<br>Longitude: " + currentLocation.lon.toFixed(5) +
        '<br><a style="color:#60a5fa" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' +
        currentLocation.lat + ',' + currentLocation.lon +
        '">OPEN IN GOOGLE MAPS</a>';
    },

    () => {
      box.textContent =
        "Location permission denied or unavailable.";

      document.getElementById("gps").textContent = "OFFLINE";
    },

    {
      enableHighAccuracy: true,
      timeout: 15000
    }
  );
}

// SHARE EMERGENCY DETAILS
async function shareReport() {
  const details =
    "EMERGENCY REPORT\n" +
    "Emergency: " + document.getElementById("type").value +
    "\nDescription: " +
    document.getElementById("description").value +
    "\nLocation: " +
    (currentLocation
      ? currentLocation.lat + ", " + currentLocation.lon
      : "Not available") +
    "\nEmergency number in India: 112";

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Emergency Report",
        text: details
      });
    } catch (error) {
      console.log("Sharing cancelled.");
    }
  } else {
    try {
      await navigator.clipboard.writeText(details);
      alert("Emergency details copied. Share them with a trusted contact.");
    } catch (error) {
      alert("Sharing unavailable.");
    }
  }
}
