
const KEY = "jose_bento_meu_bebe";

const defaults = {
  profile: {
    name: "José Bento Araújo Marques",
    birthdate: "",
    monthday: 19,
    mother: ""
  },
  rotina: [],
  sono: [],
  alimentacao: [],
  fraldas: [],
  medidas: [],
  conquistas: [],
  mesversarios: [],
  memorias: [],
  cartas: [],
  saude: [],
  lembretes: [],
  compras: [],
  familia: []
};

let db;

try {
  db = {
    ...structuredClone(defaults),
    ...JSON.parse(localStorage.getItem(KEY) || "{}")
  };
} catch {
  db = structuredClone(defaults);
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
  renderAll();
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function today() {
  return new Date().toLocaleDateString("en-CA");
}

function dateBR(date) {
  if (!date) return "Não informado";

  const parts = date.slice(0, 10).split("-");
  if (parts.length !== 3) return date;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function nowTime() {
  return new Date().toTimeString().slice(0, 5);
}

function notify(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// NAVEGAÇÃO

const pageTitles = {
  inicio: "Bem-vinda, mamãe! ♡",
  rotina: "Rotina do bebê",
  sono: "Diário do sono",
  alimentacao: "Alimentação",
  fraldas: "Trocas de fraldas",
  crescimento: "Crescimento",
  mesversarios: "Mesversários",
  memorias: "Álbum de memórias",
  cartas: "Cartas para o futuro",
  saude: "Saúde e vacinação",
  lembretes: "Lembretes",
  compras: "Lista de compras",
  familia: "Nossa família",
  relatorios: "Relatórios",
  assistente: "Assistente da mamãe",
  configuracoes: "Configurações"
};

function navigate(page) {
  if (!pageTitles[page]) page = "inicio";

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll("nav a").forEach(link => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  document.getElementById("pageTitle").textContent =
    pageTitles[page];

  document.getElementById("sidebar").classList.remove("open");

  history.replaceState(null, "", "#" + page);
}

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    navigate(link.dataset.page);
  });
});

document.getElementById("menuButton").onclick = () => {
  document.getElementById("sidebar").classList.toggle("open");
};

window.addEventListener("hashchange", () => {
  navigate(location.hash.substring(1));
});

// IDADE DO BEBÊ

function babyAge() {
  const birth = db.profile.birthdate;

  if (!birth) return "Configure o nascimento";

  const b = new Date(birth + "T12:00:00");
  const n = new Date();

  if (Number.isNaN(b.getTime()) || b > n) {
    return "Data inválida";
  }

  let months =
    (n.getFullYear() - b.getFullYear()) * 12 +
    n.getMonth() - b.getMonth();

  let anniversary = new Date(b);
  anniversary.setMonth(b.getMonth() + months);

  if (anniversary > n) months--;

  anniversary = new Date(b);
  anniversary.setMonth(b.getMonth() + months);

  const days = Math.floor(
    (new Date(n.getFullYear(), n.getMonth(), n.getDate()) -
    new Date(
      anniversary.getFullYear(),
      anniversary.getMonth(),
      anniversary.getDate()
    )) / 86400000
  );

  return `${months} meses e ${days} dias`;
}

// MESVERSÁRIO

function birthdayInfo() {
  const day = Math.min(
    28,
    Math.max(1, Number(db.profile.monthday) || 19)
  );

  const now = new Date();

  let next = new Date(
    now.getFullYear(),
    now.getMonth(),
    day
  );

  if (next <= new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  )) {
    next = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      day
    );
  }

  const days = Math.ceil(
    (next - new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )) / 86400000
  );

  return { next, days };
}

// FORMULÁRIOS

