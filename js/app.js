const subjectList = document.querySelector("#subject-list");
const videoList = document.querySelector("#video-list");
const courseCache = new Map();
let courseIndex = [];
let currentSubject = null;
let currentCourse = null;
let activeSequence = [];
let activeSequenceIndex = 0;
let activeSequenceList = null;
let activeSequencePlaylist = null;
const LAST_LESSON_KEY = "eduforfree.lastLesson";

const subjectIcons = {
  "general-mathematics": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 11h2m4 0h2M8 15h2m4 0h2M8 18h2m4 0h2"/></svg>',
  "higher-mathematics": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5h10l-7 7 7 7H7"/></svg>',
  physics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.8 5.7 13h5.1l-.4 8.2L18.3 11h-5.1z"/></svg>',
  chemistry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.2L4.6 18a2 2 0 0 0 1.7 3h11.4a2 2 0 0 0 1.7-3L14 9.2V3"/><path d="M7.4 16h9.2"/></svg>',
  biology: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 4.5C12 4.4 6.1 7.7 6.1 13a5.3 5.3 0 0 0 5.2 5.4c5.4 0 8.2-6.2 8.2-13.9Z"/><path d="M4 20c3-5 7.4-8.2 12.2-10.7"/></svg>'
};

const shortSubjectNames = {
  "general-mathematics": "General Math",
  "higher-mathematics": "Higher Math"
};

const page = document.body.dataset.page;

function subjectLabel(subject) {
  return shortSubjectNames[subject.id] ?? subject.name_en;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
  return response.json();
}

async function loadCourse(subject) {
  if (courseCache.has(subject.id)) return courseCache.get(subject.id);
  const course = await fetchJson(`../assets/ssc/${subject.data_file}`);
  const chapters = await Promise.all(course.chapters.map(chapter =>
    fetchJson(`../assets/ssc/subjects/${subject.id}/${chapter.file}`)
  ));
  const loadedCourse = { ...course, chapters };
  courseCache.set(subject.id, loadedCourse);
  return loadedCourse;
}

function renderSubjects() {
  if (page === "home") {
    subjectList.innerHTML = courseIndex.map(subject => `
      <a class="subject-item home-subject-card" href="study.html?subject=${encodeURIComponent(subject.id)}" data-subject="${subject.id}">
        <span class="subject-icon" aria-hidden="true">${subjectIcons[subject.id] ?? "•"}</span>
        <span class="home-card-copy"><span class="subject-en">${subjectLabel(subject)}</span><span class="subject-meta">${subject.chapterCount} Chapters · ${subject.playlistCount ? `${subject.playlistCount} Playlists` : "Playlists being added"}</span><span class="subject-summary">${subject.videoCount ? `${subject.videoCount} video lessons available` : "Video lessons are being added"}</span><span class="subject-badges"><span>${subject.chapterCount} Chapters</span><span>${subject.videoCount ? `${subject.videoCount} Videos` : "Content underway"}</span></span></span>
        <span class="subject-arrow" aria-hidden="true">→</span>
      </a>`).join("");
    return;
  }

  subjectList.innerHTML = courseIndex.map(subject => `
    <button class="subject-pill ${subject.id === currentSubject?.id ? "active" : ""}" data-subject="${subject.id}" type="button" aria-pressed="${subject.id === currentSubject?.id}">${subjectLabel(subject)}</button>`).join("");
  subjectList.querySelectorAll(".subject-pill").forEach(button => {
    button.addEventListener("click", async () => {
      const subject = courseIndex.find(item => item.id === button.dataset.subject);
      if (subject) {
        const url = new URL(window.location.href);
        url.searchParams.set("subject", subject.id);
        history.replaceState({}, "", url);
        await selectSubject(subject);
      }
    });
  });
}

