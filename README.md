# Trackify 🎵

Trackify is a lightweight, dark-mode web music player built with vanilla HTML, CSS, and JavaScript. Powered by the YouTube IFrame Player API, it streams audio from YouTube and YouTube Music tracks through a clean, custom interface with persistent playlists.

## ✨ Features

* **Add Songs by Link:** Paste any YouTube or YouTube Music URL (or 11-character Video ID) to fetch song metadata and queue it immediately.
* **Persistent Queue & JSON Backup:** Automatically saves your custom playlist to `localStorage`, with one-click **Export**, **Import**, and **Reset** options.
* **Full Playback Controls:** Play/pause, skip tracks, seek timeline, adjust volume/mute, shuffle, and cycle repeat modes (`Off`, `All`, `One`).
* **Speed & Sleep Timer:** Adjust playback speed (`0.75x` – `2x`) or set a sleep timer (`15m`, `30m`, `60m`) to pause playback automatically.
* **Live Search & Album Art:** Displays cover thumbnails for the active song and lets you filter your queue in real time.
* **Zero Dependencies:** Pure HTML, CSS, and JavaScript—no frameworks or build steps required.

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `ArrowRight` | Seek forward 5 seconds |
| `ArrowLeft` | Seek backward 5 seconds |
| `M` | Mute / Unmute |

## 📁 Project Structure

```text
trackify/
├── index.html   # Player layout and YouTube API loader
├── style.css    # Dark-mode UI styling and responsive controls
├── app.js       # Playlist management, shortcuts, and YouTube API logic
├── LICENSE      # MIT License
└── README.md    # Project documentation
