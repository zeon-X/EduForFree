const tracks = [
  {
    id: "grammar",
    title: "Learning Arabic Grammar",
    shortTitle: "Arabic Grammar",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.4c-2.1-1.9-5.1-2.2-8-1.4v13c3-.8 5.9-.5 8 1.4 2.1-1.9 5-2.2 8-1.4V5c-2.9-.8-5.9-.5-8 1.4Z"/><path d="M12 6.4v13M6.8 8.5c1.2-.1 2.2.1 3.1.6M17.2 8.5c-1.2-.1-2.2.1-3.1.6M6.8 11.5c1.2-.1 2.2.1 3.1.6M17.2 11.5c-1.2-.1-2.2.1-3.1.6"/></svg>',
    description: "Study Quranic Arabic language lessons in Bangla, with structured classes by Professor Mokhter Ahmad.",
    file: "../assets/arabic/language-course.json",
    emptyMessage: "No videos have been added to this track yet."
  },
  {
    id: "reading",
    title: "Learning Arabic Reading",
    shortTitle: "Arabic Reading",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="2.6"/><path d="M5 19c.8-3.1 3.1-4.8 7-4.8s6.2 1.7 7 4.8"/><path d="M3.5 9.3a5.5 5.5 0 0 0 0 5.4M20.5 9.3a5.5 5.5 0 0 1 0 5.4"/></svg>',
    description: "Learn Arabic letters, articulation and Quran recitation step by step, with explanations in Bangla.",
    file: "../assets/arabic/reading-course.json",
    emptyMessage: "Reading playlists are being prepared. Add playlist and video details to assets/arabic/reading-course.json to publish this track."
  },
];

