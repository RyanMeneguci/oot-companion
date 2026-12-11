let progress = JSON.parse(localStorage.getItem("ootProgress")) || {};
let currentFilter = "all";
let currentAge = "all";
let currentPending = false;

// Item serve para a idade escolhida se for da idade, ou "any" (qualquer uma)
function matchesAge(item) {
    return currentAge === "all" || item.age === "any" || item.age === currentAge;
}

// Seções separadas da lista de Regiões
const extrasList = ["Troca de Máscaras", "Troca de Itens (Biggoron)", "Bolsas e Melhorias", "Garrafas"];

const dungeonsList = [
    "Grande Árvore Deko",
    "Caverna dos Dodongos",
    "Barriga de Jabu-Jabu",
    "Templo da Floresta",
    "Templo do Fogo",
    "Templo da Água",
    "Templo das Sombras",
    "Templo do Espírito",
    "Fundo do Poço",
    "Caverna de Gelo",
    "Castelo de Ganon"
];

// Migração: o progresso das masmorras era salvo com os nomes em inglês
const dungeonRenames = {
    "Deku Tree": "Grande Árvore Deko",
    "Dodongo's Cavern": "Caverna dos Dodongos",
    "Jabu-Jabu's Belly": "Barriga de Jabu-Jabu",
    "Forest Temple": "Templo da Floresta",
    "Fire Temple": "Templo do Fogo",
    "Water Temple": "Templo da Água",
    "Shadow Temple": "Templo das Sombras",
    "Spirit Temple": "Templo do Espírito",
    "Bottom of the Well": "Fundo do Poço",
    "Ice Cavern": "Caverna de Gelo",
    "Ganon's Castle": "Castelo de Ganon"
};
(function migrateDungeonProgress() {
    let changed = false;
    Object.keys(dungeonRenames).forEach(oldName => {
        const oldKey = `dungeon_${oldName}`;
        const newKey = `dungeon_${dungeonRenames[oldName]}`;
        if (oldKey in progress) {
            if (progress[oldKey] && !progress[newKey]) progress[newKey] = true;
            delete progress[oldKey];
            changed = true;
        }
    });
    if (changed) localStorage.setItem("ootProgress", JSON.stringify(progress));
})();

// ==================== GERAÇÃO ====================
function generateRegions() {
    const regionContainer = document.getElementById("regions-container");
    const dungeonContainer = document.getElementById("dungeons-container");
    const extrasContainer = document.getElementById("extras-container");

    regionContainer.innerHTML = "";
    dungeonContainer.innerHTML = "";
    extrasContainer.innerHTML = "";

    Object.keys(regions).forEach(regionName => {
        if (dungeonsList.includes(regionName)) return;
        if (extrasList.includes(regionName)) return;
        regionContainer.appendChild(createRegionGroup(regionName, false));
    });

    dungeonsList.forEach(dungeonName => {
        dungeonContainer.appendChild(createRegionGroup(dungeonName, true));
    });

    extrasList.forEach(name => {
        if (regions[name]) extrasContainer.appendChild(createRegionGroup(name, false));
    });
}

// Esconde o título de uma seção quando o filtro esconde todas as suas regiões
function updateSectionTitles() {
    [["regions-container", "title-regions"], ["dungeons-container", "title-dungeons"], ["extras-container", "title-extras"]].forEach(([cid, tid]) => {
        const container = document.getElementById(cid);
        const title = document.getElementById(tid);
        if (!container || !title) return;
        const anyVisible = Array.from(container.children).some(g => g.style.display !== "none");
        title.style.display = anyVisible ? "" : "none";
    });
}

