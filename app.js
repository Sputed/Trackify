const tracks = [
  { title: "Lofi Beats Sample", artist: "YouTube Audio", videoId: "jfKfPfyJRdk" },
  { title: "Chill Synthwave", artist: "YouTube Audio", videoId: "4xDzrJKXOOY" }
];

let player;
let currentIndex = 0;
let isPlaying = false;
let isSeeking = false;
let isShuffled = false;
// Repeat modes: "off" | "all" | "one"
let repeatMode = "off";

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
const volumeBar = document.getElementById("volume-bar");
const volumeValueEl = document.getElementById("volume-value");
const playlistEl = document.getElementById("playlist");

function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = "";
  tracks.forEach((t, idx) => {
    const div = document.createElement("div");
    div.className = "track" + (idx === currentIndex ? " active" : "");
    div.innerHTML = `<span>${t.title}</span><span>${t.artist}</span>`;
    div.onclick = () => loadTrack(idx, true);
    playlistEl.appendChild(div);
  });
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
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  renderPlaylist();

  if (player && typeof player.loadVideoById === "function") {
    if (autoplay) {
      player.loadVideoById(track.videoId);
    } else {
      player.cueVideoById(track.videoId);
    }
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

volumeBar.addEventListener("input", () => {
  const vol = Number(volumeBar.value);
  volumeValueEl.textContent = `${vol}%`;
  if (player && typeof player.setVolume === "function") {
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
