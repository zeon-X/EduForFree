const subjectList = document.querySelector("#subject-list");
const videoList = document.querySelector("#video-list");
const courseCache = new Map();
let courseIndex = [];
let currentSubject = null;
let currentCourse = null;
let currentYoutubePlayer = null;
let youtubeApiPromise = null;
let currentPlaylistVideos = [];

const subjectIcons = {
  "general-mathematics": "＋",
  "higher-mathematics": "∑",
  physics: "◉",
  chemistry: "⚗",
  biology: "✿"
};

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
  return response.json();
}

async function loadCourse(subject) {
  if (courseCache.has(subject.id)) return courseCache.get(subject.id);
  const course = await fetchJson(`assets/ssc/${subject.data_file}`);
  courseCache.set(subject.id, course);
  return course;
}

function renderSubjects() {
  subjectList.innerHTML = courseIndex.map(subject => `
    <button class="subject-item ${subject.id === currentSubject?.id ? "active" : ""}" data-subject="${subject.id}">
      <span class="subject-icon">${subjectIcons[subject.id] ?? "•"}</span>
      <span class="subject-name"><span class="subject-en">${subject.name_en}</span><span class="subject-bn">${subject.name_bn}</span></span>
      <span class="subject-arrow">›</span>
    </button>`).join("");

  subjectList.querySelectorAll(".subject-item").forEach(button => {
    button.addEventListener("click", async () => {
      const subject = courseIndex.find(item => item.id === button.dataset.subject);
      if (subject) await selectSubject(subject);
    });
  });
}

async function selectSubject(subject) {
  currentSubject = subject;
  renderSubjects();
  document.querySelector("#queue-title").textContent = `Loading ${subject.name_en}…`;
  document.querySelector("#queue-count").textContent = "LOADING";
  videoList.innerHTML = '<div class="empty-queue">Loading chapters…</div>';
  resetPlayer();

  try {
    currentCourse = await loadCourse(subject);
    renderCoursePlaylist();
  } catch (error) {
    console.error(error);
    document.querySelector("#queue-title").textContent = "Playlist unavailable";
    document.querySelector("#queue-count").textContent = "ERROR";
    videoList.innerHTML = '<div class="empty-queue">Could not load this subject’s JSON file. Open the site through an HTTP server and check the asset file.</div>';
  }
}

function renderCoursePlaylist() {
  const chapters = currentCourse?.chapters ?? [];
  document.querySelector("#queue-title").textContent = `${currentSubject.name_en} Chapters`;
  document.querySelector("#queue-count").textContent = `${chapters.length} CHAPTERS`;
  videoList.innerHTML = chapters.map(chapter => `
    <div class="chapter-group" data-chapter-group="${chapter.id}">
      <button class="chapter-row" type="button" data-chapter="${chapter.id}" aria-expanded="false">
        <span class="chapter-index">${String(chapter.number).padStart(2, "0")}</span>
        <span class="chapter-info"><span class="chapter-name chapter-bn">${chapter.name_bn}</span><span class="chapter-sub chapter-en">${chapter.name_en}</span></span>
        <span class="chapter-chevron">›</span>
      </button>
      <div class="chapter-videos" hidden></div>
    </div>`).join("");

  videoList.querySelectorAll(".chapter-row").forEach(button => {
    button.addEventListener("click", () => toggleChapter(button.dataset.chapter));
  });
}

