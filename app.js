// Complete inventory of the OS assignment folder
const FILES = [
  { id: 1, number: 1, type: "assignment", title: "Assignment 1", filename: "Assignment1.pdf", size: 11157 },
  { id: 2, number: 2, type: "assignment", title: "Assignment 2", filename: "Assignment2.pdf", size: 307550 },
  { id: 3, number: 3, type: "assignment", title: "Assignment 3", filename: "Assignment3.pdf", size: 485194 },
  { id: 4, number: 4, type: "assignment", title: "Assignment 4", filename: "Assignment4.pdf", size: 189358 },
  { id: 5, number: 5, type: "assignment", title: "Assignment 5", filename: "Assignment5.pdf", size: 221075 },
  { id: 6, number: 6, type: "assignment", title: "Assignment 6", filename: "Assignment6.pdf", size: 150150 },
  { id: 7, number: 6, type: "solution", title: "Assignment 6 Solutions", filename: "ASSIGNMENT_6 Solutions.pdf", size: 392189 },
  { id: 8, number: 7, type: "assignment", title: "Assignment 7", filename: "Assignment7 (1).pdf", size: 7519 },
  { id: 9, number: 7, type: "solution", title: "Assignment 7 Solutions", filename: "Assignmnet-7(Solutions).pdf", size: 418759 },
  { id: 10, number: 8, type: "assignment", title: "Assignment 8", filename: "Assignment8 (1).pdf", size: 86978 },
  { id: 11, number: 8, type: "solution", title: "Lab Assignment 8 Solutions", filename: "LAB_ASSIGNMENT_8 Solutions.pdf", size: 140425 },
  { id: 12, number: 9, type: "assignment", title: "Assignment 9", filename: "Assignment9 (1).pdf", size: 151748 },
  { id: 13, number: 9, type: "solution", title: "Assignment 9 Solutions", filename: "Assignment9 Solutions.pdf", size: 21926 },
  { id: 14, number: 10, type: "assignment", title: "Assignment 10", filename: "Assignment10 (1).pdf", size: 173100 },
  { id: 15, number: 10, type: "solution", title: "Assignment 10 Solutions", filename: "Assignment10 Solutions.pdf", size: 19758 },
  { id: 16, number: 11, type: "assignment", title: "Assignment 11", filename: "Assignment11 (1).pdf", size: 113573 },
];

const state = {
  search: "",
  filter: "all", // all | assignment | solution
  view: "grouped", // grouped | list
  selected: new Set(),
};

// DOM references
const contentArea = document.getElementById("content-area");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search");
const selectAllCheckbox = document.getElementById("select-all-checkbox");
const selectionBar = document.getElementById("selection-bar");
const selectionCountEl = document.getElementById("selection-count");
const selectionSizeEl = document.getElementById("selection-size");
const downloadSelectedBtn = document.getElementById("download-selected-btn");
const downloadSelectedLabel = document.getElementById("download-selected-label");
const clearSelectionBtn = document.getElementById("clear-selection-btn");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const themeToggleBtn = document.getElementById("theme-toggle");

// Modal references
const previewModal = document.getElementById("preview-modal");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalClose = document.getElementById("modal-close");
const modalTitle = document.getElementById("modal-title");
const modalFilename = document.getElementById("modal-filename");
const modalBadge = document.getElementById("modal-badge");
const modalIframe = document.getElementById("modal-iframe");
const modalDownload = document.getElementById("modal-download");
const modalOpenTab = document.getElementById("modal-open-tab");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3000);
}

function getFilteredFiles() {
  const query = state.search.trim().toLowerCase();
  return FILES.filter((file) => {
    if (state.filter !== "all" && file.type !== state.filter) return false;
    if (!query) return true;
    return (
      file.title.toLowerCase().includes(query) ||
      file.filename.toLowerCase().includes(query) ||
      `assignment ${file.number}`.includes(query)
    );
  });
}

