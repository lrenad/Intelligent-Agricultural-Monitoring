// ---------- Firebase Import ----------
import { auth, database } from "../firebase-config.js";
import { ref, push, set } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-database.js";

// ---------- TAGS: Add and Remove ----------
const newSelect = document.getElementById("new-select-plants-animals");
const newTagContainer = document.getElementById("new-tag-container");

newSelect.addEventListener("change", function () {
  const selectedValue = newSelect.value;
  if (selectedValue && selectedValue !== "Add Plants/Animals") {
    const tags = document.querySelectorAll("#new-tag-container .tag");
    const exists = Array.from(tags).some(tag => tag.firstChild.textContent.trim() === selectedValue);

    if (exists) {
      alert("This item has already been selected.");
      newSelect.value = "Add Plants/Animals";
      return;
    }

    const newTag = document.createElement("span");
    newTag.className = "tag";
    newTag.innerHTML = `${selectedValue} <span class="remove-tag">\u00D7</span>`;
    newTag.querySelector(".remove-tag").addEventListener("click", () => newTag.remove());

    newTagContainer.appendChild(newTag);
    newSelect.value = "Add Plants/Animals";
  }
});

// ---------- REGISTER FARM: Validate, Save, and Redirect ----------
document.getElementById("register-farm-btn").addEventListener("click", async function (e) {
  e.preventDefault();

  // Input fields
  const inputs = {
    owner: document.getElementById("new-owner-name"),
    farmName: document.getElementById("new-farm-name"),
    farmArea: document.getElementById("new-farm-area"),
    agWorker: document.getElementById("new-agricultural-worker"),
    maintainWorker: document.getElementById("new-maintenance-worker"),
    animalCaretaker: document.getElementById("new-animal-caretaker"),
    houseKeeper: document.getElementById("new-house-keeper")
  };

  // Validate inputs
  let valid = true;
  for (const input of Object.values(inputs)) {
    if (input.value.trim() === "") {
      input.style.borderColor = "red";
      valid = false;
    } else {
      input.style.borderColor = "";
    }
  }

  if (!valid) {
    alert("Please fill in all fields.");
    return;
  }

  // Check if user is authenticated
  const user = auth.currentUser;
  if (!user) {
    alert("You must be signed in to register a farm.");
    return;
  }

  // Check if location is selected
  if (!selectedLocation) {
    alert("Please select the farm location on the map.");
    return;
  }

  // Prepare farm data
  const farmData = {
    owner: inputs.owner.value.trim(),
    farmName: inputs.farmName.value.trim(),
    farmArea: Number(inputs.farmArea.value.trim()),
    location: {
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude
    },
    employees: {
      agriculturalWorker: Number(inputs.agWorker.value.trim()),
      maintenanceWorker: Number(inputs.maintainWorker.value.trim()),
      animalCaretaker: Number(inputs.animalCaretaker.value.trim()),
      houseKeeper: Number(inputs.houseKeeper.value.trim())
    },
    farmType: [
      document.getElementById("new-checkbox-plant").checked ? "Plant-Based" : null,
      document.getElementById("new-checkbox-animal").checked ? "Animal-Based" : null
    ].filter(Boolean),
    plants: [],
    animals: []
  };

  // Classify tags
  const animalKeywords = ["Cow", "Sheep", "Goat", "Pig"];
  document.querySelectorAll("#new-tag-container .tag").forEach(tag => {
    const value = tag.firstChild.textContent.trim();
    if (animalKeywords.includes(value)) {
      farmData.animals.push(value);
    } else {
      farmData.plants.push(value);
    }
  });

  // Push to Firebase
  const farmsRef = ref(database, 'farms');
  const newFarmRef = push(farmsRef);

  try {
    await set(newFarmRef, {
      ...farmData,
      ownerId: user.uid,
      farmId: newFarmRef.key
    });

    alert("Farm registered successfully!");

    //  Store flag to let Edit-Settings-Info.html know to show farm info
    localStorage.setItem("justRegisteredFarm", "true");

    //  Redirect to Edit-info page
    window.location.href = "../Setting/Edit-Setting-Info.html";

    //  (Optional) Reset the form if not redirecting
    // document.getElementById("Register-Farm-Form").reset();
    // newTagContainer.innerHTML = "";

  } catch (error) {
    console.error("Error registering farm:", error);
    alert("Failed to register farm. Please try again.");
  }

});

// ---------- MAP SETUP: Leaflet Integration ----------

let selectedLocation = null;

document.addEventListener("DOMContentLoaded", function () {
  const mapContainer = document.getElementById("map");
  const latInput = document.getElementById("latitude-input");
  const lngInput = document.getElementById("longitude-input");

  if (mapContainer) {
    const map = L.map("map").setView([24.7136, 46.6753], 6); // Centered on Saudi Arabia

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    let marker;

    // Update the marker position when the user clicks on the map
    map.on("click", function (e) {
      const { lat, lng } = e.latlng;

      // Update the input fields with clicked coordinates
      latInput.value = lat.toFixed(5);
      lngInput.value = lng.toFixed(5);

      if (marker) {
        marker.setLatLng(e.latlng);
      } else {
        marker = L.marker(e.latlng).addTo(map);
      }

      selectedLocation = { latitude: lat, longitude: lng };

      const infoText = document.getElementById("location-info");
      if (infoText) {
        infoText.textContent = `Location selected: Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`;
      }
    });

    // Update the marker position if the user manually enters the coordinates
    latInput.addEventListener("change", function () {
      const lat = parseFloat(latInput.value);
      const lng = parseFloat(lngInput.value);

      if (!isNaN(lat) && !isNaN(lng)) {
        if (marker) {
          marker.setLatLng([lat, lng]);
        } else {
          marker = L.marker([lat, lng]).addTo(map);
        }
        selectedLocation = { latitude: lat, longitude: lng };
      }
    });

    lngInput.addEventListener("change", function () {
      const lat = parseFloat(latInput.value);
      const lng = parseFloat(lngInput.value);

      if (!isNaN(lat) && !isNaN(lng)) {
        if (marker) {
          marker.setLatLng([lat, lng]);
        } else {
          marker = L.marker([lat, lng]).addTo(map);
        }
        selectedLocation = { latitude: lat, longitude: lng };
      }
    });
  }
});