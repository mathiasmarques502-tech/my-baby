
/* =====================================================
   MY BABY — JOSÉ BENTO
   JAVASCRIPT COMPLETO — VERSÃO 2.0
   ===================================================== */

"use strict";

/* =========================
   1. PERFIS
========================= */

const ACCESS = {
    mathias: {
        name: "Mathias",
        role: "SUPER ADMIN",
        readOnly: false
    },
    mae: {
        name: "Mamãe",
        role: "SUPER ADMIN",
        readOnly: false
    },
    pai: {
        name: "Papai",
        role: "SUPER ADMIN",
        readOnly: false
    },
    familia: {
        name: "Família",
        role: "FAMÍLIA",
        readOnly: true
    }
};

/* =========================
   2. BANCO DE DADOS LOCAL
========================= */

const DB = {
    records: "mybaby_records",
    photos: "mybaby_photos",
    milestones: "mybaby_milestones"
};

let currentUser = null;
let editingRecord = null;

/* =========================
   3. FUNÇÕES AUXILIARES
========================= */

const $ = id => document.getElementById(id);

function read(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch (error) {
        console.error("Erro ao ler dados:", error);
        return [];
    }
}

function save(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Erro ao salvar:", error);
        toast("Não foi possível salvar. Verifique o espaço disponível.");
        return false;
    }
}

function generateId() {
    return window.crypto?.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2);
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

    if (parts.length !== 3) return date;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function today() {
    const now = new Date();
    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 10);
}

function currentTime() {
    const now = new Date();

    return [
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0")
    ].join(":");
}

function isAdmin() {
    return currentUser !== null && currentUser.readOnly !== true;
}

function toast(message) {
    const element = $("toast");

    if (!element) {
        console.log(message);
        return;
    }

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        element.classList.remove("show");
    }, 3000);
}

/* =========================
   4. CONTROLE DE PERFIL
========================= */

function login() {
    const identity = $("identitySelect")?.value;
    const error = $("loginError");
    const account = ACCESS[identity];

    if (!account) {
        if (error) {
            error.textContent = "Escolha quem está entrando.";
        }
        return;
    }

    currentUser = account;

    $("loginScreen")?.classList.add("hidden");
    $("app")?.classList.remove("hidden");

    if ($("userName")) {
        $("userName").textContent = account.name;
    }

    if ($("userRole")) {
        $("userRole").textContent = account.role;
    }

    if ($("roleBadge")) {
        $("roleBadge").textContent = account.role;
    }

    document.querySelectorAll(".admin-only").forEach(element => {
        element.classList.toggle("hidden", !isAdmin());
    });

    if (error) error.textContent = "";

    closeAllModals();
    renderAll();
    showPage("home");

    toast(`Bem-vindo(a), ${account.name}!`);
}

function logout() {
    closeAllModals();

    currentUser = null;
    editingRecord = null;

    $("app")?.classList.add("hidden");
    $("loginScreen")?.classList.remove("hidden");

    if ($("identitySelect")) {
        $("identitySelect").value = "";
    }

    if ($("loginError")) {
        $("loginError").textContent = "";
    }
}

/* =========================
   5. NAVEGAÇÃO
========================= */

const pages = {
    home: "Início",
    records: "Registros",
    photos: "Galeria de fotos",
    development: "Desenvolvimento",
    about: "Sobre José Bento"
};

function showPage(page) {
    if (!pages[page]) return;

    Object.keys(pages).forEach(name => {
        const section = $(name + "Page");

        if (section) {
            section.classList.toggle("hidden", name !== page);
        }
    });

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    if ($("pageTitle")) {
        $("pageTitle").textContent = pages[page];
    }

    if (page === "records") renderRecords();
    if (page === "photos") renderPhotos();
    if (page === "development") renderMilestones();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* =========================
   6. SISTEMA DE MODAIS
   CORREÇÃO DEFINITIVA DO X
========================= */

function openModal(id) {
    const modal = $(id);

    if (!modal) {
        console.error("Modal não encontrado:", id);
        return;
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
}

function closeModal(id) {
    const modal = $(id);

    if (!modal) return;

    modal.classList.add("hidden");
    modal.style.display = "";
    modal.setAttribute("aria-hidden", "true");

    const anotherOpen = [...document.querySelectorAll(".modal")]
        .some(item => !item.classList.contains("hidden"));

    if (!anotherOpen) {
        document.body.style.overflow = "";
    }

    if (id === "recordModal") {
        editingRecord = null;
    }
}

function closeAllModals() {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.classList.add("hidden");
        modal.style.display = "";
        modal.setAttribute("aria-hidden", "true");
    });

    document.body.style.overflow = "";
    editingRecord = null;
}