async function selectSubject(subject) {
  currentSubject = subject;
  renderSubjects();
  document.querySelector("#mobile-subject-title")?.replaceChildren(document.createTextNode(subjectLabel(subject) + " · SSC"));
  document.querySelector("#queue-title").textContent = `Loading ${subject.name_en} chapters…`;
  document.querySelector("#queue-count").textContent = "LOADING";
  videoList.innerHTML = '<div class="empty-queue">Loading chapters…</div>';
  resetPlayer();

  try {
    currentCourse = await loadCourse(subject);
    renderCoursePlaylist();
    const title = document.querySelector("#lesson-title");
    if (title) title.textContent = `${subjectLabel(subject)} · SSC`;
    const subjectChip = document.querySelector("#current-subject-chip");
    if (subjectChip) subjectChip.textContent = subjectLabel(subject);
    const breadcrumb = document.querySelector("#lesson-breadcrumb");
    if (breadcrumb) breadcrumb.textContent = `${subject.name_en.toUpperCase()} · CHOOSE A CHAPTER`;
    setLessonChip("current-chapter-chip", "Choose a chapter");
    setLessonChip("current-playlist-chip", "Choose a playlist");
  } catch (error) {
    console.error(error);
    document.querySelector("#queue-title").textContent = "Subject chapters unavailable";
    document.querySelector("#queue-count").textContent = "ERROR";
    videoList.innerHTML = '<div class="empty-queue">Could not load this subject’s JSON file. Open the site through an HTTP server and check the asset file.</div>';
  }
}

function renderCoursePlaylist() {
  const chapters = currentCourse?.chapters ?? [];
  document.querySelector("#queue-title").textContent = `${subjectLabel(currentSubject)} · ${chapters.length} chapters`;
  document.querySelector("#queue-count").textContent = `${chapters.length} CHAPTERS`;
  videoList.innerHTML = chapters.map(chapter => `
    <div class="chapter-group" data-chapter-group="${chapter.id}">
      <button class="chapter-row" type="button" data-chapter="${chapter.id}" aria-expanded="false">
        <span class="chapter-index">${String(chapter.number).padStart(2, "0")}</span>
        <span class="chapter-info"><span class="chapter-name chapter-bn">${chapter.name_bn}</span><span class="chapter-sub chapter-en">${chapter.name_en}</span><span class="chapter-stats">${chapterStats(chapter)}</span></span>
        <span class="chapter-chevron">›</span>
      </button>
      <div class="chapter-videos" hidden></div>
    </div>`).join("");

  videoList.querySelectorAll(".chapter-row").forEach(button => {
    button.addEventListener("click", () => toggleChapter(button.dataset.chapter));
  });
}

function chapterStats(chapter) {
  const playlists = chapter.playlists ?? [];
  const count = playlists.reduce((sum, playlist) => sum + (playlist.videos?.length ?? 0), chapter.videos?.length ?? 0);
  const playlistText = `${playlists.length} playlist${playlists.length === 1 ? "" : "s"}`;
  return `${playlists.length ? playlistText : "Direct videos"} · ${count} video${count === 1 ? "" : "s"}`;
}

