// Firebase Imports
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-database.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-auth.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-app.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyBk9yJ7FpHAWZxU8lGU46nb6sXOnMWsyZc",
  authDomain: "agriai-2b9ab.firebaseapp.com",
  databaseURL: "https://agriai-2b9ab-default-rtdb.firebaseio.com",
  projectId: "agriai-2b9ab",
  storageBucket: "agriai-2b9ab.firebasestorage.app",
  messagingSenderId: "480210820132",
  appId: "1:480210820132:web:9ebc605d0ee88222684cb1"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

let currentMarker;

// DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const uid = user.uid;
      loadUserInfo(uid);
      loadFarmInfo(uid);
      setupEditHandlers(uid);
    } else {
      alert("No user is signed in.");
    }
  });
});

function loadUserInfo(uid) {
  const userRef = ref(db, `users/${uid}`);
  get(userRef).then((snapshot) => {
    if (snapshot.exists()) {
      const userData = snapshot.val();
      document.getElementById("user-display-name").textContent = userData.name || "";
      document.getElementById("user-display-email").textContent = userData.email || "";
      document.getElementById("user-name-input").value = userData.name || "";
      document.getElementById("user-email-input").value = userData.email || "";
    }
  });
}

function loadFarmInfo(uid) {
  const farmsRef = ref(db, "farms");
  get(farmsRef).then((snapshot) => {
    let found = false;
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        const farmData = childSnapshot.val();
        if (farmData.ownerId === uid) {
          found = true;
          window.currentFarmId = farmData.farmId;

          document.getElementById("edit-farm").style.display = "block";
          document.getElementById("no-farm-btn").style.display = "none";

          document.getElementById("farm-display-name").textContent = farmData.farmName || "";
          document.getElementById("farm-display-owner").textContent = farmData.owner || "";
          document.getElementById("farm-display-area").textContent = farmData.farmArea || "";

          document.getElementById("display-agricultural-worker").textContent = farmData.employees?.agriculturalWorker || 0;
          document.getElementById("display-Maintenance-Worker").textContent = farmData.employees?.maintenanceWorker || 0;
          document.getElementById("display-Animal-Caretaker").textContent = farmData.employees?.animalCaretaker || 0;
          document.getElementById("display-house-keeper").textContent = farmData.employees?.houseKeeper || 0;

          document.getElementById("display-farm-type").textContent = farmData.farmType || "";
          document.getElementById("Plants").textContent = farmData.plants?.join(", ") || "";
          document.getElementById("display-animals").textContent = farmData.animals?.join(", ") || "";

          const { latitude, longitude } = farmData.location || {};
          if (latitude && longitude) {
            document.getElementById("latitude-input").value = latitude;
            document.getElementById("longitude-input").value = longitude;
            displayFarmLocation(latitude, longitude);
          } else {
            document.getElementById("location-info").textContent = "Farm location not available.";
          }
        }
      });
    }
    if (!found) {
      document.getElementById("edit-farm").style.display = "none";
      document.getElementById("no-farm-btn").style.display = "block";
    }
  });
}

function displayFarmLocation(latitude, longitude) {
  const mapContainer = document.getElementById("map");
  if (!mapContainer) return;

  const map = L.map("map").setView([latitude, longitude], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  currentMarker = L.marker([latitude, longitude]).addTo(map);
  currentMarker.bindPopup(`<b>Farm Location</b><br>Lat: ${latitude}, Lng: ${longitude}`).openPopup();

  map.on("click", function (e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);
    document.getElementById("latitude-input").value = lat;
    document.getElementById("longitude-input").value = lng;

    if (currentMarker) currentMarker.remove();
    currentMarker = L.marker([lat, lng]).addTo(map);
    currentMarker.bindPopup(`<b>New Location</b><br>Lat: ${lat}, Lng: ${lng}`).openPopup();
  });

  document.getElementById("location-info").textContent = `Farm location: Lat ${latitude}, Lng ${longitude}`;
}

