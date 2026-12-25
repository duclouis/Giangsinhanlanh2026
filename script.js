const STORAGE_KEY = "xmas_custom_web_v3"; // Đổi key để không dính cache cũ

const DEFAULT_CONFIG = {
  title: "🎄 Quà Giáng Sinh",
  pin: "25",
  lockPhoto: "assets/lock.jpg", // Ảnh riêng cố định cho mọi người xem
  music: "assets/music.mp3",
  photos: [
    "assets/photo1.jpg",
    "assets/photo2.jpg",
    "assets/photo3.jpg",
    "assets/photo4.jpg",
    "assets/photo5.jpg"
  ],
  fallbackPhotos: [
    "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1482517967837-2b3b49137837?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1576919228236-a097c32a5cd4?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=500&q=80"
  ],
  bubbles: [
    "Có ai đang ở đây hả?",
    "Mùa đông này nhớ giữ ấm nhé!",
    "Bấm vào 5 quả châu hoặc phong bì đi nào.",
    "Merry Christmas!"
  ],
  letters: [
    { title: "Thư 1 · MERRY CHRISTMAS", body: "Chúc bạn một mùa Giáng sinh ấm áp, bình yên và thật nhiều kỷ niệm đẹp!" },
    { title: "Thư 2 · Lời nhắn nhỏ", body: "Cảm ơn vì đã đồng hành cùng nhau suốt năm qua. Mong mọi điều tốt đẹp nhất sẽ đến." },
    { title: "Thư 3 · Năm mới", body: "Chúc bạn rực rỡ như ánh đèn cây thông và luôn giữ được nụ cười." }
  ]
};

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      photos: Array.isArray(parsed.photos) && parsed.photos.length >= 5
        ? parsed.photos.slice(0, 5)
        : [...DEFAULT_CONFIG.photos]
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

let cfg = loadConfig();
let pinInput = "";
let currentLetter = 0;
let bubbleIdx = 0;

const $ = (id) => document.getElementById(id);
const audio = $("bgm");

function attachImgWithFallback(imgEl, primarySrc, fallbackSrc) {
  imgEl.src = primarySrc;
  imgEl.onerror = () => {
    if (imgEl.dataset.fbApplied) return;
    imgEl.dataset.fbApplied = "1";
    imgEl.src = fallbackSrc;
  };
}

function syncAudioSource() {
  const nextSrc = cfg.music || DEFAULT_CONFIG.music;
  if (audio.getAttribute("src") !== nextSrc) {
    audio.setAttribute("src", nextSrc);
    audio.load();
  }
}

async function toggleMusic() {
  syncAudioSource();
  try {
    if (audio.paused) {
      await audio.play();
      $("btnMusic").textContent = "❚❚ Tắt nhạc";
      $("btnMusic").classList.add("playing");
    } else {
      audio.pause();
      $("btnMusic").textContent = "♪ Bật nhạc";
      $("btnMusic").classList.remove("playing");
    }
  } catch {
    $("btnMusic").textContent = "♪ Không có MP3";
  }
}

function renderScene() {
  const lockImg = $("lockPhoto");
lockImg.onerror = null;
lockImg.src = cfg.lockPhoto || DEFAULT_CONFIG.lockPhoto;
  $("lockHint").textContent = `Gợi ý mã PIN: ${cfg.pin}`;
  syncAudioSource();

  // 5 ornaments on tree
  document.querySelectorAll(".ornament").forEach((el) => el.remove());
  const coords = [
    { left: "44%", top: "106px" },
    { left: "30%", top: "172px" },
    { left: "59%", top: "186px" },
    { left: "22%", top: "268px" },
    { left: "66%", top: "282px" }
  ];

  coords.forEach((pos, idx) => {
    const orb = document.createElement("div");
    orb.className = "ornament";
    orb.style.left = pos.left;
    orb.style.top = pos.top;

    const img = document.createElement("img");
    attachImgWithFallback(
      img,
      cfg.photos[idx] || DEFAULT_CONFIG.fallbackPhotos[idx],
      DEFAULT_CONFIG.fallbackPhotos[idx]
    );

    orb.appendChild(img);
    orb.addEventListener("click", () => openLetter(idx % cfg.letters.length));
    $("treeWrap").appendChild(orb);
  });

  // Letters dock
  $("lettersDock").innerHTML = "";
  cfg.letters.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.className = "env-btn";
    btn.textContent = `✉ Thư ${idx + 1}`;
    btn.addEventListener("click", () => openLetter(idx));
    $("lettersDock").appendChild(btn);
  });

  $("snowmanBubble").textContent = cfg.bubbles[0] || "Merry Christmas!";
}

// PIN logic
function updatePinDisplay() {
  $("pinDisplay").textContent = pinInput.padEnd(cfg.pin.length, "•");
}

document.querySelectorAll(".key-btn[data-k]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (pinInput.length >= 6) return;
    pinInput += btn.dataset.k;
    updatePinDisplay();
    if (pinInput === cfg.pin) unlock();
  });
});

$("btnClear").addEventListener("click", () => {
  pinInput = "";
  updatePinDisplay();
});