function setLessonChip(id, text) {
  const chip = document.querySelector(`#${id}`);
  if (chip) chip.textContent = text;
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
  group.classList.toggle("open", willOpen);
  panel.hidden = !willOpen;
  if (!willOpen) return;

  videoList.querySelectorAll(".chapter-group").forEach(item => {
    if (item === group) return;
    item.querySelector(".chapter-row").setAttribute("aria-expanded", "false");
    item.querySelector(".chapter-row").classList.remove("active");
    item.classList.remove("open");
    item.querySelector(".chapter-videos").hidden = true;
  });

  document.querySelector("#queue-title").textContent = `Chapter ${String(chapter.number).padStart(2, "0")} · ${chapter.name_en}`;
  document.querySelector("#lesson-title")?.replaceChildren(document.createTextNode(chapter.name_en));
  setLessonChip("current-chapter-chip", `Ch. ${String(chapter.number).padStart(2, "0")}: ${chapter.name_en}`);
  setLessonChip("current-playlist-chip", "Choose a playlist");
  const breadcrumb = document.querySelector("#lesson-breadcrumb");
  if (breadcrumb) breadcrumb.textContent = `${currentSubject.name_en.toUpperCase()} · CHAPTER ${String(chapter.number).padStart(2, "0")}`;
  const playlists = chapter.playlists ?? [];
  const videos = chapter.videos ?? [];
  const itemCount = playlists.length + videos.length;
  document.querySelector("#queue-count").textContent = `${playlists.length} PLAYLIST${playlists.length === 1 ? "" : "S"}${videos.length ? ` · ${videos.length} VIDEOS` : ""}`;
  if (itemCount) {
    panel.innerHTML = [
      playlists.length > 1 ? `
      <label class="playlist-picker-label" for="playlist-picker-${chapter.id}">CHOOSE A PLAYLIST</label>
      <select class="playlist-picker" id="playlist-picker-${chapter.id}">
        <option value="">Select a teacher or playlist</option>
        ${playlists.map((playlist, index) => `<option value="${index}">${playlist.title_en || playlist.title_bn || `Playlist ${index + 1}`} · ${playlist.videos?.length ?? 0} videos${playlist.teacher ? ` — ${playlist.teacher}` : ""}</option>`).join("")}
      </select>
      <p class="playlist-order-note">Choose a playlist to see its videos in order.</p>
      <div class="playlist-video-list"><div class="chapter-empty">Select a playlist to load its videos.</div></div>` : playlists.length === 1 ? `
      <div class="single-playlist-label">${playlists[0].title_en || playlists[0].title_bn || "YouTube playlist"}<small>${playlists[0].teacher || ""}</small></div>
      <div class="playlist-video-list"><div class="chapter-empty">Loading playlist videos…</div></div>` : "",
      ...videos.map((video, index) => `
      <button class="video-item" type="button" data-video="${index}">
        <span class="video-play">${String(index + 1).padStart(2, "0")}</span>
        <span><strong>${video.title_bn || video.title_en || `Video ${index + 1}`}</strong><small>${video.teacher || (video.title_en && video.title_bn ? video.title_en : `Video ${index + 1}`)}</small></span>
      </button>`)
    ].join("");
    const picker = panel.querySelector(".playlist-picker");
    picker?.addEventListener("change", () => {
      if (!picker.value) return;
      loadPlaylist(chapter, playlists[Number(picker.value)], panel.querySelector(".playlist-video-list"));
    });
    if (playlists.length === 1) {
      loadPlaylist(chapter, playlists[0], panel.querySelector(".playlist-video-list"));
    }
    panel.querySelectorAll(".video-item").forEach(button => {
      button.addEventListener("click", () => playVideo(chapter, videos[Number(button.dataset.video)], button, videos, null, Number(button.dataset.video)));
    });
  } else {
    panel.innerHTML = '<div class="chapter-empty">Videos for this chapter have not been added yet.</div>';
  }
}

function resetPlayer() {
  activeSequence = [];
  activeSequenceList = null;
  activeSequencePlaylist = null;
  document.querySelector("#video-frame").innerHTML = '<div class="video-placeholder"><div class="play-symbol">▶</div><span>YOUR VIDEO LESSON</span><b id="video-placeholder-title">Choose a lesson to begin</b><small>YouTube lessons will play here</small></div>';
  document.querySelector("#video-caption").textContent = "Choose a chapter and video from the playlist to begin.";
  setLessonChip("current-chapter-chip", "Choose a chapter");
  setLessonChip("current-playlist-chip", "Choose a playlist");
  updateLessonControls();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function renderPlaylistVideos(chapter, playlist, listElement) {
  const videos = playlist.videos ?? [];
  if (!videos.length) {
    listElement.innerHTML = '<div class="chapter-empty">No video links have been added to this playlist yet.</div>';
    return;
  }
  listElement.innerHTML = videos.map((video, index) => `
    <button class="video-item playlist-video-item" type="button" data-playlist-video="${index}">
      <span class="video-play">▶</span>
      <span><strong>${escapeHtml(video.title_en || video.title_bn || `Video ${index + 1}`)}</strong><small>Video ${String(index + 1).padStart(2, "0")}${playlist.teacher ? ` · ${escapeHtml(playlist.teacher)}` : ""}</small></span>
    </button>`).join("");
  listElement.querySelectorAll(".playlist-video-item").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.playlistVideo);
      playVideo(chapter, videos[index], button, videos, playlist.source_playlist_id, index, playlist);
    });
  });
  document.querySelector("#queue-count").textContent = `${videos.length} VIDEOS · IN ORDER`;
}

function loadPlaylist(chapter, playlist, listElement) {
  setLessonChip("current-playlist-chip", playlist.title_en || playlist.title_bn || "Playlist");
  renderPlaylistVideos(chapter, playlist, listElement);
}