function toggleChapter(chapterId) {
  const chapter = currentCourse?.chapters.find(item => item.id === chapterId);
  const group = videoList.querySelector(`[data-chapter-group="${chapterId}"]`);
  if (!chapter || !group) return;

  const row = group.querySelector(".chapter-row");
  const panel = group.querySelector(".chapter-videos");
  const willOpen = row.getAttribute("aria-expanded") !== "true";
  row.setAttribute("aria-expanded", String(willOpen));
  row.classList.toggle("active", willOpen);
  panel.hidden = !willOpen;
  if (!willOpen) return;

  videoList.querySelectorAll(".chapter-group").forEach(item => {
    if (item === group) return;
    item.querySelector(".chapter-row").setAttribute("aria-expanded", "false");
    item.querySelector(".chapter-row").classList.remove("active");
    item.querySelector(".chapter-videos").hidden = true;
  });

  document.querySelector("#queue-title").textContent = `Chapter ${chapter.number}: ${chapter.name_en}`;
  const playlists = chapter.playlists ?? [];
  const videos = chapter.videos ?? [];
  const itemCount = playlists.length + videos.length;
  document.querySelector("#queue-count").textContent = `${playlists.length} PLAYLIST${playlists.length === 1 ? "" : "S"}${videos.length ? ` · ${videos.length} VIDEOS` : ""}`;
  if (itemCount) {
    panel.innerHTML = [
      playlists.length ? `
      <label class="playlist-picker-label" for="playlist-picker-${chapter.id}">CHOOSE A PLAYLIST</label>
      <select class="playlist-picker" id="playlist-picker-${chapter.id}">
        <option value="">Select a teacher or playlist</option>
        ${playlists.map((playlist, index) => `<option value="${index}">${playlist.title_en || playlist.title_bn || `Playlist ${index + 1}`} — ${playlist.teacher || "YouTube playlist"}</option>`).join("")}
      </select>
      <p class="playlist-order-note">Choose a playlist to see its videos in order.</p>
      <div class="playlist-video-list"><div class="chapter-empty">Select a playlist to load its videos.</div></div>` : "",
      ...videos.map((video, index) => `
      <button class="video-item" type="button" data-video="${index}">
        <span class="video-play">▶</span>
        <span><strong>${video.title_bn || video.title_en || `Video ${index + 1}`}</strong><small>${video.teacher || (video.title_en && video.title_bn ? video.title_en : video.youtube_playlist_id ? "YouTube playlist" : `Video ${index + 1}`)}</small></span>
      </button>`)
    ].join("");
    const picker = panel.querySelector(".playlist-picker");
    picker?.addEventListener("change", () => {
      if (!picker.value) return;
      loadPlaylist(chapter, playlists[Number(picker.value)], picker, panel.querySelector(".playlist-video-list"));
    });
    panel.querySelectorAll(".video-item").forEach(button => {
      button.addEventListener("click", () => playVideo(chapter, videos[Number(button.dataset.video)], button));
    });
  } else {
    panel.innerHTML = '<div class="chapter-empty">Videos for this chapter have not been added yet.</div>';
  }
}

function resetPlayer() {
  currentYoutubePlayer?.destroy?.();
  currentYoutubePlayer = null;
  currentPlaylistVideos = [];
  document.querySelector("#video-frame").innerHTML = '<div class="video-placeholder"><div class="play-symbol">▶</div><span>YOUR VIDEO LESSON</span><b id="video-placeholder-title">Choose a lesson to begin</b><small>YouTube lessons will play here</small></div>';
  document.querySelector("#video-caption").textContent = "Choose a chapter and video from the playlist to begin.";
}

function loadYoutubeIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => reject(new Error("YouTube player API could not be loaded."));
    document.head.append(script);
  });
  return youtubeApiPromise;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