const state = { data: new Map(), track: tracks[0], playlistIndex: 0, videoIndex: -1 };
const $ = selector => document.querySelector(selector);
const trackList = $("#track-list");
const playlistList = $("#playlist-list");
const videoList = $("#video-list");

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
function allPlaylists(track) {
  return (state.data.get(track.id)?.lessons ?? []).flatMap(lesson => lesson.playlist ?? []).filter(Boolean);
}
function allVideos(playlist) {
  return playlist?.videos ?? [];
}
function formatDuration(seconds) {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) <= 0) return "—";
  const total = Math.floor(Number(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}:${String(remainder).padStart(2, "0")}`;
}
function titleFor(video, index) {
  return safeText(video?.title, `Lesson ${String(video?.number ?? index + 1).padStart(2, "0")}`);
}
function playlistDuration(playlist) {
  return (allVideos(playlist).reduce((sum, video) => sum + (Number(video.duration) || 0), 0) / 60);
}
function formatPlaylistDuration(minutes) {
  if (!minutes) return "Video durations unavailable";
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return hours ? `${hours}h ${rest}m` : `${rest}m`;
}
function renderTracks() {
  trackList.innerHTML = tracks.map(track => {
    const playlists = allPlaylists(track);
    const count = playlists.reduce((sum, playlist) => sum + allVideos(playlist).length, 0);
    return `<button class="track-card ${track.id === state.track.id ? "selected" : ""}" data-track="${track.id}" type="button" aria-pressed="${track.id === state.track.id}">
      <span class="track-top"><span class="track-icon" aria-hidden="true">${track.icon}</span><span class="track-main"><strong>${track.title}</strong><small>${playlists.length} Playlist${playlists.length === 1 ? "" : "s"} · ${count} Video${count === 1 ? "" : "s"}</small></span><span class="track-badge">${track.id === state.track.id ? "Selected" : "Explore"}</span></span>
      <p>${track.description}</p>
    </button>`;
  }).join("");
  trackList.querySelectorAll("[data-track]").forEach(button => button.addEventListener("click", () => selectTrack(button.dataset.track)));
}
function renderPlaylists() {
  const playlists = allPlaylists(state.track);
  $("#playlist-heading").textContent = `${state.track.shortTitle} — Playlists`;
  if (!playlists.length) {
    playlistList.innerHTML = `<p class="empty-state">${state.track.emptyMessage}</p>`;
    videoList.innerHTML = `<p class="empty-state">${state.track.emptyMessage}</p>`;
    $("#queue-status").textContent = "Coming soon";
    resetPlayer();
    return;
  }
  state.playlistIndex = Math.min(state.playlistIndex, playlists.length - 1);
  playlistList.innerHTML = playlists.map((playlist, index) => {
    const count = allVideos(playlist).length;
    const title = safeText(playlist.playlistTitle, `Playlist ${index + 1}`);
    return `<button class="playlist-option ${index === state.playlistIndex ? "selected" : ""}" type="button" data-playlist="${index}" aria-pressed="${index === state.playlistIndex}">
      <span class="playlist-copy"><strong>${index + 1}. ${title}</strong><small>${count} videos · ${formatPlaylistDuration(playlistDuration(playlist))}${playlist.author ? ` · ${playlist.author}` : ""}</small></span><span class="playlist-mark" aria-hidden="true">${index === state.playlistIndex ? "✓" : "☷"}</span>
    </button>`;
  }).join("");
  playlistList.querySelectorAll("[data-playlist]").forEach(button => button.addEventListener("click", () => {
    state.playlistIndex = Number(button.dataset.playlist);
    state.videoIndex = -1;
    renderPlaylists();
  }));
  renderVideos();
}
function renderVideos() {
  const playlist = allPlaylists(state.track)[state.playlistIndex];
  const videos = allVideos(playlist);
  if (!videos.length) {
    videoList.innerHTML = `<p class="empty-state">${state.track.emptyMessage}</p>`;
    $("#queue-status").textContent = "No videos yet";
    return;
  }
  $("#queue-status").textContent = state.videoIndex < 0 ? "Select to watch" : `Playing ${state.videoIndex + 1} of ${videos.length}`;
  videoList.innerHTML = videos.map((video, index) => `<button class="video-row ${index === state.videoIndex ? "selected" : ""}" type="button" data-video="${index}" aria-pressed="${index === state.videoIndex}">
    <span>${index === state.videoIndex ? "▶" : "▷"}</span><strong>${titleFor(video, index)}</strong><small>${formatDuration(video.duration)}</small>
  </button>`).join("");
  videoList.querySelectorAll("[data-video]").forEach(button => button.addEventListener("click", () => playVideo(Number(button.dataset.video))));
}
function resetPlayer() {
  $("#lesson-player").innerHTML = '<div class="player-placeholder"><span lang="ar" dir="rtl">بِسْمِ اللَّهِ</span><button type="button" id="placeholder-play" aria-label="Play selected lesson">▶</button><small>Select a video lesson to begin</small></div>';
  $("#placeholder-play")?.addEventListener("click", () => {
    const videos = allVideos(allPlaylists(state.track)[state.playlistIndex]);
    if (videos.length) playVideo(0);
  });
  $("#lesson-title").textContent = "Choose a lesson to begin";
  $("#lesson-caption").textContent = "Select a playlist and video to start learning.";
  $("#lesson-playlist-label").textContent = state.track.shortTitle;
}
function playVideo(index) {
  const playlist = allPlaylists(state.track)[state.playlistIndex];
  const video = allVideos(playlist)[index];
  if (!video) return;
  state.videoIndex = index;
  const videoId = safeText(video.video_id);
  if (videoId) {
    $("#lesson-player").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&iv_load_policy=3" title="${titleFor(video, index).replace(/[&<>\"]/g, "")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  } else {
    $("#lesson-player").innerHTML = '<div class="player-placeholder"><span lang="ar" dir="rtl">بِسْمِ اللَّهِ</span><small>Video link has not been added yet</small></div>';
  }
  $("#lesson-title").textContent = titleFor(video, index);
  $("#lesson-caption").textContent = `${safeText(playlist.playlistTitle, state.track.shortTitle)}${playlist.author ? ` · ${playlist.author}` : ""}`;
  $("#lesson-playlist-label").textContent = safeText(playlist.playlistTitle, state.track.shortTitle);
  renderVideos();
}
function selectTrack(id) {
  const track = tracks.find(item => item.id === id);
  if (!track) return;
  state.track = track;
  state.playlistIndex = 0;
  state.videoIndex = -1;
  renderTracks();
  renderPlaylists();
}
async function init() {
  loadLearningPath();
  const results = await Promise.allSettled(tracks.map(async track => {
    const response = await fetch(track.file);
    if (!response.ok) throw new Error(`${track.file}: ${response.status}`);
    state.data.set(track.id, await response.json());
  }));
  results.forEach((result, index) => {
    if (result.status === "rejected") console.error(`Could not load ${tracks[index].file}`, result.reason);
  });
  const playlistCount = tracks.reduce((sum, track) => sum + allPlaylists(track).length, 0);
  const videoCount = tracks.reduce((sum, track) => sum + allPlaylists(track).reduce((count, playlist) => count + allVideos(playlist).length, 0), 0);
  $("#course-summary").textContent = `${tracks.length} Learning Tracks · ${playlistCount} Playlists · ${videoCount} Video Lessons`;
  renderTracks();
  renderPlaylists();
}

async function loadLearningPath() {
  try {
    const response = await fetch("../assets/arabic/learning-path.json");
    if (!response.ok) throw new Error(`Learning path request failed (${response.status})`);
    const learningPath = await response.json();
    const steps = learningPath.steps ?? [];
    const readingStep = steps.find(step => step.id === "reading");
    const grammarStep = steps.find(step => step.id === "grammar");
    $("#path-eyebrow").textContent = safeText(learningPath.eyebrow, "BEGIN YOUR JOURNEY");
    $("#verse-reference").textContent = safeText(learningPath.reference);
    $("#verse-arabic").textContent = safeText(learningPath.verse?.text_ar);
    $("#verse-translation").textContent = `“${safeText(learningPath.verse?.translation)}”`;
    $("#path-step-reading").textContent = safeText(readingStep?.label);
    $("#path-step-grammar").textContent = safeText(grammarStep?.label);
  } catch (error) {
    console.error("Could not load the Arabic learning path", error);
  }
}
init();
