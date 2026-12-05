const DEFAULT_TRACKS = [
  { title: "Lofi Hip Hop Radio", artist: "Lofi Girl", videoId: "jfKfPfyJRdk" },
  { title: "Synthwave Radio", artist: "Lofi Girl", videoId: "4xDzrJKXOOY" },
  { title: "Coffee Shop Jazz", artist: "Cafe Music BGM", videoId: "Dx5qFachd3A" },
  { title: "Deep Focus Ambient", artist: "Chillhop Music", videoId: "5yx6BWlEVcY" },
  { title: "Night Drive Chillstep", artist: "Fluidified", videoId: "M5QY2_8704o" },
  { title: "Rainy Night Jazz", artist: "Relaxing Jazz", videoId: "DSGyEsJ17cI" }
];

const STORAGE_KEY = "trackify_playlist_v1";
let tracks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [...DEFAULT_TRACKS];

let player;
let currentIndex = 0;
let isPlaying = false;
let isSeeking = false;
let isShuffled = false;
let repeatMode = "off"; // "off" | "all" | "one"
let searchQuery = "";

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
let speedIndex = 1;

const SLEEP_OPTIONS =; // minutes
let sleepIndex = 0;
let sleepTimeout = null;

const coverArtEl = document.getElementById("cover-art");
const titleEl = document.getElementById("track-title");
const artistEl = document.getElementById("track-artist");
const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");
const seekBar = document.getElementById("seek-bar");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const muteBtn = document.getElementById("mute-btn");
const volumeBar = document.getElementById("volume-bar");
const volumeValueEl = document.getElementById("volume-value");
const speedBtn = document.getElementById("speed-btn");
const timerBtn = document.getElementById("timer-btn");
const addForm = document.getElementById("add-form");
const urlInput = document.getElementById("url-input");
const statusMsg = document.getElementById("status-msg");
const searchInput = document.getElementById("search-input");
const trackCountEl = document.getElementById("track-count");
const playlistEl = document.getElementById("playlist");
const resetBtn = document.getElementById("reset-btn");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");

function showStatus(msg, duration = 2500) {
  statusMsg.textContent = msg;
  if (duration > 0) {
    setTimeout(() => {
      if (statusMsg.textContent === msg) statusMsg.textContent = "";
    }, duration);
  }
}

function saveTracks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tracks));
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function extractVideoId(input) {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function renderPlaylist() {
  playlistEl.innerHTML = "";
  trackCountEl.textContent = tracks.length;

  tracks.forEach((t, idx) => {
    const matches =
      t.title.toLowerCase().includes(searchQuery) ||
      t.artist.toLowerCase().includes(searchQuery);
    if (!matches) return;

    const div = document.createElement("div");
    div.className = "track" + (idx === currentIndex ? " active" : "");

    const info = document.createElement("div");
    info.className = "track-info";
    info.innerHTML = `<span>${t.title}</span><span class="track-sub">${t.artist}</span>`;
    info.onclick = () => loadTrack(idx, true);

    const del = document.createElement("button");
    del.className = "del-btn";
    del.textContent = "×";
    del.title = "Remove track";
    del.onclick = (e) => {
      e.stopPropagation();
      removeTrack(idx);
    };

    div.appendChild(info);
    if (tracks.length > 1) div.appendChild(del);
    playlistEl.appendChild(div);
  });
}

function removeTrack(index) {
  tracks.splice(index, 1);
  saveTracks();
  if (index < currentIndex) {
    currentIndex--;
  } else if (index === currentIndex) {
    loadTrack(currentIndex % tracks.length, isPlaying);
    return;
  }
  renderPlaylist();
}

function getNextIndex(step = 1) {
  if (isShuffled && tracks.length > 1) {
    let next;
    do {
      next = Math.floor(Math.random() * tracks.length);
    } while (next === currentIndex);
    return next;
  }
  return (currentIndex + step + tracks.length) % tracks.length;
}

function loadTrack(index, autoplay = false) {
  if (!tracks.length) return;
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverArtEl.src = `https://ytimg.com{track.videoId}/hqdefault.jpg`;
  renderPlaylist();

  if (player && typeof player.loadVideoById === "function") {
    autoplay ? player.loadVideoById(track.videoId) : player.cueVideoById(track.videoId);
    player.setPlaybackRate(SPEEDS[speedIndex]);
  }
}

function handleTrackEnded() {
  if (repeatMode === "one") {
    player.seekTo(0, true);
    player.playVideo();
    return;
  }
  const isLastTrack = currentIndex === tracks.length - 1;
  if (!isShuffled && isLastTrack && repeatMode === "off") {
    isPlaying = false;
    playBtn.textContent = "Play";
    return;
  }
  loadTrack(getNextIndex(1), true);
}

function onYouTubeIframeAPIReady() {
  player = new YT.Player("yt-player", {
    height: "1",
    width: "1",
    videoId: tracks[0].videoId,
    playerVars: { playsinline: 1, rel: 0 },
    events: {
      onReady: () => {
        player.setVolume(Number(volumeBar.value));
        loadTrack(0, false);
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          isPlaying = true;
          playBtn.textContent = "Pause";
          const dur = player.getDuration();
          seekBar.max = dur || 100;
          durationEl.textContent = formatTime(dur);
        } else if (event.data === YT.PlayerState.PAUSED) {
          isPlaying = false;
          playBtn.textContent = "Play";
        } else if (event.data === YT.PlayerState.ENDED) {
          handleTrackEnded();
        }
      },
      onError: () => {
        showStatus("Track unavailable for embed — skipping...", 1500);
        setTimeout(() => loadTrack(getNextIndex(1), true), 1500);
      }
    }
  });
}