/* =========================
   7. REGISTROS
========================= */

function openRecordModal(record = null) {
    if (!isAdmin()) {
        toast("Você não tem permissão para isso.");
        return;
    }

    editingRecord = record ? record.id : null;

    $("recordForm")?.reset();

    if ($("recordCategory")) {
        $("recordCategory").value = record?.category || "Banho";
    }

    if ($("recordDate")) {
        $("recordDate").value = record?.date || today();
    }

    if ($("recordTime")) {
        $("recordTime").value = record?.time || currentTime();
    }

    if ($("recordNotes")) {
        $("recordNotes").value = record?.notes || "";
    }

    if ($("otherName")) {
        $("otherName").value = record?.otherName || "";
    }

    if ($("otherField")) {
        $("otherField").classList.toggle(
            "hidden",
            $("recordCategory")?.value !== "Outro"
        );
    }

    const title = document.querySelector("#recordModal h2");

    if (title) {
        title.textContent = record
            ? "Editar momento"
            : "Registrar momento";
    }

    openModal("recordModal");
}

function saveRecord(event) {
    event.preventDefault();

    if (!isAdmin()) return;

    const category = $("recordCategory").value;
    const otherName = $("otherName").value.trim();

    if (category === "Outro" && !otherName) {
        toast("Informe o nome do acontecimento.");
        return;
    }

    const records = read(DB.records);

    const record = {
        id: editingRecord || generateId(),
        category,
        otherName: category === "Outro" ? otherName : "",
        date: $("recordDate").value,
        time: $("recordTime").value,
        notes: $("recordNotes").value.trim(),
        updatedBy: currentUser.name
    };

    if (!record.date || !record.time) {
        toast("Preencha a data e o horário.");
        return;
    }

    if (editingRecord) {
        const index = records.findIndex(
            item => item.id === editingRecord
        );

        if (index >= 0) {
            records[index] = record;
        } else {
            records.push(record);
        }
    } else {
        records.push(record);
    }

    if (!save(DB.records, records)) return;

    closeModal("recordModal");
    renderAll();
    toast("Momento salvo com sucesso!");
}

function deleteRecord(id) {
    if (!isAdmin()) return;

    if (!confirm("Deseja realmente excluir este registro?")) return;

    const records = read(DB.records).filter(
        item => item.id !== id
    );

    save(DB.records, records);
    renderAll();

    toast("Registro excluído.");
}

function recordCard(record) {
    const title = record.category === "Outro"
        ? record.otherName
        : record.category;

    const actions = isAdmin() ? `
        <div class="record-actions">
            <button class="small-action"
                data-edit-record="${escapeHTML(record.id)}">
                ✎ Editar
            </button>

            <button class="small-action delete-action"
                data-delete-record="${escapeHTML(record.id)}">
                Excluir
            </button>
        </div>
    ` : "";

    return `
        <article class="record-card">

            <div class="record-top">
                <span class="category-tag">
                    ${escapeHTML(record.category)}
                </span>

                <span class="record-time">
                    ◷ ${escapeHTML(record.time || "")}
                </span>
            </div>

            <h3>${escapeHTML(title)}</h3>

            <div class="record-date">
                ${escapeHTML(formatDate(record.date))}
            </div>

            <p class="record-notes">
                ${escapeHTML(
                    record.notes || "Nenhuma observação adicionada."
                )}
            </p>

            ${actions}

        </article>
    `;
}

