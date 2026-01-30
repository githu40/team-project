function init() {
  const keysContainer = document.getElementById("keys");
  const startBtn = document.getElementById("startBtn");
  const message = document.getElementById("message");
  const difficultySelect = document.getElementById("difficulty");

  if (!keysContainer || !startBtn || !message || !difficultySelect) {
    console.error("Game init: missing required DOM elements (#keys, #startBtn, #message, #difficulty)");
    return;
  }

  let keys = [];
  let correctElement = null;
  let gameActive = false;
  let flashOverlay = null;

  const difficultySettings = {
    easy: {
      steps: 3,
      modes: ["horizontal", "vertical"],
      speed: 900
    },
    medium: {
      steps: 5,
      modes: ["horizontal", "vertical", "diagonal", "random"],
      speed: 750
    },
    hard: {
      steps: 8,
      modes: ["horizontal", "vertical", "diagonal", "random", "boardFlip"],
      speed: 650
    }
  };

  const gridPositions = [
    [0, 0],   [90, 0],   [180, 0],  [270, 0],
    [0, 150], [90, 150], [180, 150],[270, 150]
  ];

  function positionKey(key) {
    const slot = parseInt(key.dataset.slot, 10);
    const [x, y] = gridPositions[slot];
    key.style.transform = `translate(${x}px, ${y}px)`;
  }

  function positionAllKeys() {
    keys.forEach(positionKey);
  }

  function createKeys() {
    keysContainer.innerHTML = "";
    keys = [];

    for (let slot = 0; slot < 8; slot++) {
      const div = document.createElement("div");
      div.className = "key";
      div.dataset.slot = slot;

      div.innerHTML = `<div class="key-icon"><img src="../img/Limbokey.webp"></div>`;

      div.onclick = () => {
        if (!gameActive) return;

        if (div === correctElement) {
          message.textContent = "Correct! You tracked the right key.";
          if (flashOverlay) {
            flashOverlay.classList.add('flash-correct');
            setTimeout(() => flashOverlay.classList.remove('flash-correct'), 350);
          }
        } else {
          message.textContent = "Wrong! That wasn't the original key.";
          if (flashOverlay) {
            flashOverlay.classList.add('flash-wrong');
            setTimeout(() => flashOverlay.classList.remove('flash-wrong'), 350);
          }
        }

        gameActive = false;
      };

      keys.push(div);
      keysContainer.appendChild(div);
    }

    positionAllKeys();
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function getPermutation(type) {
    let perm = [...Array(8).keys()];

    switch (type) {
      case "horizontal":
        return [3,2,1,0,7,6,5,4];

      case "vertical":
        return [4,5,6,7,0,1,2,3];

      case "diagonal":
        return [7,6,5,4,3,2,1,0];

      case "random":
      default:
        for (let i = perm.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [perm[i], perm[j]] = [perm[j], perm[i]];
        }
        return perm;
    }
  }

  function applyPermutation(perm) {
    keys.forEach(key => {
      const currentSlot = parseInt(key.dataset.slot, 10);
      const newSlot = perm[currentSlot];
      key.dataset.slot = newSlot;
    });

    positionAllKeys();
  }

  function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
  }

  async function shuffleStep(settings) {
    const mode = settings.modes[randInt(0, settings.modes.length - 1)];

    if (mode === "boardFlip") {
      keysContainer.classList.add("board-flip");
      await sleep(settings.speed / 2);

      const perm = getPermutation("random");
      applyPermutation(perm);

      await sleep(settings.speed / 2);
      keysContainer.classList.remove("board-flip");
      await sleep(150);
    } else {
      const perm = getPermutation(mode);
      applyPermutation(perm);
      await sleep(settings.speed);
    }
  }

  async function shuffleKeys() {
    const level = difficultySelect.value;
    const settings = difficultySettings[level];

    for (let i = 0; i < settings.steps; i++) {
      await shuffleStep(settings);
    }
  }

  startBtn.onclick = async () => {
    message.textContent = "";
    gameActive = false;

    const correctIndex = Math.floor(Math.random() * keys.length);
    correctElement = keys[correctIndex];

    correctElement.classList.add("highlight");
    message.textContent = "Watch the correct key...";

    await sleep(1500);

    correctElement.classList.remove("highlight");
    message.textContent = "Shuffling...";

    await shuffleKeys();

    message.textContent = "Which key was the original one?";
    gameActive = true;
  };

  // create a full-screen flash overlay used for correct/incorrect feedback
  (function createFlashOverlay(){
    flashOverlay = document.createElement('div');
    flashOverlay.id = 'flash-overlay';
    document.body.appendChild(flashOverlay);
  })();

  createKeys();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}