function extractYouTubeId(url) {
  if (!url) return "";
  const trimmed = String(url).trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match && match[1]) return match[1];
  }
  return "";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderVideosGrid(selectedSubject = "ALL") {
  const grid = document.getElementById("videosGrid");
  if (!grid) return;

  const videos = getStorageData(PLATFORM_CONFIG.storageKeys.videos, []);
  const filtered =
    selectedSubject === "ALL"
      ? videos
      : videos.filter((v) => v.subject === selectedSubject);

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color: var(--muted);">لا توجد فيديوهات أو مراجعات مضافة لهذه المادة حالياً.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((vid) => {
      const ytId = extractYouTubeId(vid.youtubeUrl);
      const thumb = ytId
        ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
        : "";

      return `
        <div class="card" style="margin-bottom: 0; box-shadow: none; background: var(--surface-alt);">
          ${
            thumb
              ? `<img src="${thumb}" alt="${escapeHtml(vid.title)}" style="width: 100%; height: 155px; object-fit: cover; border-radius: 10px; margin-bottom: 10px;" />`
              : ""
          }
          <span class="subject-chip">${escapeHtml(vid.subject)}</span>
          <h3 style="font-size: 1rem; margin-bottom: 6px;">${escapeHtml(vid.title)}</h3>
          <p style="color: var(--muted); font-size: 0.86rem; margin-bottom: 12px;">
            ${escapeHtml(vid.notes || "مراجعة / حل نموذج على المنهج")}
          </p>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            onclick="openVideoModal('${escapeHtml(vid.id)}')"
          >
            مشاهدة الفيديو
          </button>
        </div>
      `;
    })
    .join("");
}

function openVideoModal(videoId) {
  const videos = getStorageData(PLATFORM_CONFIG.storageKeys.videos, []);
  const vid = videos.find((v) => v.id === videoId);
  if (!vid) return;

  const ytId = extractYouTubeId(vid.youtubeUrl);
  if (!ytId) {
    alert("رابط فيديو اليوتيوب غير صالح.");
    return;
  }

  document.getElementById("modalVideoTitle").textContent = vid.title;
  document.getElementById("modalVideoNotes").textContent = vid.notes || "";
  document.getElementById("youtubePlayerFrame").src =
    `https://www.youtube.com/embed/${ytId}?rel=0`;
  document.getElementById("videoModal").style.display = "flex";
}

function closeVideoModal() {
  const frame = document.getElementById("youtubePlayerFrame");
  if (frame) frame.src = "";
  const modal = document.getElementById("videoModal");
  if (modal) modal.style.display = "none";
}
