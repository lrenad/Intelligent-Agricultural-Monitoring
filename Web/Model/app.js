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

// Reference to the database node where the flight data is stored
const flightRef = ref(db, `farms/${farmId}/flights/${flightId}`);

// Fetch flight data from Firebase
get(flightRef).then((snapshot) => {
  if (snapshot.exists()) {
    const flightData = snapshot.val();  // Contains the flight data
    const flightStartTime = flightData.flightStartTime;
    const flightEndTime = flightData.flightEndTime;

    const sensorTimestamp = "2025-05-03";  // Example timestamp
    const timestampData = flightData.sensorData[sensorTimestamp];
    
    if (timestampData) {
      const readingTime = "13_52_36"; // Example timestamp

      const alcoholReading = timestampData[readingTime].Alcohol.ppm;
      const benzeneReading = timestampData[readingTime].Benzene.ppm;
      const ch4Reading = timestampData[readingTime].CH4.ppm;
      const co2Reading = timestampData[readingTime].CO2.ppm;
      const nh3Reading = timestampData[readingTime].NH3.ppm;

      alcohol.value = alcoholReading;
      benzene.value = benzeneReading;
      ch4.value = ch4Reading;
      co2.value = co2Reading;
      nh3.value = nh3Reading;

      const humidityReading = timestampData[readingTime].humidity;
      const pressureReading = timestampData[readingTime].pressure;
      const temperatureReading = timestampData[readingTime].temperature;

      humidity.value = humidityReading;
      pressure.value = pressureReading;
      temp.value = temperatureReading;

      const gpsLatitude = timestampData[readingTime].gps.latitude;
      const gpsLongitude = timestampData[readingTime].gps.longitude;

      lat.value = gpsLatitude;
      lon.value = gpsLongitude;

      const imageClassification = flightData.classifiedImages.image1.classification;
      const imageUrl = "Web/Model/test_iamge.jpg";
      
      capturedImage.src = imageUrl;

      timestamp.value = timestampData[readingTime].timestamp;

      if (flightData.notifications) {
        Object.values(flightData.notifications).forEach(notification => {
          const message = notification.message;
          console.log("Notification: ", message);
        });
      }
    } else {
      console.log("No data available for the selected timestamp.");
    }
  } else {
    console.log("No flight data available for this flightId.");
  }
}).catch((error) => {
  console.error("Error fetching flight data: ", error);
});

// Inside the classifyImage function
const classifyImage = async (imageUrl) => {
    try {
        // Step 1: Fetch the image from the URL
        const response = await fetch(imageUrl);
        const blob = await response.blob();  // Convert the image to a Blob
  
        // Step 2: Prepare the image data (base64 or Blob depending on the model)
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64Image = reader.result;  // Base64 encoded image
  
            // Step 3: Send the image to the model for classification
            const classificationResult = await sendToModel(base64Image);
  
            // Step 4: Store the classification result in Firebase
            storeClassificationResult(classificationResult);
        };
        reader.readAsDataURL(blob);  // Convert the image Blob to base64
    } catch (error) {
        console.error("Error classifying the image:", error);
    }
};

  const sendToModel = async (base64Image) => {
    return "Healthy"; // Example result
  };

  // Function to store the classification result in Firebase
const storeClassificationResult = (classificationResult) => {
    // Assuming flight data already exists in Firebase, update the classification result
    const flightResultRef = ref(db, `farms/${farmId}/flights/${flightId}/classifiedImages/image1/classification`);
  
    // Set the classification result at the specified path in Firebase
    set(flightResultRef, classificationResult)
        .then(() => {
            console.log("Image classification result stored in Firebase:", classificationResult);
            // Optionally, you can also display the result in your UI or log it.
        })
        .catch((error) => {
            console.error("Error storing classification result:", error);
        });
};

  const classifyAndPredict = async () => {
    const image = new Image();
    image.src = capturedImage.src;

    image.onload = function() {
        loadModelAndPredict(image).then(predictedClassIndex => {
            console.log("Predicted Class Index:", predictedClassIndex);
        });
    };
  }

  // Load ONNX.js and make predictions
  import * as onnx from 'onnxjs';

  async function loadModelAndPredict(image) {
    const session = new onnx.InferenceSession();
    await session.loadModel('Web/Model/vit_model.onnx'); // Corrected path without extra .onnx extension
    
    const processedImage = preprocessImage(image);
    const tensor = new onnx.Tensor(processedImage, 'float32', [1, 3, 224, 224]); // ViT model input size (1, 3, 224, 224)
    
    const feeds = { input: tensor };
    const results = await session.run(feeds);
    
    const outputTensor = results.values().next().value;
    const outputData = outputTensor.data;
    
    const predictedClassIndex = outputData.indexOf(Math.max(...outputData));
    console.log("Predicted class index:", predictedClassIndex);
    return predictedClassIndex;
  }

  function preprocessImage(image) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 224;
    canvas.height = 224;
    ctx.drawImage(image, 0, 0, 224, 224);
    
    const imageData = ctx.getImageData(0, 0, 224, 224);
    const data = imageData.data;

    const normalizedData = [];
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i] / 255.0;
        const g = data[i + 1] / 255.0;
        const b = data[i + 2] / 255.0;
        normalizedData.push(r, g, b);
    }

    return normalizedData;
  }