// Cor do banner de cada área (estilo tela de Progresso de Conclusão do jogo)
const bannerColors = {
    "Floresta Kokiri": "#3f8f3a", "Floresta Perdida": "#256b35", "Campo de Hyrule": "#5c9a3f",
    "Rancho Lon Lon": "#9a7a3e", "Cidade do Castelo": "#5a74b0", "Castelo de Hyrule": "#4b5fa0",
    "Vila Kakariko": "#b0683a", "Cemitério": "#585880", "Trilha da Montanha da Morte": "#8a6446",
    "Cidade Goron": "#b05a2c", "Cratera da Montanha da Morte": "#d0481a", "Rio Zora": "#2f84b8",
    "Domínio Zora": "#2a92c4", "Fonte Zora": "#3aa4cc", "Lago Hylia": "#2f6fd0",
    "Vale Gerudo": "#c08a3e", "Fortaleza Gerudo": "#c8984a", "Deserto Assombrado": "#bca06a",
    "Colosso do Deserto": "#c8903f", "Templo do Tempo": "#8497b3",
    "Grande Árvore Deko": "#3f8f3a", "Caverna dos Dodongos": "#c0502a", "Barriga de Jabu-Jabu": "#4a6ac0",
    "Templo da Floresta": "#2f8a4a", "Templo do Fogo": "#d0381a", "Templo da Água": "#2f7ad0",
    "Templo das Sombras": "#7a4aa0", "Templo do Espírito": "#c8a03a", "Fundo do Poço": "#2a7a3a",
    "Caverna de Gelo": "#4ab8d8", "Castelo de Ganon": "#a02a3a",
    "Troca de Máscaras": "#b0803a", "Troca de Itens (Biggoron)": "#a8663a",
    "Bolsas e Melhorias": "#8a6a3a", "Garrafas": "#3a8aa8"
};

// Imagens de fundo das faixas (recortes dos prints do jogo, em imagens/areas/)
const bannerImages = {
    "Barriga de Jabu-Jabu": "imagens/areas/barriga-de-jabu-jabu.jpg",
    "Campo de Hyrule": "imagens/areas/campo-de-hyrule.jpg",
    "Castelo de Hyrule": "imagens/areas/castelo-de-hyrule.jpg",
    "Caverna dos Dodongos": "imagens/areas/caverna-dos-dodongos.jpg",
    "Cemitério": "imagens/areas/cemiterio.jpg",
    "Cidade do Castelo": "imagens/areas/cidade-do-castelo.jpg",
    "Cidade Goron": "imagens/areas/cidade-goron.jpg",
    "Cratera da Montanha da Morte": "imagens/areas/cratera-da-montanha-da-morte.jpg",
    "Domínio Zora": "imagens/areas/dominio-zora.jpg",
    "Floresta Kokiri": "imagens/areas/floresta-kokiri.jpg",
    "Floresta Perdida": "imagens/areas/floresta-perdida.jpg",
    "Fonte Zora": "imagens/areas/fonte-zora.jpg",
    "Grande Árvore Deko": "imagens/areas/grande-arvore-deko.jpg",
    "Lago Hylia": "imagens/areas/lago-hylia.jpg",
    "Rancho Lon Lon": "imagens/areas/rancho-lon-lon.jpg",
    "Rio Zora": "imagens/areas/rio-zora.jpg",
    "Templo da Floresta": "imagens/areas/templo-da-floresta.jpg",
    "Trilha da Montanha da Morte": "imagens/areas/trilha-da-montanha-da-morte.jpg",
    "Castelo de Ganon": "imagens/areas/castelo-de-ganon.jpg",
    "Caverna de Gelo": "imagens/areas/caverna-de-gelo.jpg",
    "Colosso do Deserto": "imagens/areas/colosso-do-deserto.jpg",
    "Deserto Assombrado": "imagens/areas/deserto-assombrado.jpg",
    "Fortaleza Gerudo": "imagens/areas/fortaleza-gerudo.jpg",
    "Templo da Água": "imagens/areas/templo-da-agua.jpg",
    "Templo do Fogo": "imagens/areas/templo-do-fogo.jpg",
    "Templo do Tempo": "imagens/areas/templo-do-tempo.jpg",
    "Vale Gerudo": "imagens/areas/vale-gerudo.jpg",
    "Templo das Sombras": "imagens/areas/templo-das-sombras.jpg",
    "Templo do Espírito": "imagens/areas/templo-do-espirito.jpg",
    "Fundo do Poço": "imagens/areas/fundo-do-poco.jpg",
    "Troca de Máscaras": "imagens/areas/troca-de-mascaras.jpg",
    "Troca de Itens (Biggoron)": "imagens/areas/troca-de-itens-biggoron.jpg",
    "Bolsas e Melhorias": "imagens/areas/bolsas-e-melhorias.jpg",
    "Garrafas": "imagens/areas/garrafas.jpg",
    "Vila Kakariko": "imagens/areas/vila-kakariko.jpg"
};

// Guarda referências dos elementos de cada região pra atualizar sem recriar tudo
const regionElements = {};