function unlock() {
  $("lockScreen").classList.add("unlocked");
  pinInput = "";
  if (audio.paused) {
    toggleMusic();
  }
}

$("btnUnlock").addEventListener("click", () => {
  if (pinInput === cfg.pin) {
    unlock();
  } else {
    const disp = $("pinDisplay");
    disp.classList.remove("shake");
    void disp.offsetWidth;
    disp.classList.add("shake");
    pinInput = "";
    updatePinDisplay();
  }
});

$("btnLockAgain").addEventListener("click", () => {
  pinInput = "";
  updatePinDisplay();
  $("lockScreen").classList.remove("unlocked");
});

$("btnMusic").addEventListener("click", toggleMusic);

// Snowman chat cycle
function nextBubble() {
  if (!cfg.bubbles.length) return;
  bubbleIdx = (bubbleIdx + 1) % cfg.bubbles.length;
  $("snowmanBubble").textContent = cfg.bubbles[bubbleIdx];
}
$("snowmanWrap").addEventListener("click", nextBubble);
setInterval(nextBubble, 4500);

// Letter modal
function openLetter(idx) {
  currentLetter = (idx + cfg.letters.length) % cfg.letters.length;
  const item = cfg.letters[currentLetter];
  $("letterTitle").textContent = item.title;
  $("letterBody").textContent = item.body;

  const strip = $("photoStrip");
  strip.innerHTML = "";
  cfg.photos.slice(0, 5).forEach((src, i) => {
    const img = document.createElement("img");
    attachImgWithFallback(img, src, DEFAULT_CONFIG.fallbackPhotos[i]);
    if (i === currentLetter % 5) img.classList.add("active");
    img.addEventListener("click", () => {
      strip.querySelectorAll("img").forEach((el) => el.classList.remove("active"));
      img.classList.add("active");
    });
    strip.appendChild(img);
  });
  $("letterModal").classList.add("open");
}

$("closeLetter").addEventListener("click", () => $("letterModal").classList.remove("open"));
$("prevLetter").addEventListener("click", () => openLetter(currentLetter - 1));
$("nextLetter").addEventListener("click", () => openLetter(currentLetter + 1));

// Settings modal
$("btnOpenSettings").addEventListener("click", () => {
  $("cfgTitle").value = cfg.title;
  $("cfgPin").value = cfg.pin;
  $("cfgLockPhoto").value = cfg.lockPhoto;
  $("cfgPhotos").value = cfg.photos.slice(0, 5).join("\n");
  $("cfgMusic").value = cfg.music;
  $("cfgBubbles").value = cfg.bubbles.join("\n");
  const l1 = cfg.letters[0] || { title: "", body: "" };
  $("cfgLetter1").value = `${l1.title} | ${l1.body}`;
  $("settingsModal").classList.add("open");
});

$("closeSettings").addEventListener("click", () => $("settingsModal").classList.remove("open"));

$("fileLockPhoto").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { $("cfgLockPhoto").value = reader.result; };
  reader.readAsDataURL(file);
});

$("fileMusic").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const blobUrl = URL.createObjectURL(file);
  $("cfgMusic").value = blobUrl;
});

$("btnSaveCfg").addEventListener("click", () => {
  cfg.title = $("cfgTitle").value.trim() || DEFAULT_CONFIG.title;
  cfg.pin = $("cfgPin").value.trim() || DEFAULT_CONFIG.pin;
  cfg.lockPhoto = $("cfgLockPhoto").value.trim() || DEFAULT_CONFIG.lockPhoto;

  const photoLines = $("cfgPhotos").value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (photoLines.length) {
    cfg.photos = Array.from({ length: 5 }, (_, i) => photoLines[i % photoLines.length]);
  }

  cfg.music = $("cfgMusic").value.trim() || DEFAULT_CONFIG.music;

  const bubbles = $("cfgBubbles").value.split("\n").map((s) => s.trim()).filter(Boolean);
  if (bubbles.length) cfg.bubbles = bubbles;

  const [t1, ...rest] = $("cfgLetter1").value.split("|");
  if (t1) {
    cfg.letters[0] = {
      title: t1.trim() || cfg.letters[0].title,
      body: rest.join("|").trim() || cfg.letters[0].body
    };
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  renderScene();
  updatePinDisplay();
  $("settingsModal").classList.remove("open");
});

$("btnResetCfg").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  cfg = structuredClone(DEFAULT_CONFIG);
  renderScene();
  updatePinDisplay();
  $("settingsModal").classList.remove("open");
});

// Snow canvas
const canvas = $("snow");
const ctx = canvas.getContext("2d");
let flakes = [];

function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  flakes = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 3,
    v: 0.7 + Math.random() * 1.8
  }));
}
window.addEventListener("resize", resizeSnow);
resizeSnow();

(function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (const f of flakes) {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    f.y += f.v;
    f.x += Math.sin(f.y * 0.01) * 0.4;
    if (f.y > canvas.height) { f.y = -6; f.x = Math.random() * canvas.width; }
  }
  requestAnimationFrame(drawSnow);
})();

renderScene();
updatePinDisplay();