function setupEditHandlers(uid) {
  const userEditIcon = document.getElementById("user-edit-icon");
  const saveUserBtn = document.getElementById("save-user-btn");

  if (userEditIcon && saveUserBtn) {
    userEditIcon.addEventListener("click", () => {
      document.getElementById("user-display").style.display = "none";
      document.getElementById("user-edit").style.display = "block";
    });

    saveUserBtn.addEventListener("click", () => {
      const nameInput = document.getElementById("user-name-input");
      const emailInput = document.getElementById("user-email-input");
    
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
    
      // Reset input border styles
      nameInput.style.borderColor = "";
      emailInput.style.borderColor = "";
    
      let isValid = true;
    
      if (name === "") {
        nameInput.style.borderColor = "red";
        isValid = false;
      }
    
      if (email === "") {
        emailInput.style.borderColor = "red";
        isValid = false;
      }
    
      if (!isValid) {
        alert("Name and Email must not be empty.");
        return;
      }
    
      set(ref(db, `users/${uid}`), { name, email }).then(() => {
        alert("User info updated!");
        document.getElementById("user-display").style.display = "block";
        document.getElementById("user-edit").style.display = "none";
        loadUserInfo(uid);
      }).catch((error) => {
        console.error("Error updating user info:", error);
        alert("Failed to update user information.");
      });
    });
    
  }

  const farmEditIcon = document.getElementById("farm-edit-icon");
  const farmDisplay = document.getElementById("farm-display");
  const farmEdit = document.getElementById("farm-edit");
  const saveFarmBtn = document.getElementById("save-farm-btn");

  if (farmEditIcon) {
    farmEditIcon.addEventListener("click", () => {
      document.getElementById("farm-name-input").value = document.getElementById("farm-display-name").textContent.trim();
      document.getElementById("owner-name-input").value = document.getElementById("farm-display-owner").textContent.trim();
      document.getElementById("area-input").value = document.getElementById("farm-display-area").textContent.trim();
      document.getElementById("agricultural-worker-input").value = document.getElementById("display-agricultural-worker").textContent.trim();
      document.getElementById("maintenance-worker-input").value = document.getElementById("display-Maintenance-Worker").textContent.trim();
      document.getElementById("animal-caretaker-input").value = document.getElementById("display-Animal-Caretaker").textContent.trim();
      document.getElementById("house-keeper-input").value = document.getElementById("display-house-keeper").textContent.trim();

      const types = document.getElementById("display-farm-type").textContent.split(",").map(t => t.trim());
      document.getElementById("edit-checkbox-plant").checked = types.includes("Plant-Based");
      document.getElementById("edit-checkbox-animal").checked = types.includes("Animal-Based");

      const addTag = (label) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.innerHTML = `${label} <span class="remove-tag">\u00D7</span>`;
        tag.querySelector(".remove-tag").addEventListener("click", () => tag.remove());
        document.getElementById("new-tag-container").appendChild(tag);
      };

      document.getElementById("new-tag-container").innerHTML = "";
      document.getElementById("Plants").textContent.split(",").forEach(p => p.trim() && addTag(p.trim()));
      document.getElementById("display-animals").textContent.split(",").forEach(a => a.trim() && addTag(a.trim()));

      farmDisplay.style.display = "none";
      farmEdit.style.display = "block";
    });
  }

  if (saveFarmBtn) {
    saveFarmBtn.addEventListener("click", () => {
      const farmId = window.currentFarmId;

      const farmNameInput = document.getElementById("farm-name-input");
      const ownerInput = document.getElementById("owner-name-input");
      const farmAreaInput = document.getElementById("area-input");

      [farmNameInput, ownerInput, farmAreaInput].forEach(input => input.style.borderColor = "");

      let isValid = true;
      if (farmNameInput.value.trim() === "") {
        farmNameInput.style.borderColor = "red";
        isValid = false;
      }
      if (ownerInput.value.trim() === "") {
        ownerInput.style.borderColor = "red";
        isValid = false;
      }
      if (farmAreaInput.value.trim() === "" || isNaN(farmAreaInput.value) || Number(farmAreaInput.value) <= 0) {
        farmAreaInput.style.borderColor = "red";
        isValid = false;
      }
      if (!isValid) {
        alert("Please fill in the required fields: Farm Name, Owner Name, and Farm Area.");
        return;
      }

      const types = [];
      if (document.getElementById("edit-checkbox-plant").checked) types.push("Plant-Based");
      if (document.getElementById("edit-checkbox-animal").checked) types.push("Animal-Based");
      document.getElementById("farm-type-input").value = types.join(", ");

      const animalKeywords = ["Cow", "Sheep", "Goat", "Pig"];
      const plantList = [];
      const animalList = [];

      document.querySelectorAll("#new-tag-container .tag").forEach(tag => {
        const value = tag.firstChild.textContent.trim();
        if (animalKeywords.includes(value)) animalList.push(value);
        else plantList.push(value);
      });

      document.getElementById("plants-input").value = plantList.join(", ");
      document.getElementById("animals-input").value = animalList.join(", ");

      const farmName = farmNameInput.value.trim();
      const owner = ownerInput.value.trim();
      const farmArea = Number(farmAreaInput.value.trim());
      const farmType = document.getElementById("farm-type-input").value;
      const plants = plantList;
      const animals = animalList;
      const agriculturalWorker = parseInt(document.getElementById("agricultural-worker-input").value) || 0;
      const maintenanceWorker = parseInt(document.getElementById("maintenance-worker-input").value) || 0;
      const animalCaretaker = parseInt(document.getElementById("animal-caretaker-input").value) || 0;
      const houseKeeper = parseInt(document.getElementById("house-keeper-input").value) || 0;
      const latitude = parseFloat(document.getElementById("latitude-input").value);
      const longitude = parseFloat(document.getElementById("longitude-input").value);

      const farmRef = ref(db, "farms/" + farmId);
      set(farmRef, {
        farmName,
        owner,
        farmArea,
        farmType,
        plants,
        animals,
        employees: {
          agriculturalWorker,
          maintenanceWorker,
          animalCaretaker,
          houseKeeper
        },
        ownerId: uid,
        farmId,
        location: { latitude, longitude }
      }).then(() => {
        alert("Farm information has been updated.");
        loadFarmInfo(uid);
        farmDisplay.style.display = "block";
        farmEdit.style.display = "none";
      }).catch((error) => {
        console.error("Error updating farm info:", error);
        alert("Error updating farm information.");
      });
    });
  }

  // Tag selection logic
  const dropdown = document.getElementById("new-select-plants-animals");
  if (dropdown) {
    dropdown.addEventListener("change", function () {
      const selectedValue = this.value;
      if (selectedValue && selectedValue !== "Add Plants/Animals") {
        const tags = document.querySelectorAll("#new-tag-container .tag");
        const exists = Array.from(tags).some(tag => tag.firstChild.textContent.trim() === selectedValue);

        if (exists) {
          alert("This item has already been selected.");
          this.value = "Add Plants/Animals";
          return;
        }

        const tag = document.createElement("span");
        tag.className = "tag";
        tag.innerHTML = `${selectedValue} <span class="remove-tag">\u00D7</span>`;
        tag.querySelector(".remove-tag").addEventListener("click", () => tag.remove());
        document.getElementById("new-tag-container").appendChild(tag);
        this.value = "Add Plants/Animals";
      }
    });
  }
}

// Initialize Leaflet map in edit mode
const latInput = parseFloat(document.getElementById("latitude-input").value) || 24.5691379;
const lngInput = parseFloat(document.getElementById("longitude-input").value) || 46.6699218;

const editMap = L.map("edit-map").setView([latInput, lngInput], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(editMap);

let editMarker = L.marker([latInput, lngInput], { draggable: true }).addTo(editMap);
editMarker.bindPopup(`<b>Edit Location</b><br>Lat: ${latInput}, Lng: ${lngInput}`).openPopup();

// Update inputs on marker drag
editMarker.on("dragend", function (e) {
  const { lat, lng } = e.target.getLatLng();
  document.getElementById("latitude-input").value = lat.toFixed(6);
  document.getElementById("longitude-input").value = lng.toFixed(6);
});

// Update marker and inputs on map click
editMap.on("click", function (e) {
  const { lat, lng } = e.latlng;
  document.getElementById("latitude-input").value = lat.toFixed(6);
  document.getElementById("longitude-input").value = lng.toFixed(6);
  editMarker.setLatLng([lat, lng]);
});