function createRegionGroup(regionName, isDungeon) {
    const div = document.createElement("div");
    div.className = "region-group";

    const button = document.createElement("button");
    if (isDungeon) button.classList.add("dungeon-btn");
    button.addEventListener("click", () => openRegion(regionName));

    const label = document.createElement("span");
    label.className = "region-btn-label";
    label.textContent = regionName;

    const progressTrack = document.createElement("div");
    progressTrack.className = "region-progress-track";
    const progressFill = document.createElement("div");
    progressFill.className = "region-progress-fill";
    progressTrack.appendChild(progressFill);

    button.style.setProperty("--banner", bannerColors[regionName] || "#7a4b16");
    if (bannerImages[regionName]) {
        button.style.setProperty("--banner-img", 'url("' + bannerImages[regionName] + '")');
        button.classList.add("has-banner-img");
    }

    const pct = document.createElement("div");
    pct.className = "region-pct";
    const pctNum = document.createElement("span");
    pctNum.className = "region-pct-num";
    const pctCount = document.createElement("span");
    pctCount.className = "region-pct-count";
    pct.appendChild(pctNum);
    pct.appendChild(pctCount);

    button.appendChild(label);
    button.appendChild(pct);
    button.appendChild(progressTrack);

    const content = document.createElement("div");
    content.id = regionName;
    content.className = "content";

    div.appendChild(button);
    div.appendChild(content);

    regionElements[regionName] = { group: div, label, progressFill, pctNum, pctCount };

    return div;
}

// ==================== FEEDBACK VISUAL DE PROGRESSO POR REGIÃO ====================
function updateRegionButtonStates() {
    Object.keys(regions).forEach(regionName => {
        const els = regionElements[regionName];
        if (!els) return;

        const items = regions[regionName];
        const total = items.length;
        const completedCount = items.filter(item => progress[item.id]).length;
        const percent = total ? Math.round((completedCount / total) * 100) : 0;
        const isComplete = total > 0 && completedCount === total;
        const isDungeon = dungeonsList.includes(regionName);

        els.progressFill.style.width = `${percent}%`;
        els.pctNum.innerHTML = `${percent}<small>%</small>`;
        els.pctCount.textContent = `${completedCount}/${total}`;
        els.label.textContent = `${regionName}`;
        els.group.classList.toggle('region-complete', isComplete);
    });
}

// ==================== RENDERIZA E MOSTRA UMA REGIÃO (sem mexer nas outras) ====================
function renderAndShowRegion(regionName) {
    const content = document.getElementById(regionName);
    if (!content) return;

    let html = `<h3>${regionName}</h3>`;

    if (dungeonsList.includes(regionName)) {
        const checked = progress[`dungeon_${regionName}`] ? "checked" : "";
        html += `
        <div class="dungeon-complete">
            <label>
                <input type="checkbox" class="dungeon-checkbox" ${checked}>
                <strong>🏆 Marcar como Completada</strong>
            </label>
        </div>`;
    }

    if (regions[regionName] && regions[regionName].length > 0) {
        const searchTerm = document.getElementById("searchInput").value.toLowerCase().trim();

        regions[regionName].forEach(item => {
            if (currentFilter !== "all" && item.type !== currentFilter) return;
            if (!matchesAge(item)) return;
            if (currentPending && progress[item.id]) return;
            if (searchTerm) {
                const matchesName = item.name.toLowerCase().includes(searchTerm);
                const matchesNote = (item.note || "").toLowerCase().includes(searchTerm);
                if (!matchesName && !matchesNote) return;
            }

            const checked = progress[item.id] ? "checked" : "";
            let icon = "";
            switch (item.type) {
                case "goldSkulltula": icon = "🕷"; break;
                case "heartPiece":    icon = "❤️"; break;
                case "song":          icon = "🎵"; break;
                case "greatFairy":    icon = "🧚"; break;
                case "magicBean":     icon = "🌱"; break;
                case "maskQuest":     icon = "🎭"; break;
                case "swordQuest":    icon = "⚔️"; break;
            }
            if (item.icon) icon = item.icon;

            // Passo travado: só libera depois que o anterior estiver marcado
            const locked = item.requires && !progress[item.requires];

            const ageText = item.age === "child" ? "👦 Criança" : item.age === "adult" ? "🧔 Adulto" : "👦🧔 Ambos";
            const timeText = item.time === "night" ? "🌙 Noite" : "☀️🌙 Qualquer hora";

            html += `
            <div class="item${locked ? ' locked' : ''}">
                <label>
                    <input type="checkbox" class="item-checkbox" data-item-id="${item.id}" ${checked} ${locked ? 'disabled' : ''}>
                    <strong>${icon} ${item.name}</strong>
                </label>
                <div class="item-meta">${ageText} • ${timeText}</div>
                ${locked ? '<div class="lock-note">🔒 Conclua o passo anterior para liberar este.</div>' : ''}
                <small>${item.note || ''}</small>
                ${item.wikiImage ? `<a href="${item.wikiImage}" target="_blank" rel="noopener noreferrer" class="wiki-link">📍 Ver imagem da localização</a>` : ''}
            </div>`;
        });
    }

    content.innerHTML = html || `<p style="color:#888;">Nenhum item encontrado.</p>`;
    content.classList.add('show');

    const dungeonCheckbox = content.querySelector('.dungeon-checkbox');
    if (dungeonCheckbox) {
        dungeonCheckbox.addEventListener('change', () => toggleDungeon(regionName));
    }

    content.querySelectorAll('.item-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', () => toggleItem(checkbox.dataset.itemId));
    });
}