function playVideo(chapter, video, button, sequence = null, sourcePlaylistId = null, sequenceIndex = 0, playlist = null) {
  const videoId = video.youtube_video_id;
  const title = video.title_en || video.title_bn || `Video ${video.number ?? ""}`;
  if (!videoId) {
    button.classList.add("active");
    document.querySelector("#queue-count").textContent = "LINK NEEDED";
    document.querySelector("#video-caption").textContent = `Add a YouTube video ID for “${title}” in ${currentSubject.name_en}.`;
    return;
  }

  const activeList = button.closest(".playlist-video-list") || button.closest(".chapter-videos") || videoList;
  activeList.querySelectorAll(".video-item").forEach(item => item.classList.toggle("active", item === button));
  activeSequence = sequence ?? [video];
  activeSequenceIndex = sequenceIndex;
  activeSequenceList = activeList;
  activeSequencePlaylist = playlist;
  updateLessonControls();
  let queueParams = "";
  if (sourcePlaylistId) {
    queueParams = `&list=${encodeURIComponent(sourcePlaylistId)}&index=${sequenceIndex + 1}`;
  } else if (sequence?.length > 1) {
    const ids = sequence.map(item => item.youtube_video_id).join(",");
    queueParams = `&playlist=${encodeURIComponent(ids)}`;
  }
  document.querySelector("#video-frame").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1${queueParams}" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  document.querySelector("#video-caption").textContent = `${currentSubject.name_en} / Chapter ${chapter.number}: ${chapter.name_en} / ${title}`;
  const lessonTitle = document.querySelector("#lesson-title");
  if (lessonTitle) lessonTitle.textContent = title;
  setLessonChip("current-subject-chip", subjectLabel(currentSubject));
  setLessonChip("current-chapter-chip", `Ch. ${String(chapter.number).padStart(2, "0")}: ${chapter.name_en}`);
  setLessonChip("current-playlist-chip", playlist?.title_en || playlist?.title_bn || "Direct chapter videos");
  const breadcrumb = document.querySelector("#lesson-breadcrumb");
  if (breadcrumb) breadcrumb.textContent = `${currentSubject.name_en.toUpperCase()} · CHAPTER ${String(chapter.number).padStart(2, "0")}`;
  try {
    localStorage.setItem(LAST_LESSON_KEY, JSON.stringify({
      subjectId: currentSubject.id,
      chapterId: chapter.id,
      chapterNumber: chapter.number,
      chapterName: chapter.name_en,
      videoId,
      videoTitle: title,
      playlistIndex: currentCourse.chapters.find(item => item.id === chapter.id)?.playlists?.findIndex(item => item === playlist) ?? -1,
      playlistTitle: playlist?.title_en || playlist?.title_bn || "Direct chapter videos",
      teacher: playlist?.teacher ?? "",
      videoIndex: sequenceIndex,
      videoCount: activeSequence.length,
      playedAt: Date.now()
    }));
  } catch (error) {
    console.warn("Could not save recent lesson", error);
  }
}

function updateLessonControls() {
  const previous = document.querySelector('[data-control="previous"]');
  const next = document.querySelector('[data-control="next"]');
  if (previous) previous.disabled = activeSequenceIndex <= 0 || !activeSequence.length;
  if (next) next.disabled = activeSequenceIndex >= activeSequence.length - 1 || !activeSequence.length;
}

function playAdjacentVideo(offset) {
  const nextIndex = activeSequenceIndex + offset;
  if (!activeSequenceList || nextIndex < 0 || nextIndex >= activeSequence.length) return;
  const selector = activeSequencePlaylist ? `[data-playlist-video="${nextIndex}"]` : `[data-video="${nextIndex}"]`;
  const button = activeSequenceList.querySelector(selector);
  if (button) button.click();
}

