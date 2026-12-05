import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getDatabase, ref, get, child, onChildAdded, set, push } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBk9yJ7FpHAWZxU8lGU46nb6sXOnMWsyZc",
  authDomain: "agriai-2b9ab.firebaseapp.com",
  databaseURL: "https://agriai-2b9ab-default-rtdb.firebaseio.com",
  projectId: "agriai-2b9ab",
  storageBucket: "agriai-2b9ab.appspot.com",
  messagingSenderId: "480210820132",
  appId: "1:480210820132:web:9ebc605d0ee88222684cb1"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const dbRef = ref(db);

let map; // Global map reference
const farmId = "-OOofdz7YN-CejSKKtM3"; // Replace as needed
const flightId = "flight1"; // Replace as needed
let marker, selectedLocation = null;

document.addEventListener("DOMContentLoaded", () => {
  const mapContainer = document.getElementById("map");
  const latInput = document.getElementById("latitude-input");
  const lngInput = document.getElementById("longitude-input");

  if (!map && mapContainer) {
    map = L.map("map"); // no setView here

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);


    // Load farm pins
    get(child(dbRef, "farms")).then(snapshot => {
      if (snapshot.exists()) {
        const farms = snapshot.val(); // 👈 define it first
        console.log("Fetched farms:", farms); // ✅ now it's defined
    
        const bounds = L.latLngBounds([]);
    
        Object.keys(farms).forEach(id => {
          const farm = farms[id];
          const loc = farm.location;
    
          if (loc?.latitude && loc?.longitude) {
            console.log(`Farm: ${farm.farmName}, Lat: ${loc.latitude}, Lng: ${loc.longitude}`);
            L.marker([loc.latitude, loc.longitude])
              .addTo(map)
              .bindPopup(`<b>${farm.farmName || "Unnamed Farm"}</b>`);
            bounds.extend([loc.latitude, loc.longitude]);
          }
        });
    
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [10, 10], maxZoom: 18 });
        }
      } else {
        console.log("No farms found.");
      }
    }).catch(err => console.error("Error loading farms:", err));    

    // Add click-to-pin interaction
    if (latInput && lngInput) {
      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        latInput.value = lat.toFixed(5);
        lngInput.value = lng.toFixed(5);
        selectedLocation = { latitude: lat, longitude: lng };

        if (marker) {
          marker.setLatLng([lat, lng]);
        } else {
          marker = L.marker([lat, lng]).addTo(map);
        }

        const infoText = document.getElementById("location-info");
        if (infoText) {
          infoText.textContent = `Location selected: Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`;
        }
      });

      latInput.addEventListener("change", () => updateMarkerFromInputs());
      lngInput.addEventListener("change", () => updateMarkerFromInputs());
    }
  }

  // Start listening for notifications
  const notificationsRef = ref(db, `farms/${farmId}/flights/${flightId}/notifications`);
  onChildAdded(notificationsRef, (snapshot) => {
    const notification = snapshot.val();
    updateNotificationUI(notification.message, notification.alertType);
  });
});

function updateMarkerFromInputs() {
  const lat = parseFloat(document.getElementById("latitude-input").value);
  const lng = parseFloat(document.getElementById("longitude-input").value);
  if (!isNaN(lat) && !isNaN(lng)) {
    if (marker) {
      marker.setLatLng([lat, lng]);
    } else {
      marker = L.marker([lat, lng]).addTo(map);
    }
    selectedLocation = { latitude: lat, longitude: lng };
  }
}

// --- Notification UI logic ---
function updateNotificationUI(message, alertType) {
  const timeline = document.querySelector(".timeline");
  const newEvent = document.createElement("div");
  newEvent.classList.add("event");

  const time = new Date().toLocaleTimeString();
  const date = new Date().toLocaleDateString();

  newEvent.innerHTML = `
    <div class="time">${time}<br><span class="date">${date}</span></div>
    <div class="marker"></div>
    <div class="content ${alertType}">
        <img src="/Web/Assets/Elements/alert-${alertType}.png">
        <span class="alert">${message}</span>
        <button class="view-button">View image</button>
    </div>
  `;

  timeline.prepend(newEvent);
}

// --- Optional: Store classification result to Firebase ---
function storeClassificationResult(classificationResult) {
  const resultRef = ref(db, `farms/${farmId}/flights/${flightId}/classifiedImages/image1/classification`);
  set(resultRef, classificationResult).then(() => {
    let message, alertType;
    if (classificationResult === "Crop Disease Detected") {
      message = "A crop disease was detected. Immediate attention needed!";
      alertType = "red";
    } else {
      message = "Scan clear. No issues detected!";
      alertType = "green";
    }

    const notificationRef = push(ref(db, `farms/${farmId}/flights/${flightId}/notifications`));
    set(notificationRef, {
      message: message,
      time: new Date().toISOString(),
      alertType: alertType
    });

    updateNotificationUI(message, alertType);
  }).catch(err => {
    console.error("Error storing classification:", err);
  });
}
