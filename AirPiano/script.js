const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("canvas");
const canvasCtx = canvasElement.getContext("2d");

canvasElement.width = 420;
canvasElement.height = 320;

let lastPlayed = 0;

const sounds = {
  1: new Audio("sounds/A.wav"),
  2: new Audio("sounds/B.wav"),
  3: new Audio("sounds/C.wav"),
  4: new Audio("sounds/D.wav"),
  5: new Audio("sounds/E.wav"),
};

function playSound(fingers) {
  if (fingers === lastPlayed) return;

  if (sounds[fingers]) {
    sounds[fingers].currentTime = 0;
    sounds[fingers].play();

    document.querySelectorAll(".key").forEach(k => k.classList.remove("active"));

    const keyMap = {1:"A",2:"B",3:"C",4:"D",5:"E"};
    const activeKey = document.getElementById(keyMap[fingers]);

    if (activeKey) {
      activeKey.classList.add("active");
    }

    lastPlayed = fingers;
  }
}

function countFingers(landmarks) {
  let count = 0;

  // Thumb
  if (landmarks[4].x < landmarks[3].x) count++;

  // Other fingers
  if (landmarks[8].y < landmarks[6].y) count++;
  if (landmarks[12].y < landmarks[10].y) count++;
  if (landmarks[16].y < landmarks[14].y) count++;
  if (landmarks[20].y < landmarks[18].y) count++;

  return count;
}

const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults(results => {
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];

    drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {color: 'cyan'});
    drawLandmarks(canvasCtx, landmarks, {color: 'white'});

    const fingerCount = countFingers(landmarks);

    document.getElementById("fingerDisplay").innerText =
      "Fingers: " + fingerCount;

    playSound(fingerCount);
  }
});

const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({image: videoElement});
  },
  width: 420,
  height: 320
});

camera.start();