function renderContinueCard() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(LAST_LESSON_KEY) || "null"); } catch { saved = null; }
  if (!saved) return;
  const subject = courseIndex.find(item => item.id === saved.subjectId);
  if (!subject) return;
  const title = document.querySelector("#continue-title");
  const detail = document.querySelector("#continue-detail");
  const link = document.querySelector("#resume-link");
  if (!title || !detail || !link) return;
  const time = document.querySelector("#continue-time");
  const icon = document.querySelector("#continue-icon");
  if (time) time.textContent = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(saved.playedAt));
  if (icon) icon.innerHTML = subjectIcons[subject.id] ?? "▶";
  title.textContent = `${subjectLabel(subject)} · Ch. ${String(saved.chapterNumber).padStart(2, "0")}: ${saved.chapterName}`;
  detail.textContent = `${saved.playlistTitle}${saved.teacher ? ` · ${saved.teacher}` : ""} · Video ${saved.videoIndex + 1} of ${saved.videoCount}`;
  link.href = `study.html?subject=${encodeURIComponent(saved.subjectId)}&resume=1`;
  link.innerHTML = `Resume ${subjectLabel(subject)} lesson <span aria-hidden="true">→</span>`;
  const fill = document.querySelector("#resume-progress-fill");
  if (fill) fill.style.width = `${Math.max(5, Math.round(((saved.videoIndex + 1) / Math.max(saved.videoCount, 1)) * 100))}%`;
}

function restoreLastLesson() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("resume")) return;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(LAST_LESSON_KEY) || "null"); } catch { saved = null; }
  if (!saved || saved.subjectId !== currentSubject?.id) return;
  const chapter = currentCourse?.chapters.find(item => item.id === saved.chapterId);
  if (!chapter) return;
  toggleChapter(chapter.id);
  const group = videoList.querySelector(`[data-chapter-group="${chapter.id}"]`);
  const panel = group?.querySelector(".chapter-videos");
  const playlistIndex = Number(saved.playlistIndex);
  if (playlistIndex >= 0 && chapter.playlists?.[playlistIndex]) {
    const picker = panel.querySelector(".playlist-picker");
    if (picker) {
      picker.value = String(playlistIndex);
      picker.dispatchEvent(new Event("change"));
    } else {
      loadPlaylist(chapter, chapter.playlists[playlistIndex], panel.querySelector(".playlist-video-list"));
    }
    const target = panel.querySelector(`[data-playlist-video="${saved.videoIndex}"]`);
    target?.click();
  } else {
    panel?.querySelector(`[data-video="${saved.videoIndex}"]`)?.click();
  }
}

async function init() {
  try {
    const ssc = await fetchJson("../assets/ssc/subjects.json");
    courseIndex = ssc.subjects;
    if (page === "home") {
      await Promise.all(courseIndex.map(async subject => {
        try {
          const course = await loadCourse(subject);
          subject.chapterCount = course.chapters.length;
          subject.playlistCount = course.chapters.reduce((sum, chapter) => sum + (chapter.playlists?.length ?? 0), 0);
          subject.videoCount = course.chapters.reduce((sum, chapter) => sum + (chapter.videos?.length ?? 0) + (chapter.playlists ?? []).reduce((count, playlist) => count + (playlist.videos?.length ?? 0), 0), 0);
        } catch {
          subject.chapterCount = "—";
          subject.playlistCount = 0;
          subject.videoCount = 0;
        }
      }));
      const totals = courseIndex.reduce((sum, subject) => ({
        chapters: sum.chapters + (Number(subject.chapterCount) || 0),
        playlists: sum.playlists + (subject.playlistCount || 0),
        videos: sum.videos + (subject.videoCount || 0)
      }), { chapters: 0, playlists: 0, videos: 0 });
      document.querySelector("#hero-stats").textContent = `${courseIndex.length} core subjects · ${totals.chapters} chapters · ${totals.playlists} playlists · ${totals.videos} videos`;
    }
    renderSubjects();
    if (page === "home") renderContinueCard();
    if (page === "study") {
      const subjectId = new URLSearchParams(window.location.search).get("subject");
      const subject = courseIndex.find(item => item.id === subjectId) ?? courseIndex[0];
      if (subject) {
        await selectSubject(subject);
        restoreLastLesson();
      }
    }
  } catch (error) {
    console.error(error);
    const queueTitle = document.querySelector("#queue-title");
    if (queueTitle) queueTitle.textContent = "Course data unavailable";
    if (videoList) videoList.innerHTML = '<div class="empty-queue">Course data failed to load. Open the site through an HTTP server (not file://).</div>';
  }
}

document.querySelector('[data-control="previous"]')?.addEventListener("click", () => playAdjacentVideo(-1));
document.querySelector('[data-control="next"]')?.addEventListener("click", () => playAdjacentVideo(1));

init();