playBtn.addEventListener("click", () => {
  if (!player) return;
  isPlaying ? player.pauseVideo() : player.playVideo();
});

prevBtn.addEventListener("click", () => loadTrack(getNextIndex(-1), isPlaying));
nextBtn.addEventListener("click", () => loadTrack(getNextIndex(1), isPlaying));

shuffleBtn.addEventListener("click", () => {
  isShuffled = !isShuffled;
  shuffleBtn.classList.toggle("active", isShuffled);
});

repeatBtn.addEventListener("click", () => {
  const modes = ["off", "all", "one"];
  repeatMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
  repeatBtn.textContent = `Repeat: ${repeatMode[0].toUpperCase() + repeatMode.slice(1)}`;
  repeatBtn.classList.toggle("active", repeatMode !== "off");
});

speedBtn.addEventListener("click", () => {
  speedIndex = (speedIndex + 1) % SPEEDS.length;
  const rate = SPEEDS[speedIndex];
  speedBtn.textContent = `Speed: ${rate}x`;
  if (player && typeof player.setPlaybackRate === "function") {
    player.setPlaybackRate(rate);
  }
});

timerBtn.addEventListener("click", () => {
  clearTimeout(sleepTimeout);
  sleepIndex = (sleepIndex + 1) % SLEEP_OPTIONS.length;
  const mins = SLEEP_OPTIONS[sleepIndex];

  if (mins === 0) {
    timerBtn.textContent = "Sleep: Off";
    timerBtn.classList.remove("active");
    showStatus("Sleep timer turned off.");
  } else {
    timerBtn.textContent = `Sleep: ${mins}m`;
    timerBtn.classList.add("active");
    showStatus(`Playback will pause in ${mins} minutes.`);
    sleepTimeout = setTimeout(() => {
      if (player && isPlaying) player.pauseVideo();
      sleepIndex = 0;
      timerBtn.textContent = "Sleep: Off";
      timerBtn.classList.remove("active");
      showStatus("Sleep timer ended — paused.", 4000);
    }, mins * 60 * 1000);
  }
});

muteBtn.addEventListener("click", () => {
  if (!player) return;
  if (player.isMuted()) {
    player.unMute();
    muteBtn.textContent = "Vol";
  } else {
    player.mute();
    muteBtn.textContent = "Muted";
  }
});

volumeBar.addEventListener("input", () => {
  const vol = Number(volumeBar.value);
  volumeValueEl.textContent = `${vol}%`;
  if (player && typeof player.setVolume === "function") {
    if (player.isMuted() && vol > 0) {
      player.unMute();
      muteBtn.textContent = "Vol";
    }
    player.setVolume(vol);
  }
});

seekBar.addEventListener("input", () => {
  isSeeking = true;
  currentTimeEl.textContent = formatTime(seekBar.value);
});

seekBar.addEventListener("change", () => {
  if (player) player.seekTo(Number(seekBar.value), true);
  isSeeking = false;
});

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const videoId = extractVideoId(urlInput.value);
  if (!videoId) {
    showStatus("Invalid YouTube or YouTube Music link.");
    return;
  }

  showStatus("Fetching track info...", 0);
  let title = `YouTube Track (${videoId})`;
  let artist = "YouTube Music";

  try {
    const res = await fetch(
      `https://youtube.com{videoId}&format=json`
    );
    if (res.ok) {
      const data = await res.json();
      title = data.title || title;
      artist = data.author_name || artist;
    }
  } catch (_) {}

  tracks.push({ title, artist, videoId });
  saveTracks();
  urlInput.value = "";
  showStatus(`Added "${title}"`);
  loadTrack(tracks.length - 1, true);
});
searchInput.addEventListener("input", (e) => {
searchQuery = e.target.value.toLowerCase().trim();
renderPlaylist();
});
resetBtn.addEventListener("click", () => {
tracks = [...DEFAULT_TRACKS];
saveTracks();
loadTrack(0, isPlaying);
showStatus("Default playlist restored.");
});
exportBtn.addEventListener("click", () => {
const blob = new Blob([JSON.stringify(tracks, null, 2)], { type: "application/json" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "trackify-playlist.json";
a.click();
URL.revokeObjectURL(url);
showStatus("Exported trackify-playlist.json");
});
importBtn.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", (e) => {
const file = e.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = (event) => {
try {
const parsed = JSON.parse(event.target.result);
if (Array.isArray(parsed) && parsed.length && parsed[0].videoId) {
tracks = parsed;
saveTracks();
loadTrack(0, isPlaying);
showStatus(Imported ${tracks.length} tracks.);
} else {
showStatus("Invalid playlist JSON format.");
}
} catch (_) {
showStatus("Could not read JSON file.");
}
importFile.value = "";
};
reader.readAsText(file);
});
document.addEventListener("keydown", (e) => {
if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
if (e.code === "Space") {
e.preventDefault();
playBtn.click();
} else if (e.code === "ArrowRight" && player) {
player.seekTo(player.getCurrentTime() + 5, true);
} else if (e.code === "ArrowLeft" && player) {
player.seekTo(Math.max(0, player.getCurrentTime() - 5), true);
} else if (e.key.toLowerCase() === "m") {
muteBtn.click();
}
});
setInterval(() => {
if (!player || typeof player.getCurrentTime !== "function" || isSeeking) return;
const cur = player.getCurrentTime();
const dur = player.getDuration();
if (dur > 0) {
seekBar.max = dur;
seekBar.value = cur;
currentTimeEl.textContent = formatTime(cur);
durationEl.textContent = formatTime(dur);
}
}, 500);