function renderRecords() {
    const allRecords = $("allRecords");
    const recentRecords = $("recentRecords");

    if (!allRecords || !recentRecords) return;

    const records = read(DB.records).sort((a, b) =>
        (b.date + (b.time || "")).localeCompare(
            a.date + (a.time || "")
        )
    );

    const search = (
        $("searchRecords")?.value || ""
    ).toLowerCase();

    const category = $("filterCategory")?.value || "";

    const filtered = records.filter(record => {
        const title = record.category === "Outro"
            ? record.otherName
            : record.category;

        return (
            String(title || "").toLowerCase().includes(search) &&
            (!category || record.category === category)
        );
    });

    allRecords.innerHTML = filtered.map(recordCard).join("") ||
        `<div class="empty-state">
            Ainda não há registros por aqui. ♡
        </div>`;

    recentRecords.innerHTML = records
        .slice(0, 4)
        .map(recordCard)
        .join("") ||
        `<div class="empty-state">
            Os momentos de José Bento aparecerão aqui. ♡
        </div>`;
}

/* =========================
   8. GALERIA DE FOTOS
========================= */

function addPhoto(file) {
    if (!isAdmin() || !file) return;

    if (!file.type.startsWith("image/")) {
        toast("Escolha um arquivo de imagem.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        toast("A imagem deve ter no máximo 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        const photos = read(DB.photos);

        photos.unshift({
            id: generateId(),
            image: reader.result,
            name: file.name,
            date: today()
        });

        if (save(DB.photos, photos)) {
            renderAll();
            toast("Foto adicionada à galeria!");
        }
    };

    reader.onerror = () => {
        toast("Não foi possível carregar a imagem.");
    };

    reader.readAsDataURL(file);
}

function renderPhotos() {
    const gallery = $("photoGallery");

    if (!gallery) return;

    const photos = read(DB.photos);

    gallery.innerHTML = photos.map(photo => `
        <article class="photo-card">

            <img
                src="${photo.image}"
                alt="Foto de José Bento"
                loading="lazy"
            >

            <div class="photo-caption">
                <strong>${escapeHTML(photo.name)}</strong>

                <p>${escapeHTML(formatDate(photo.date))}</p>

                ${isAdmin() ? `
                    <button class="small-action delete-action"
                        data-delete-photo="${escapeHTML(photo.id)}">
                        Excluir foto
                    </button>
                ` : ""}
            </div>

        </article>
    `).join("") || `
        <div class="empty-state">
            A galeria está esperando suas primeiras fotos. ♡
        </div>
    `;
}

function deletePhoto(id) {
    if (!isAdmin()) return;

    if (!confirm("Deseja excluir esta fotografia?")) return;

    const photos = read(DB.photos).filter(
        photo => photo.id !== id
    );

    save(DB.photos, photos);
    renderAll();

    toast("Foto excluída.");
}

/* =========================
   9. DESENVOLVIMENTO
========================= */

function openMilestoneModal() {
    if (!isAdmin()) {
        toast("Apenas os administradores podem registrar conquistas.");
        return;
    }

    $("milestoneForm")?.reset();

    if ($("milestoneDate")) {
        $("milestoneDate").value = today();
    }

    openModal("milestoneModal");
}

function saveMilestone(event) {
    event.preventDefault();

    if (!isAdmin()) return;

    const name = $("milestoneName").value.trim();
    const date = $("milestoneDate").value;
    const notes = $("milestoneNotes").value.trim();

    if (!name || !date) {
        toast("Preencha a conquista e a data.");
        return;
    }

    const milestones = read(DB.milestones);

    milestones.push({
        id: generateId(),
        name,
        date,
        notes,
        createdBy: currentUser.name
    });

    if (!save(DB.milestones, milestones)) return;

    closeModal("milestoneModal");
    renderAll();

    toast("Conquista registrada com sucesso!");
}

function deleteMilestone(id) {
    if (!isAdmin()) return;

    if (!confirm("Deseja excluir esta conquista?")) return;

    const milestones = read(DB.milestones).filter(
        item => item.id !== id
    );

    save(DB.milestones, milestones);
    renderAll();

    toast("Conquista excluída.");
}

function renderMilestones() {
    const container = $("milestones");

    if (!container) return;

    const milestones = read(DB.milestones).sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    container.innerHTML = milestones.map(item => `
        <article class="record-card">

            <span class="category-tag">
                ✦ CONQUISTA
            </span>

            <h3>${escapeHTML(item.name)}</h3>

            <div class="record-date">
                ${escapeHTML(formatDate(item.date))}
            </div>

            <p class="record-notes">
                ${escapeHTML(item.notes || "Uma conquista especial!")}
            </p>

            ${isAdmin() ? `
                <button class="small-action delete-action"
                    data-delete-milestone="${escapeHTML(item.id)}">
                    Excluir conquista
                </button>
            ` : ""}

        </article>
    `).join("") || `
        <div class="empty-state">
            As conquistas de José Bento aparecerão aqui. ♡
        </div>
    `;
}

/* =========================
   10. ATUALIZAÇÃO DO PAINEL
========================= */

function renderAll() {
    const records = read(DB.records);
    const photos = read(DB.photos);

    if ($("totalRecords")) {
        $("totalRecords").textContent = records.length;
    }

    if ($("totalPhotos")) {
        $("totalPhotos").textContent = photos.length;
    }

    const latest = [...records].sort((a, b) =>
        (b.date + (b.time || "")).localeCompare(
            a.date + (a.time || "")
        )
    )[0];

    if ($("lastDate")) {
        $("lastDate").textContent = latest
            ? formatDate(latest.date)
            : "—";
    }

    renderRecords();
    renderPhotos();
    renderMilestones();
}

/* =========================
   11. EVENTOS E BOTÕES
========================= */

function initializeApp() {
    console.log("MY BABY iniciado!");

    // Entrada e troca de perfil

    $("loginButton")?.addEventListener("click", login);
    $("logoutButton")?.addEventListener("click", logout);

    $("identitySelect")?.addEventListener("keydown", event => {
        if (event.key === "Enter") login();
    });

    // Navegação

    document.querySelectorAll(".nav-button").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.go);
        });
    });

    // Registros

    $("newRecordButton")?.addEventListener("click", () => {
        openRecordModal();
    });

    $("recordForm")?.addEventListener("submit", saveRecord);

    $("recordCategory")?.addEventListener("change", event => {
        $("otherField")?.classList.toggle(
            "hidden",
            event.target.value !== "Outro"
        );
    });

    $("searchRecords")?.addEventListener("input", renderRecords);
    $("filterCategory")?.addEventListener("change", renderRecords);

    // Galeria

    $("addPhotoButton")?.addEventListener("click", () => {
        if (isAdmin()) {
            $("photoInput")?.click();
        }
    });

    $("photoInput")?.addEventListener("change", event => {
        const file = event.target.files?.[0];

        if (file) addPhoto(file);

        event.target.value = "";
    });

    // Desenvolvimento

    $("addMilestoneButton")?.addEventListener(
        "click",
        openMilestoneModal
    );

    $("milestoneForm")?.addEventListener(
        "submit",
        saveMilestone
    );

    /* FECHAMENTO DOS MODAIS
       Funciona mesmo com ícone ou texto dentro do botão.
    */

    document.addEventListener("click", event => {

        // Botão X
        const closeButton = event.target.closest("[data-close]");

        if (closeButton) {
            event.preventDefault();
            closeModal(closeButton.dataset.close);
            return;
        }

        // Fechar clicando no fundo escuro
        if (event.target.classList.contains("modal")) {
            closeModal(event.target.id);
            return;
        }

        // Editar registro
        const edit = event.target.closest("[data-edit-record]");

        if (edit && isAdmin()) {
            const record = read(DB.records).find(
                item => item.id === edit.dataset.editRecord
            );

            if (record) openRecordModal(record);
            return;
        }

        // Excluir registro
        const delRecord = event.target.closest("[data-delete-record]");

        if (delRecord) {
            deleteRecord(delRecord.dataset.deleteRecord);
            return;
        }

        // Excluir foto
        const delPhoto = event.target.closest("[data-delete-photo]");

        if (delPhoto) {
            deletePhoto(delPhoto.dataset.deletePhoto);
            return;
        }

        // Excluir conquista
        const delMilestone = event.target.closest(
            "[data-delete-milestone]"
        );

        if (delMilestone) {
            deleteMilestone(delMilestone.dataset.deleteMilestone);
        }
    });

    // Tecla ESC fecha qualquer modal aberto

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeAllModals();
        }
    });

    // Datas iniciais

    if ($("recordDate")) {
        $("recordDate").value = today();
    }

    if ($("recordTime")) {
        $("recordTime").value = currentTime();
    }

    if ($("milestoneDate")) {
        $("milestoneDate").value = today();
    }

    // Estado inicial

    closeAllModals();
}

/* =========================
   12. INICIALIZAÇÃO
========================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeApp
    );
} else {
    initializeApp();
}