async function fetchVideoTitle(videoId) {
  const videoUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`);
  if (!response.ok) throw new Error(`Could not load title for ${videoId}`);
  const metadata = await response.json();
  return metadata.title;
}

async function renderPlaylistVideos(chapter, playlist, ids, listElement) {
  if (!ids.length) {
    listElement.innerHTML = '<div class="chapter-empty">YouTube did not return any videos for this playlist.</div>';
    return;
  }

  listElement.innerHTML = '<div class="chapter-empty">Loading video titles…</div>';
  const videos = [];
  for (let start = 0; start < ids.length; start += 4) {
    const batch = ids.slice(start, start + 4);
    const titles = await Promise.all(batch.map(id => fetchVideoTitle(id).catch(() => null)));
    titles.forEach((title, offset) => videos.push({ id: batch[offset], title: title || `Video ${String(start + offset + 1).padStart(2, "0")}` }));
  }
  currentPlaylistVideos = videos;
  listElement.innerHTML = videos.map((video, index) => `
    <button class="video-item playlist-video-item" type="button" data-playlist-video="${index}">
      <span class="video-play">▶</span>
      <span><strong>${escapeHtml(video.title)}</strong><small>Video ${String(index + 1).padStart(2, "0")} · ${escapeHtml(playlist.teacher || "YouTube playlist")}</small></span>
    </button>`).join("");
  listElement.querySelectorAll(".playlist-video-item").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.playlistVideo);
      currentYoutubePlayer?.playVideoAt(index);
      listElement.querySelectorAll(".playlist-video-item").forEach(item => item.classList.toggle("active", item === button));
      document.querySelector("#video-caption").textContent = `${currentSubject.name_en} / Chapter ${chapter.number}: ${chapter.name_en} / ${currentPlaylistVideos[index].title}`;
    });
  });
  document.querySelector("#queue-count").textContent = `${videos.length} VIDEOS · IN ORDER`;
}

async function loadPlaylist(chapter, playlist, picker, listElement) {
  const playlistId = playlist.youtube_playlist_id;
  if (!playlistId) return;
  currentYoutubePlayer?.destroy?.();
  currentYoutubePlayer = null;
  currentPlaylistVideos = [];
  picker.disabled = true;
  listElement.innerHTML = '<div class="chapter-empty">Loading this playlist…</div>';
  document.querySelector("#video-caption").textContent = `${currentSubject.name_en} / Chapter ${chapter.number}: ${chapter.name_en} / ${playlist.title_en}`;

  try {
    const YT = await loadYoutubeIframeApi();
    document.querySelector("#video-frame").innerHTML = '<div id="youtube-player"></div>';
    currentYoutubePlayer = new YT.Player("youtube-player", {
      width: "100%",
      height: "100%",
      playerVars: { listType: "playlist", list: playlistId, autoplay: 0, playsinline: 1, rel: 0, origin: window.location.origin },
      events: {
        onReady(event) {
          event.target.setShuffle(false);
          event.target.cuePlaylist({ listType: "playlist", list: playlistId, index: 0 });
        },
        onStateChange(event) {
          if (currentYoutubePlayer !== event.target) return;
          if (event.data === YT.PlayerState.CUED && !currentPlaylistVideos.length) {
            const ids = event.target.getPlaylist() || [];
            renderPlaylistVideos(chapter, playlist, ids, listElement).catch(error => {
              console.error(error);
              listElement.innerHTML = '<div class="chapter-empty">Could not load this playlist’s video titles. You can still play videos from the YouTube controls.</div>';
            });
          }
          if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.CUED) {
            const index = event.target.getPlaylistIndex();
            const selected = listElement.querySelector(`[data-playlist-video="${index}"]`);
            if (selected) listElement.querySelectorAll(".playlist-video-item").forEach(item => item.classList.toggle("active", item === selected));
            if (currentPlaylistVideos[index]) document.querySelector("#video-caption").textContent = `${currentSubject.name_en} / Chapter ${chapter.number}: ${chapter.name_en} / ${currentPlaylistVideos[index].title}`;
          }
        }
      }
    });
  } catch (error) {
    console.error(error);
    listElement.innerHTML = '<div class="chapter-empty">Could not load this playlist. Check your connection and try again.</div>';
  } finally {
    picker.disabled = false;
  }
}

function playVideo(chapter, video, button) {
  const videoId = video.youtube_video_id;
  const title = video.title_en || video.title_bn || `Video ${video.number ?? ""}`;
  if (!videoId) {
    button.classList.add("active");
    document.querySelector("#queue-count").textContent = "LINK NEEDED";
    document.querySelector("#video-caption").textContent = `Add a YouTube video ID for “${title}” in ${currentSubject.name_en}.`;
    return;
  }

  videoList.querySelectorAll(".video-item").forEach(item => item.classList.toggle("active", item === button));
  videoList.querySelectorAll(".playlist-picker").forEach(picker => {
    if (picker !== button) picker.value = "";
  });
  button.classList?.add("active");
  currentYoutubePlayer?.destroy?.();
  currentYoutubePlayer = null;
  document.querySelector("#video-frame").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1" title="${title.replaceAll('"', "&quot;")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  document.querySelector("#video-caption").textContent = `${currentSubject.name_en} / Chapter ${chapter.number}: ${chapter.name_en} / ${title}`;
  document.querySelector("#player").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function init() {
  try {
    const ssc = await fetchJson("assets/ssc/subjects.json");
    courseIndex = ssc.subjects;
    document.querySelector("#course-title").textContent = `${ssc.name} courses`;
    renderSubjects();
  } catch (error) {
    console.error(error);
    document.querySelector("#queue-title").textContent = "Course data unavailable";
    videoList.innerHTML = '<div class="empty-queue">Course data failed to load. Open the site through an HTTP server (not file://).</div>';
  }
}

init();
