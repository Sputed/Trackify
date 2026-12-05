# Trackify 🎵

Trackify is a lightweight, dark-mode web music player built with vanilla HTML, CSS, and JavaScript. It uses the official YouTube IFrame Player API to stream audio from YouTube and YouTube Music tracks through a clean, custom-built interface.

## ✨ Features

* **Custom Playback Controls:** Play, pause, skip to next, or return to previous tracks.
* **Shuffle & Repeat Modes:** Toggle random shuffle or cycle through repeat modes (`Off`, `All`, `One`).
* **Interactive Timeline & Volume:** Real-time progress seek bar and smooth volume slider.
* **Built-in Playlist:** Click any track in the queue to switch songs immediately.
* **Zero Dependencies:** Built purely with standard web technologies—no frameworks or build tools required.

## 📁 Project Structure

```text
trackify/
├── index.html   # Player layout and YouTube API script loader
├── style.css    # Dark-mode UI styling and responsive controls
├── app.js       # Playlist data, playback state, and YouTube API logic
└── README.md    # Project documentation
```

## 🚀 Getting Started

Because the YouTube IFrame API requires an HTTP/HTTPS origin to load properly, run Trackify using a local web server rather than opening `index.html` directly as a local file.

1. **Clone or download** the project files into a single folder.
2. **Start a local server** in that folder using one of the following methods:
   * **VS Code:** Right-click `index.html` and select **Open with Live Server**.
   * **Python:**
     ```bash
     python -m http.server 8000
     ```
   * **Node.js:**
     ```bash
     npx serve .
     ```
3. Open your browser and navigate to `http://localhost:8000` (or the port shown in your terminal).

## 🎶 Adding Your Own Songs

1. Copy the video ID from any YouTube or YouTube Music URL:
   ```text
   https://youtube.com
   ```
2. Open `app.js` and add a new object to the `tracks` array:
   ```javascript
   const tracks = [
     { title: "Lofi Beats Sample", artist: "YouTube Audio", videoId: "jfKfPfyJRdk" },
     { title: "Chill Synthwave", artist: "YouTube Audio", videoId: "4xDzrJKXOOY" },
     { title: "Your Song Title", artist: "Artist Name", videoId: "VIDEO_ID_HERE" }
   ];
   ```

## ⚠️ Notes & Limitations

* **Embed Restrictions:** Some copyright holders disable third-party embedded playback. If a song fails to load, replace its `videoId` with another upload of the track.
* **Browser Autoplay:** Most browsers require a user click on the **Play** button before starting audio playback.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