const fields = {
  rotina: {
    title: "Registrar cuidado",
    list: "rotina",
    inputs: [
      ["Tipo", "tipo", "select", ["Banho", "Passeio", "Brincadeira", "Consulta", "Medicamento prescrito", "Outro"]],
      ["Horário", "horario", "time"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  sono: {
    title: "Registrar sono",
    list: "sono",
    inputs: [
      ["Início", "inicio", "datetime-local"],
      ["Fim", "fim", "datetime-local"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  alimentacao: {
    title: "Registrar alimentação",
    list: "alimentacao",
    inputs: [
      ["Tipo", "tipo", "select", ["Amamentação", "Leite ordenhado", "Fórmula", "Outro"]],
      ["Horário", "horario", "time"],
      ["Duração", "duracao", "text"],
      ["Quantidade (se aplicável)", "quantidade", "text"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  fraldas: {
    title: "Registrar troca de fralda",
    list: "fraldas",
    inputs: [
      ["Tipo", "tipo", "select", ["Xixi", "Cocô", "Xixi e cocô", "Conferência"]],
      ["Horário", "horario", "time"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  medida: {
    title: "Nova medida",
    list: "medidas",
    inputs: [
      ["Data", "data", "date"],
      ["Peso em kg", "peso", "number"],
      ["Altura em cm", "altura", "number"],
      ["Perímetro da cabeça em cm", "cabeca", "number"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  conquista: {
    title: "Nova conquista",
    list: "conquistas",
    inputs: [
      ["Conquista", "titulo", "text"],
      ["Data", "data", "date"],
      ["Descrição", "descricao", "textarea"]
    ]
  },

  mesversario: {
    title: "Planejar mesversário",
    list: "mesversarios",
    inputs: [
      ["Tema", "titulo", "text"],
      ["Data", "data", "date"],
      ["Decoração e ideias", "descricao", "textarea"]
    ]
  },

  memoria: {
    title: "Adicionar memória",
    list: "memorias",
    inputs: [
      ["Título", "titulo", "text"],
      ["Data", "data", "date"],
      ["Fotografia", "foto", "file"],
      ["Descrição", "descricao", "textarea"]
    ]
  },

  carta: {
    title: "Escrever carta",
    list: "cartas",
    inputs: [
      ["Título", "titulo", "text"],
      ["Autor", "autor", "text"],
      ["Data", "data", "date"],
      ["Mensagem", "mensagem", "textarea"]
    ]
  },

  saude: {
    title: "Registro de saúde",
    list: "saude",
    inputs: [
      ["Tipo", "tipo", "select", ["Consulta", "Vacina aplicada", "Exame", "Orientação profissional", "Outro"]],
      ["Nome / descrição", "titulo", "text"],
      ["Data", "data", "date"],
      ["Próxima data", "proxima", "date"],
      ["Observações", "observacoes", "textarea"]
    ]
  },

  lembrete: {
    title: "Novo lembrete",
    list: "lembretes",
    inputs: [
      ["Título", "titulo", "text"],
      ["Data", "data", "date"],
      ["Horário", "horario", "time"],
      ["Categoria", "tipo", "select", ["Consulta", "Vacina", "Compra", "Tarefa", "Outro"]],
      ["Detalhes", "descricao", "textarea"]
    ]
  },

  compra: {
    title: "Adicionar compra",
    list: "compras",
    inputs: [
      ["Produto", "titulo", "text"],
      ["Quantidade", "quantidade", "text"],
      ["Preço estimado", "preco", "number"],
      ["Categoria", "categoria", "select", ["Higiene", "Alimentação", "Roupas", "Farmácia", "Passeio", "Outro"]]
    ]
  },

  familiar: {
    title: "Cadastrar familiar",
    list: "familia",
    inputs: [
      ["Nome", "nome", "text"],
      ["Parentesco", "parentesco", "select", ["Mamãe", "Papai", "Irmão", "Avó", "Avô", "Tia", "Tio", "Outro"]],
      ["Contato", "contato", "text"],
      ["Participação", "permissao", "select", ["Cuidador autorizado", "Pode ver memórias", "Contato familiar"]]
    ]
  }
};

function createField(field) {
  const [label, name, type, options] = field;

  if (type === "textarea") {
    return `
      <label>${label}</label>
      <textarea name="${name}" rows="3"></textarea>
    `;
  }

  if (type === "select") {
    return `
      <label>${label}</label>
      <select name="${name}">
        ${options.map(option =>
          `<option value="${escapeHTML(option)}">${escapeHTML(option)}</option>`
        ).join("")}
      </select>
    `;
  }

  let extra = "";

  if (type === "date") {
    extra = `value="${today()}"`;
  }

  if (type === "time") {
    extra = `value="${nowTime()}"`;
  }

  if (type === "datetime-local") {
    extra = `value="${today()}T${nowTime()}"`;
  }

  if (type === "number") {
    extra = 'step="0.001" min="0"';
  }

  if (type === "file") {
    extra = 'accept="image/*"';
  }

  return `
    <label>${label}</label>
    <input
      name="${name}"
      type="${type}"
      ${extra}
    >
  `;
}

function openModal(type) {
  const config = fields[type];

  if (!config) return;

  document.getElementById("modalTitle").textContent =
    config.title;

  document.getElementById("modalFields").innerHTML =
    config.inputs.map(createField).join("");

  document.getElementById("modal").classList.add("show");

  document.getElementById("modalForm").dataset.type = type;
}

function closeModal() {
  document.getElementById("modal").classList.remove("show");
  document.getElementById("modalForm").reset();
}

document.getElementById("modal").addEventListener("click", e => {
  if (e.target.id === "modal") closeModal();
});

document.getElementById("modalForm").addEventListener("submit", async e => {
  e.preventDefault();

  const type = e.target.dataset.type;
  const config = fields[type];
  const form = e.target;
  const formData = new FormData(form);

  const record = Object.fromEntries(formData.entries());

  if (type === "memoria") {
    const file = formData.get("foto");

    if (file && file.size > 0) {
      if (file.size > 1500000) {
        notify("A foto precisa ter até 1,5 MB.");
        return;
      }

      record.foto = await readPhoto(file);
    }
  }

  record.id = crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now());

  record.criado = new Date().toISOString();

  if (type === "compra") record.concluido = false;

  if (type === "lembrete") record.concluido = false;

  db[config.list].unshift(record);

  try {
    save();
    closeModal();
    notify("Registro salvo com sucesso! ♡");
  } catch (error) {
    db[config.list].shift();
    notify("Não foi possível salvar. Verifique o espaço disponível.");
  }
});

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;

    reader.readAsDataURL(file);
  });
}

// EXCLUSÃO

function removeRecord(list, id) {
  if (!confirm("Deseja realmente excluir este registro?")) return;

  db[list] = db[list].filter(item => item.id !== id);

  save();
  notify("Registro excluído.");
}

function recordHTML(item, list, title, description) {
  return `
    <div class="list-item">
      <div>
        <strong>${escapeHTML(title || "Registro")}</strong>
        <small>${escapeHTML(description || "")}</small>
      </div>
      <button
        class="delete-button"
        onclick="removeRecord('${list}','${item.id}')"
      >
        Excluir
      </button>
    </div>
  `;
}

function renderList(elementId, array, list, mapper) {
  const element = document.getElementById(elementId);

  if (!array.length) {
    element.innerHTML = '<div class="empty">Nenhum registro cadastrado ainda. ♡</div>';
    return;
  }

  element.innerHTML = array.map(item => {
    const [title, description] = mapper(item);

    return recordHTML(
      item,
      list,
      title,
      description
    );
  }).join("");
}

// COMPRAS

function togglePurchase(id) {
  const item = db.compras.find(x => x.id === id);

  if (!item) return;

  item.concluido = !item.concluido;

  save();
}

// RELATÓRIOS E EXPORTAÇÃO

function exportData() {
  const file = new Blob(
    [JSON.stringify(db, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "jose-bento-backup.json";
  link.click();

  URL.revokeObjectURL(url);

  notify("Cópia de segurança baixada!");
}

// CONFIGURAÇÕES

document.getElementById("settingsForm").addEventListener("submit", e => {
  e.preventDefault();

  db.profile.name =
    document.getElementById("babyName").value;

  db.profile.birthdate =
    document.getElementById("birthDate").value;

  db.profile.monthday =
    Number(document.getElementById("monthDay").value) || 19;

  db.profile.mother =
    document.getElementById("motherName").value;

  save();

  notify("Configurações atualizadas! ♡");
});

function clearData() {
  if (!confirm("Deseja apagar TODOS os dados deste navegador?")) {
    return;
  }

  localStorage.removeItem(KEY);
  db = structuredClone(defaults);

  renderAll();

  notify("Dados apagados.");
}

// ASSISTENTE DEMONSTRATIVO

function assistantResponse(message) {
  const text = message.toLowerCase();

  if (text.includes("mesversário") || text.includes("mesversario")) {
    return "Vamos preparar o próximo mesversário! ♡ Você pode escolher um tema, registrar a decoração, planejar as fotos e organizar tudo na área Mesversários.";
  }

  if (text.includes("passeio") || text.includes("viagem")) {
    return "Vamos organizar a bolsa! Faça uma lista com fraldas, lenços, roupas extras, itens de alimentação habituais, documentos e os itens indicados pelo pediatra.";
  }

  if (text.includes("compra")) {
    return "Entre na Lista de Compras e adicione os produtos que estão faltando. Você poderá marcar os itens conforme forem comprados!";
  }

  if (text.includes("sono")) {
    return "Você pode registrar o início e o fim dos períodos de sono no Diário do Sono. Para orientações sobre sono seguro, consulte o pediatra.";
  }

  if (text.includes("vacina") || text.includes("consulta")) {
    return "Você pode organizar as datas na área Saúde e Vacinação e criar lembretes. Confirme o calendário com a unidade de saúde.";
  }

  if (text.includes("alimentação") || text.includes("mamadeira")) {
    return "Use a área Alimentação para registrar os horários e observações. Siga as orientações do profissional de saúde sobre leite, quantidades e frequência.";
  }

  return "Olá, mamãe! ♡ Posso ajudar a organizar as memórias, listas de compras, passeios, mesversários e lembretes. Para dúvidas de saúde, procure o pediatra.";
}

function addChat(message, sender) {
  const box = document.getElementById("chatMessages");

  const div = document.createElement("div");

  div.className =
    sender === "user" ? "user-message" : "bot-message";

  div.textContent = message;

  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

document.getElementById("chatForm").addEventListener("submit", e => {
  e.preventDefault();

  const input = document.getElementById("chatInput");
  const message = input.value.trim();

  if (!message) return;

  addChat(message, "user");

  input.value = "";

  setTimeout(() => {
    addChat(assistantResponse(message), "bot");
  }, 300);
});

// RENDERIZAÇÃO GERAL

function renderAll() {
  const age = babyAge();
  const birthday = birthdayInfo();

  document.getElementById("babyAge").textContent = age;
  document.getElementById("sidebarAge").textContent = age;

  document.getElementById("nextBirthday").textContent =
    dateBR(birthday.next.toLocaleDateString("en-CA"));

  document.getElementById("birthdayCountdown").textContent =
    birthday.days === 0
      ? "É hoje! 🎂"
      : `Faltam ${birthday.days} dias!`;

  document.getElementById("birthdayTitle").textContent =
    dateBR(birthday.next.toLocaleDateString("en-CA"));

  document.getElementById("birthdayText").textContent =
    `Faltam ${birthday.days} dias para nosso próximo mesversário!`;

  document.getElementById("todayRecords").textContent =
    [...db.rotina, ...db.alimentacao, ...db.fraldas]
      .filter(x => x.data === today()).length;

  document.getElementById("pendingReminders").textContent =
    db.lembretes.filter(x => !x.concluido).length;

  // ROTINA

  const dateInput = document.getElementById("routineDate");

  if (!dateInput.value) dateInput.value = today();

  const selectedDate = dateInput.value;

  renderList(
    "routineList",
    db.rotina.filter(x => x.data === selectedDate),
    "rotina",
    x => [x.tipo, `${x.data || ""} ${x.horario || ""} · ${x.observacoes || ""}`]
  );

  // SONO

  renderList(
    "sleepList",
    db.sono,
    "sono",
    x => [
      "Período de sono",
      `${x.inicio || ""} até ${x.fim || ""} · ${x.observacoes || ""}`
    ]
  );

  // ALIMENTAÇÃO

  renderList(
    "feedingList",
    db.alimentacao,
    "alimentacao",
    x => [
      x.tipo,
      `${x.horario || ""} · ${x.duracao || ""} · ${x.observacoes || ""}`
    ]
  );

  // FRALDAS

  renderList(
    "diaperList",
    db.fraldas,
    "fraldas",
    x => [
      x.tipo,
      `${x.data || ""} · ${x.horario || ""} · ${x.observacoes || ""}`
    ]
  );

  // CRESCIMENTO

  const measure = db.medidas[0];

  document.getElementById("lastWeight").textContent =
    measure?.peso ? measure.peso + " kg" : "—";

  document.getElementById("lastHeight").textContent =
    measure?.altura ? measure.altura + " cm" : "—";

  renderList(
    "measureList",
    db.medidas,
    "medidas",
    x => [
      dateBR(x.data),
      `Peso: ${x.peso || "—"} kg · Altura: ${x.altura || "—"} cm · Cabeça: ${x.cabeca || "—"} cm`
    ]
  );

  renderList(
    "milestoneList",
    db.conquistas,
    "conquistas",
    x => [x.titulo, `${dateBR(x.data)} · ${x.descricao || ""}`]
  );

  // MESVERSÁRIOS

  renderList(
    "birthdayList",
    db.mesversarios,
    "mesversarios",
    x => [x.titulo, `${dateBR(x.data)} · ${x.descricao || ""}`]
  );

  // MEMÓRIAS

  const memoryGrid = document.getElementById("memoryGrid");

  memoryGrid.innerHTML = db.memorias.length
    ? db.memorias.map(x => `
      <article class="memory-card">
        ${x.foto
          ? `<img src="${x.foto}" alt="Foto de ${escapeHTML(x.titulo)}">`
          : `<div style="height:120px;background:#f5e7e2;display:grid;place-items:center;font-size:40px">♡</div>`
        }
        <div class="memory-body">
          <h3>${escapeHTML(x.titulo)}</h3>
          <small>${dateBR(x.data)}</small>
          <p>${escapeHTML(x.descricao || "")}</p>
          <button class="delete-button" onclick="removeRecord('memorias','${x.id}')">Excluir</button>
        </div>
      </article>
    `).join("")
    : '<div class="empty">Nossa primeira lembrança está esperando! ♡</div>';

  // CARTAS

  document.getElementById("letterList").innerHTML =
    db.cartas.length
      ? db.cartas.map(x => `
        <article class="letter-card">
          <h3>${escapeHTML(x.titulo)}</h3>
          <small>${escapeHTML(x.autor || "Família")} · ${dateBR(x.data)}</small>
          <p>${escapeHTML(x.mensagem || "")}</p>
          <button class="delete-button" onclick="removeRecord('cartas','${x.id}')">Excluir</button>
        </article>
      `).join("")
      : '<div class="empty">Querido José Bento... ♡</div>';

  // SAÚDE

  renderList(
    "healthList",
    db.saude,
    "saude",
    x => [
      x.titulo || x.tipo,
      `${x.tipo} · ${dateBR(x.data)} · Próxima: ${dateBR(x.proxima)} · ${x.observacoes || ""}`
    ]
  );

  // LEMBRETES

  renderList(
    "reminderList",
    db.lembretes,
    "lembretes",
    x => [
      x.titulo,
      `${dateBR(x.data)} ${x.horario || ""} · ${x.tipo || ""} · ${x.descricao || ""}`
    ]
  );

  document.getElementById("homeReminders").innerHTML =
    db.lembretes.filter(x => !x.concluido).slice(0, 4)
      .map(x => `
        <div class="list-item">
          <div>
            <strong>${escapeHTML(x.titulo)}</strong>
            <small>${dateBR(x.data)} ${x.horario || ""}</small>
          </div>
        </div>
      `).join("") || '<div class="empty">Nenhum lembrete pendente.</div>';

  // COMPRAS

  document.getElementById("shoppingList").innerHTML =
    db.compras.length
      ? db.compras.map(x => `
        <div class="list-item">
          <div>
            <label>
              <input type="checkbox"
                ${x.concluido ? "checked" : ""}
                onchange="togglePurchase('${x.id}')"
                style="width:auto">
              <strong>${escapeHTML(x.titulo)}</strong>
            </label>
            <small>
              ${escapeHTML(x.quantidade || "")} ·
              ${escapeHTML(x.categoria || "")} ·
              ${x.preco ? "R$ " + escapeHTML(x.preco) : ""}
            </small>
          </div>
          <button class="delete-button" onclick="removeRecord('compras','${x.id}')">Excluir</button>
        </div>
      `).join("")
      : '<div class="empty">Sua lista está vazia. ♡</div>';

  // FAMÍLIA

  renderList(
    "familyList",
    db.familia,
    "familia",
    x => [
      x.nome,
      `${x.parentesco} · ${x.permissao} · ${x.contato || ""}`
    ]
  );

  // RESUMO DO DIA

  const summary = [
    ...db.rotina.filter(x => x.data === today()).map(x => ({
      title: "Rotina · " + x.tipo,
      detail: x.horario
    })),
    ...db.alimentacao.filter(x => x.data === today()).map(x => ({
      title: "Alimentação · " + x.tipo,
      detail: x.horario
    })),
    ...db.fraldas.filter(x => x.data === today()).map(x => ({
      title: "Fralda · " + x.tipo,
      detail: x.horario
    }))
  ];

  document.getElementById("dailySummary").innerHTML =
    summary.length
      ? summary.map(x => `
        <div class="list-item">
          <div>
            <strong>${escapeHTML(x.title)}</strong>
            <small>${escapeHTML(x.detail || "")}</small>
          </div>
        </div>
      `).join("")
      : "Nenhum cuidado registrado hoje.";

  // ÚLTIMA MEMÓRIA

  const last = db.memorias[0];

  document.getElementById("latestMemory").innerHTML =
    last
      ? `<strong>${escapeHTML(last.titulo)}</strong><br>${escapeHTML(last.descricao || "")}`
      : "Guarde aqui os momentos especiais!";

  // RELATÓRIOS

  document.getElementById("reportRoutine").textContent = db.rotina.length;
  document.getElementById("reportSleep").textContent = db.sono.length;
  document.getElementById("reportFeeding").textContent = db.alimentacao.length;
  document.getElementById("reportMemory").textContent = db.memorias.length;

  document.getElementById("reportSummary").innerHTML = [
    ["Fraldas", db.fraldas.length],
    ["Medidas", db.medidas.length],
    ["Conquistas", db.conquistas.length],
    ["Saúde", db.saude.length],
    ["Lembretes", db.lembretes.length],
    ["Cartas", db.cartas.length],
    ["Compras", db.compras.length]
  ].map(([name, value]) => `
    <div class="list-item">
      <strong>${name}</strong>
      <span>${value}</span>
    </div>
  `).join("");

  // CONFIGURAÇÕES

  document.getElementById("babyName").value = db.profile.name;
  document.getElementById("birthDate").value = db.profile.birthdate;
  document.getElementById("monthDay").value = db.profile.monthday;
  document.getElementById("motherName").value = db.profile.mother;

}

// DATA NO CABEÇALHO

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).toUpperCase();

document.getElementById("routineDate").value = today();

document.getElementById("routineDate").addEventListener("change", renderAll);

// INICIALIZAÇÃO

renderAll();

const firstPage = location.hash.substring(1);

if (pageTitles[firstPage]) {
  navigate(firstPage);
} else {
  navigate("inicio");
}