// ==================== OPEN REGION (clique manual: só uma aberta por vez) ====================
function openRegion(regionName) {
    const content = document.getElementById(regionName);
    if (!content) return;

    const isCurrentlyOpen = content.classList.contains('show');

    // Fecha todas as regiões abertas (inclusive a atual, se já estiver aberta)
    document.querySelectorAll(".content.show").forEach(el => el.classList.remove('show'));

    if (isCurrentlyOpen) {
        // Já estava aberta: só fecha (comportamento de clicar de novo pra recolher)
        return;
    }

    renderAndShowRegion(regionName);
}

// ==================== FILTRO GLOBAL (abre regiões relevantes) ====================
function applyGlobalFilter() {
    const searchTerm = document.getElementById("searchInput").value.toLowerCase().trim();

    document.querySelectorAll(".content").forEach(content => {
        content.classList.remove('show');
    });

    const noFilterActive = currentFilter === "all" && currentAge === "all" && !currentPending && !searchTerm;

    Object.keys(regions).forEach(regionName => {
        const hasMatchingItem = regions[regionName].some(item => {
            const matchesType = currentFilter === "all" || item.type === currentFilter;
            const matchesSearch = !searchTerm
                || item.name.toLowerCase().includes(searchTerm)
                || (item.note || "").toLowerCase().includes(searchTerm);
            return matchesType && matchesSearch && matchesAge(item) && !(currentPending && progress[item.id]);
        });

        const els = regionElements[regionName];
        if (els) {
            els.group.style.display = (noFilterActive || hasMatchingItem) ? "" : "none";
        }

        if (!noFilterActive && hasMatchingItem) {
            renderAndShowRegion(regionName);
        }
    });

    updateSectionTitles();
}

// ==================== TOGGLES ====================
function toggleItem(itemId) {
    progress[itemId] = !progress[itemId];

    // Desmarcar um passo desmarca os seguintes (cascata)
    if (!progress[itemId]) {
        let changed = true;
        while (changed) {
            changed = false;
            Object.values(regions).forEach(list => list.forEach(it => {
                if (it.requires && progress[it.id] && !progress[it.requires]) {
                    progress[it.id] = false;
                    changed = true;
                }
            }));
        }
    }

    localStorage.setItem("ootProgress", JSON.stringify(progress));
    updateProgress();

    // Se a região tem passos encadeados, redesenha para atualizar os cadeados
    Object.keys(regions).forEach(regionName => {
        if (regions[regionName].some(it => it.id === itemId) && regions[regionName].some(it => it.requires)) {
            renderAndShowRegion(regionName);
        }
    });
}

function toggleDungeon(dungeonName) {
    progress[`dungeon_${dungeonName}`] = !progress[`dungeon_${dungeonName}`];
    localStorage.setItem("ootProgress", JSON.stringify(progress));
    updateProgress();
}