function createFileRow(file) {
  const row = document.createElement("div");
  row.className = "file-row";

  const encodedUrl = encodeURI(file.filename);
  const isChecked = state.selected.has(file.id);
  const badgeClass = file.type === "solution" ? "badge-solution" : "badge-assignment";
  const badgeLabel = file.type === "solution" ? "Solution" : "Assignment";

  row.innerHTML = `
    <div class="file-left">
      <input type="checkbox" class="file-checkbox" data-id="${file.id}" ${isChecked ? "checked" : ""} aria-label="Select ${file.title}" />
      <div class="pdf-icon" aria-hidden="true">PDF</div>
      <div class="file-info">
        <button type="button" class="file-title-btn" data-preview-id="${file.id}">
          <span>${file.title}</span>
        </button>
        <div class="file-sub">
          <span class="badge ${badgeClass}">${badgeLabel}</span>
          <span class="filename-text" title="${file.filename}">${file.filename}</span>
          <span class="meta-dot">·</span>
          <span>${formatBytes(file.size)}</span>
        </div>
      </div>
    </div>
    <div class="file-actions">
      <button type="button" class="btn btn-secondary btn-sm" data-preview-id="${file.id}">Preview</button>
      <a href="${encodedUrl}" download="${file.filename}" class="btn btn-primary btn-sm">Download</a>
    </div>
  `;

  return row;
}

function render() {
  const filtered = getFilteredFiles();
  contentArea.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");

    if (state.view === "grouped") {
      const groups = new Map();
      for (const file of filtered) {
        if (!groups.has(file.number)) groups.set(file.number, []);
        groups.get(file.number).push(file);
      }

      for (const [num, items] of groups.entries()) {
        const card = document.createElement("article");
        card.className = "group-card";

        const totalSize = items.reduce((acc, item) => acc + item.size, 0);
        const header = document.createElement("div");
        header.className = "group-header";
        header.innerHTML = `
          <span>Assignment ${String(num).padStart(2, "0")}</span>
          <span class="group-meta">${items.length} ${items.length === 1 ? "file" : "files"} · ${formatBytes(totalSize)}</span>
        `;
        card.appendChild(header);

        for (const item of items) {
          card.appendChild(createFileRow(item));
        }
        contentArea.appendChild(card);
      }
    } else {
      const card = document.createElement("article");
      card.className = "group-card";
      for (const item of filtered) {
        card.appendChild(createFileRow(item));
      }
      contentArea.appendChild(card);
    }
  }

  updateSelectionUI(filtered);
}

function updateSelectionUI(filtered = getFilteredFiles()) {
  const count = state.selected.size;
  if (count > 0) {
    let totalBytes = 0;
    for (const file of FILES) {
      if (state.selected.has(file.id)) totalBytes += file.size;
    }
    selectionCountEl.textContent = count;
    selectionSizeEl.textContent = formatBytes(totalBytes);
    selectionBar.classList.remove("hidden");
  } else {
    selectionBar.classList.add("hidden");
  }

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((file) => state.selected.has(file.id));
  selectAllCheckbox.checked = allVisibleSelected;
  selectAllCheckbox.indeterminate =
    !allVisibleSelected && filtered.some((file) => state.selected.has(file.id));
}

