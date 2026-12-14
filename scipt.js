
const ACCESS = {
  "mathias@2026": {
    name: "Mathias",
    role: "SUPER ADMIN"
  },
  "sabedoria": {
    name: "Mamãe e Papai",
    role: "SUPER ADMIN"
  },
  "familia1234": {
    name: "Familiar",
    role: "FAMÍLIA",
    readOnly: true
  }
};

const DB = {
  records: "mybaby_records",
  photos: "mybaby_photos",
  milestones: "mybaby_milestones"
};

let currentUser = null;
let editingRecord = null;

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function isAdmin() {
  return currentUser && !currentUser.readOnly;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function formatDate(date) {
  if (!date) return "Data não informada";
  const parts = date.split("-");
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function toast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

// LOGIN
function login() {
  const passwordInput = document.getElementById("password");
  const error = document.getElementById("loginError");

  const password = passwordInput.value.trim();
  const account = ACCESS[password];

  if (!account) {
    error.textContent = "Senha incorreta. Tente novamente.";
    passwordInput.focus();
    return;
  }

  currentUser = account;

  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("userName").textContent = account.name;
  document.getElementById("userRole").textContent = account.role;
  document.getElementById("roleBadge").textContent = account.role;

  document.querySelectorAll(".admin-only").forEach(element => {
    element.classList.toggle("hidden", !isAdmin());
  });

  passwordInput.value = "";
  error.textContent = "";

  renderAll();
  showPage("home");
}

function logout() {
  currentUser = null;
  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("password").value = "";
}

// NAVEGAÇÃO
function showPage(page) {
  const pages = ["home", "records", "photos", "development", "about"];

  pages.forEach(name => {
    document.getElementById(name + "Page")
      .classList.toggle("hidden", name !== page);
  });

  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const titles = {
    home: "Início",
    records: "Registros",
    photos: "Galeria de fotos",
    development: "Desenvolvimento",
    about: "Sobre José Bento"
  };

  document.getElementById("pageTitle").textContent = titles[page];
}

// REGISTROS
function openRecordModal(record = null) {
  if (!isAdmin()) return;

  editingRecord = record ? record.id : null;

  document.getElementById("recordForm").reset();
  document.getElementById("recordCategory").value = record?.category || "Banho";
  document.getElementById("recordDate").value =
    record?.date || new Date().toISOString().slice(0, 10);
  document.getElementById("recordTime").value =
    record?.time || new Date().toTimeString().slice(0, 5);
  document.getElementById("recordNotes").value = record?.notes || "";
  document.getElementById("otherName").value = record?.otherName || "";

  document.getElementById("otherField").classList.toggle(
    "hidden",
    document.getElementById("recordCategory").value !== "Outro"
  );

  document.querySelector("#recordModal h2").textContent =
    record ? "Editar momento" : "Registrar momento";

  document.getElementById("recordModal").classList.remove("hidden");
}

function saveRecord(event) {
  event.preventDefault();
  if (!isAdmin()) return;

  const category = document.getElementById("recordCategory").value;
  const otherName = document.getElementById("otherName").value.trim();
  if (category === "Outro" && !otherName) {
    toast("Escreva qual é o acontecimento.");
    return;
  }

  const records = read(DB.records);
  const data = {
    id: editingRecord || crypto.randomUUID(),
    category,
    otherName: category === "Outro" ? otherName : "",
    date: document.getElementById("recordDate").value,
    time: document.getElementById("recordTime").value,
    notes: document.getElementById("recordNotes").value.trim(),
    updatedBy: currentUser.name
  };

  if (editingRecord) {
    const index = records.findIndex(r => r.id === editingRecord);
    if (index !== -1) records[index] = data;
  } else {
    records.push(data);
  }

  save(DB.records, records);
  closeModal("recordModal");
  renderAll();
  toast(editingRecord ? "Registro atualizado!" : "Momento salvo!");
  editingRecord = null;
}

function deleteRecord(id) {
  if (!isAdmin() || !confirm("Deseja excluir este registro?")) return;
  save(DB.records, read(DB.records).filter(r => r.id !== id));
  renderAll();
  toast("Registro excluído.");
}

function recordCard(record) {
  const title = record.category === "Outro" ? record.otherName : record.category;

  const actions = isAdmin() ? `
    <div class="record-actions">
      <button class="small-action" data-edit-record="${escapeHTML(record.id)}">✎ Editar</button>
      <button class="small-action delete-action" data-delete-record="${escapeHTML(record.id)}">Excluir</button>
    </div>` : "";

  return `
    <article class="record-card">
      <div class="record-top">
        <span class="category-tag">${escapeHTML(record.category.toUpperCase())}</span>
        <span class="record-time">◷ ${escapeHTML(record.time)}</span>
      </div>
      <div class="record-date">${escapeHTML(title)}</div>
      <strong>${escapeHTML(formatDate(record.date))}</strong>
      <p class="record-notes">${escapeHTML(record.notes || "Nenhuma observação adicionada.")}</p>
      ${actions}
    </article>`;
}

function renderRecords() {
  const records = read(DB.records).sort((a, b) =>
    (b.date + b.time).localeCompare(a.date + a.time)
  );

  const search = document.getElementById("searchRecords").value.toLowerCase();
  const category = document.getElementById("filterCategory").value;

  const filtered = records.filter(record => {
    const title = record.category === "Outro" ? record.otherName : record.category;
    return String(title || "").toLowerCase().includes(search) &&
      (!category || record.category === category);
  });

  document.getElementById("allRecords").innerHTML =
    filtered.map(recordCard).join("") ||
    '<div class="empty-state">Ainda não há registros por aqui.</div>';

  document.getElementById("recentRecords").innerHTML =
    records.slice(0, 4).map(recordCard).join("") ||
    '<div class="empty-state">Os momentos de José Bento aparecerão aqui. ♡</div>';
}

// FOTOS
function addPhoto(file) {
  if (!isAdmin()) return;

  if (!file || !file.type.startsWith("image/")) {
    toast("Escolha uma imagem válida.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    toast("A imagem precisa ter até 2 MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const photos = read(DB.photos);
    photos.unshift({
      id: crypto.randomUUID(),
      image: reader.result,
      name: file.name,
      date: new Date().toISOString().slice(0, 10)
    });

    try {
      save(DB.photos, photos);
      renderAll();
      toast("Foto adicionada!");
    } catch {
      toast("Armazenamento cheio. Tente uma foto menor.");
    }
  };

  reader.readAsDataURL(file);
}

function renderPhotos() {
  const photos = read(DB.photos);

  document.getElementById("photoGallery").innerHTML =
    photos.map(photo => `
      <article class="photo-card">
        <img src="${photo.image}" alt="Foto de José Bento">
        <div class="photo-caption">
          ${escapeHTML(photo.name)}<br>
          ${formatDate(photo.date)}
          ${isAdmin() ? `
            <button class="small-action delete-action"
              data-delete-photo="${escapeHTML(photo.id)}">Excluir foto</button>` : ""}
        </div>
      </article>
    `).join("") ||
    '<div class="empty-state">A galeria está esperando suas primeiras fotos. ♡</div>';
}

function deletePhoto(id) {
  if (!isAdmin() || !confirm("Excluir esta foto?")) return;
  save(DB.photos, read(DB.photos).filter(p => p.id !== id));
  renderAll();
  toast("Foto excluída.");
}

// DESENVOLVIMENTO
function openMilestoneModal() {
  if (!isAdmin()) return;

  document.getElementById("milestoneForm").reset();
  document.getElementById("milestoneDate").value =
    new Date().toISOString().slice(0, 10);
  document.getElementById("milestoneModal").classList.remove("hidden");
}

function saveMilestone(event) {
  event.preventDefault();
  if (!isAdmin()) return;

  const milestones = read(DB.milestones);
  milestones.push({
    id: crypto.randomUUID(),
    name: document.getElementById("milestoneName").value.trim(),
    date: document.getElementById("milestoneDate").value,
    notes: document.getElementById("milestoneNotes").value.trim()
  });

  save(DB.milestones, milestones);
  closeModal("milestoneModal");
  renderAll();
  toast("Conquista registrada!");
}

function deleteMilestone(id) {
  if (!isAdmin() || !confirm("Excluir esta conquista?")) return;
  save(DB.milestones, read(DB.milestones).filter(m => m.id !== id));
  renderAll();
  toast("Conquista excluída.");
}

function renderMilestones() {
  const milestones = read(DB.milestones).sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  document.getElementById("milestones").innerHTML =
    milestones.map(m => `
      <article class="record-card">
        <span class="category-tag">✦ CONQUISTA</span>
        <div class="record-date">${escapeHTML(m.name)}</div>
        <strong>${escapeHTML(formatDate(m.date))}</strong>
        <p class="record-notes">${escapeHTML(m.notes || "")}</p>
        ${isAdmin() ? `
          <button class="small-action delete-action"
            data-delete-milestone="${escapeHTML(m.id)}">Excluir</button>` : ""}
      </article>
    `).join("") ||
    '<div class="empty-state">As conquistas aparecerão aqui.</div>';
}

// ATUALIZAÇÃO
function renderAll() {
  const records = read(DB.records);
  const photos = read(DB.photos);

  document.getElementById("totalRecords").textContent = records.length;
  document.getElementById("totalPhotos").textContent = photos.length;

  const latest = [...records].sort((a, b) =>
    (b.date + b.time).localeCompare(a.date + a.time)
  )[0];

  document.getElementById("lastDate").textContent =
    latest ? formatDate(latest.date) : "—";

  renderRecords();
  renderPhotos();
  renderMilestones();
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

// INICIALIZAÇÃO DOS EVENTOS
function initializeApp() {
  const $ = id => document.getElementById(id);

  $("loginButton").addEventListener("click", login);

  $("password").addEventListener("keydown", event => {
    if (event.key === "Enter") login();
  });

  $("logoutButton").addEventListener("click", logout);

  document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
  });

  $("newRecordButton").addEventListener("click", () => openRecordModal());
  $("recordForm").addEventListener("submit", saveRecord);

  $("recordCategory").addEventListener("change", event => {
    $("otherField").classList.toggle("hidden", event.target.value !== "Outro");
  });

  $("addPhotoButton").addEventListener("click", () => {
    if (isAdmin()) $("photoInput").click();
  });

  $("photoInput").addEventListener("change", event => {
    addPhoto(event.target.files[0]);
    event.target.value = "";
  });

  $("addMilestoneButton").addEventListener("click", openMilestoneModal);
  $("milestoneForm").addEventListener("submit", saveMilestone);

  $("searchRecords").addEventListener("input", renderRecords);
  $("filterCategory").addEventListener("change", renderRecords);

  document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => closeModal(button.dataset.close));
  });

  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit-record]");
    const delRecord = event.target.closest("[data-delete-record]");
    const delPhoto = event.target.closest("[data-delete-photo]");
    const delMilestone = event.target.closest("[data-delete-milestone]");

    if (edit && isAdmin()) {
      const record = read(DB.records).find(r => r.id === edit.dataset.editRecord);
      if (record) openRecordModal(record);
    }

    if (delRecord) deleteRecord(delRecord.dataset.deleteRecord);
    if (delPhoto) deletePhoto(delPhoto.dataset.deletePhoto);
    if (delMilestone) deleteMilestone(delMilestone.dataset.deleteMilestone);
  });

  $("recordDate").value = new Date().toISOString().slice(0, 10);
}

document.addEventListener("DOMContentLoaded", initializeApp);