function updateProgress() {
    let skulls = 0, hearts = 0, songs = 0, fairies = 0, beans = 0, maskDone = 0, maskTotal = 0, swordDone = 0, swordTotal = 0, bagDone = 0, bagTotal = 0, bottleDone = 0, bottleTotal = 0, total = 0, completed = 0, dungeonsDone = 0;

    Object.values(regions).forEach(region => {
        region.forEach(item => {
            total++;
            if (item.id.startsWith("MASK_")) maskTotal++;
            if (item.id.startsWith("BG_")) swordTotal++;
            if (item.id.startsWith("BAG_")) bagTotal++;
            if (item.id.startsWith("BOTTLE_")) bottleTotal++;
            if (progress[item.id]) {
                completed++;
                if (item.type === "goldSkulltula") skulls++;
                if (item.type === "heartPiece") hearts++;
                if (item.type === "song") songs++;
                if (item.type === "greatFairy") fairies++;
                if (item.type === "magicBean") beans++;
                if (item.id.startsWith("MASK_")) maskDone++;
                if (item.id.startsWith("BG_")) swordDone++;
                if (item.id.startsWith("BAG_")) bagDone++;
                if (item.id.startsWith("BOTTLE_")) bottleDone++;
            }
        });
    });

    dungeonsList.forEach(d => {
        if (progress[`dungeon_${d}`]) dungeonsDone++;
    });

    document.getElementById("skullCount").textContent = skulls;
    document.getElementById("heartCount").textContent = hearts;
    document.getElementById("completion").textContent = total ? Math.round((completed / total) * 100) : 0;
    document.getElementById("dungeonCount").textContent = `${dungeonsDone}/11`;

    const songEl = document.getElementById("songCount");
    const fairyEl = document.getElementById("fairyCount");
    const beanEl = document.getElementById("beanCount");
    if (songEl) songEl.textContent = songs;
    if (fairyEl) fairyEl.textContent = fairies;
    if (beanEl) beanEl.textContent = beans;
    const maskEl = document.getElementById("maskCount");
    const swordEl = document.getElementById("swordCount");
    if (maskEl) maskEl.textContent = `${maskDone}/${maskTotal}`;
    if (swordEl) swordEl.textContent = `${swordDone}/${swordTotal}`;
    const bagEl = document.getElementById("bagCount");
    if (bagEl) bagEl.textContent = `${bagDone}/${bagTotal}`;
    const bottleEl = document.getElementById("bottleCount");
    if (bottleEl) bottleEl.textContent = `${bottleDone}/${bottleTotal}`;

    updateRegionButtonStates();
}

function setBackupMsg(t) {
    const el = document.getElementById("backupMsg");
    if (el) el.textContent = t;
}

// ==================== EVENTOS (um único DOMContentLoaded) ====================
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
            this.classList.add("active");

            currentFilter = this.dataset.type;
            applyGlobalFilter();
        });
    });

    document.querySelectorAll(".age-btn[data-age]").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".age-btn[data-age]").forEach(b => b.classList.remove("active"));
            this.classList.add("active");

            currentAge = this.dataset.age;
            applyGlobalFilter();
        });
    });

    const pendingBtn = document.getElementById("pendingBtn");
    if (pendingBtn) {
        pendingBtn.addEventListener("click", function () {
            currentPending = !currentPending;
            this.classList.toggle("active", currentPending);
            applyGlobalFilter();
        });
    }

    // ---- Backup do progresso ----
    const exportBtn = document.getElementById("exportBtn");
    if (exportBtn) {
        exportBtn.addEventListener("click", () => {
            const data = { app: "oot-companion", version: 1, exportedAt: new Date().toISOString(), progress };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "oot-progresso-" + new Date().toISOString().slice(0, 10) + ".json";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            setBackupMsg("Backup salvo. Guarde o arquivo em um lugar seguro (Drive, e-mail, WhatsApp).");
        });
    }
    const importBtn = document.getElementById("importBtn");
    const importFile = document.getElementById("importFile");
    if (importBtn && importFile) {
        importBtn.addEventListener("click", () => importFile.click());
        importFile.addEventListener("change", () => {
            const file = importFile.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const data = JSON.parse(reader.result);
                    const imported = data && data.progress ? data.progress : data;
                    if (!imported || typeof imported !== "object" || Array.isArray(imported)) throw new Error("formato");
                    const keys = Object.keys(imported).filter(k => imported[k] === true);
                    if (!keys.length && !confirm("Esse backup está vazio. Quer mesmo substituir o seu progresso por ele?")) return;
                    if (!confirm("Importar " + keys.length + " itens marcados? Isso SUBSTITUI o progresso atual deste aparelho.")) return;
                    const clean = {};
                    keys.forEach(k => { clean[k] = true; });
                    localStorage.setItem("ootProgress", JSON.stringify(clean));
                    location.reload();
                } catch (e) {
                    setBackupMsg("Não consegui ler esse arquivo. Use um backup gerado pelo próprio app.");
                }
                importFile.value = "";
            };
            reader.readAsText(file);
        });
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            applyGlobalFilter();
        });
    }
});

// Inicialização
generateRegions();
updateProgress();
console.log("App carregado");