function openPreview(fileId) {
  const file = FILES.find((f) => f.id === fileId);
  if (!file) return;

  const encodedUrl = encodeURI(file.filename);
  modalTitle.textContent = file.title;
  modalFilename.textContent = `${file.filename} (${formatBytes(file.size)})`;
  modalBadge.textContent = file.type === "solution" ? "Solution" : "Assignment";
  modalBadge.className = `badge ${file.type === "solution" ? "badge-solution" : "badge-assignment"}`;
  modalIframe.src = encodedUrl;
  modalDownload.href = encodedUrl;
  modalDownload.download = file.filename;
  modalOpenTab.href = encodedUrl;

  previewModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closePreview() {
  previewModal.classList.add("hidden");
  modalIframe.src = "about:blank";
  document.body.style.overflow = "";
}

async function downloadSelectedFiles() {
  const chosen = FILES.filter((f) => state.selected.has(f.id));
  if (chosen.length === 0) return;

  if (chosen.length === 1) {
    const file = chosen[0];
    const link = document.createElement("a");
    link.href = encodeURI(file.filename);
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  // Try creating a ZIP in-browser when JSZip is available over HTTP/HTTPS
  if (typeof window.JSZip !== "undefined" && window.location.protocol !== "file:") {
    downloadSelectedBtn.disabled = true;
    downloadSelectedLabel.textContent = "Zipping...";
    try {
      const zip = new window.JSZip();
      const folder = zip.folder("OS-Selected");
      await Promise.all(
        chosen.map(async (file) => {
          const response = await fetch(encodeURI(file.filename));
          if (!response.ok) throw new Error(`Failed to fetch ${file.filename}`);
          const blob = await response.blob();
          folder.file(file.filename, blob);
        })
      );
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = "OS-Selected-Assignments.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      showToast(`Downloaded ${chosen.length} files as ZIP`);
      return;
    } catch {
      // Fall back to sequential individual downloads
    } finally {
      downloadSelectedBtn.disabled = false;
      downloadSelectedLabel.textContent = "Download Selected";
    }
  }

  // Fallback for file:// or offline environments
  showToast(`Downloading ${chosen.length} files...`);
  chosen.forEach((file, index) => {
    setTimeout(() => {
      const link = document.createElement("a");
      link.href = encodeURI(file.filename);
      link.download = file.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, index * 250);
  });
}

// Theme initialization
function initTheme() {
  const saved = localStorage.getItem("os-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (saved === "dark" || (!saved && prefersDark)) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

themeToggleBtn.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("os-theme", "light");
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("os-theme", "dark");
  }
});

// Event Listeners
searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  clearSearchBtn.classList.toggle("hidden", !state.search);
  render();
});

clearSearchBtn.addEventListener("click", () => {
  state.search = "";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  searchInput.focus();
  render();
});

resetFiltersBtn.addEventListener("click", () => {
  state.search = "";
  state.filter = "all";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  document.querySelectorAll(".pill").forEach((p) => {
    const active = p.dataset.filter === "all";
    p.classList.toggle("active", active);
    p.setAttribute("aria-selected", String(active));
  });
  render();
});

document.querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    state.filter = pill.dataset.filter;
    document.querySelectorAll(".pill").forEach((p) => {
      const active = p === pill;
      p.classList.toggle("active", active);
      p.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.view = btn.dataset.view;
    document.querySelectorAll(".view-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    render();
  });
});

selectAllCheckbox.addEventListener("change", (e) => {
  const filtered = getFilteredFiles();
  if (e.target.checked) {
    filtered.forEach((f) => state.selected.add(f.id));
  } else {
    filtered.forEach((f) => state.selected.delete(f.id));
  }
  render();
});

contentArea.addEventListener("change", (e) => {
  if (!e.target.classList.contains("file-checkbox")) return;
  const id = Number(e.target.dataset.id);
  if (e.target.checked) state.selected.add(id);
  else state.selected.delete(id);
  updateSelectionUI();
});

contentArea.addEventListener("click", (e) => {
  const previewBtn = e.target.closest("[data-preview-id]");
  if (previewBtn) {
    openPreview(Number(previewBtn.dataset.previewId));
  }
});

clearSelectionBtn.addEventListener("click", () => {
  state.selected.clear();
  render();
});

downloadSelectedBtn.addEventListener("click", downloadSelectedFiles);

modalClose.addEventListener("click", closePreview);
modalBackdrop.addEventListener("click", closePreview);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !previewModal.classList.contains("hidden")) {
    closePreview();
  } else if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
});

// Initialize
initTheme();
render();
