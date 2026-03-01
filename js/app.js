/**
 * Main application Orchestrator.
 */

class App {
    constructor() {
        this.currentClass = null;
        this.generatedGroups = [];
        this.manualGroups = [];
        this.currentManualSelection = [];

        // UI Elements
        this.els = {
            classList: document.getElementById('class-list'),
            welcomeView: document.getElementById('welcome-view'),
            dashboardView: document.getElementById('dashboard-view'),
            className: document.getElementById('view-class-name'),
            classDesc: document.getElementById('view-class-desc'),
            memberList: document.getElementById('member-list'),
            countMembers: document.getElementById('count-members'),
            inputNewMember: document.getElementById('input-new-member'),
            inputImport: document.getElementById('input-import'),
            selectMode: document.getElementById('select-mode'),
            labelMode: document.getElementById('label-mode-value'),
            inputModeValue: document.getElementById('input-mode-value'),
            btnGenerate: document.getElementById('btn-generate'),
            resultsArea: document.getElementById('results-area'),
            exportActions: document.getElementById('export-actions'),

            // Buttons
            btnNewClass: document.getElementById('btn-new-class'),
            btnEditClass: document.getElementById('btn-edit-class'),
            btnDeleteClass: document.getElementById('btn-delete-class'),
            btnExportPdf: document.getElementById('btn-export-pdf'),
            btnExportExcel: document.getElementById('btn-export-excel'),

            // Modals
            modalClass: document.getElementById('modal-class'),
            modalTitle: document.getElementById('modal-title'),
            modalInputName: document.getElementById('modal-input-name'),
            modalInputDesc: document.getElementById('modal-input-desc'),
            btnModalCancel: document.getElementById('btn-modal-cancel'),
            btnModalSave: document.getElementById('btn-modal-save'),

            // Tabs & Panels
            tabAuto: document.getElementById('tab-auto'),
            tabManual: document.getElementById('tab-manual'),
            panelAuto: document.getElementById('panel-auto'),
            panelManual: document.getElementById('panel-manual'),

            // Manual Grouping UI
            pool: document.getElementById('available-members-pool'),
            selection: document.getElementById('current-manual-selection'),
            btnValidateManual: document.getElementById('btn-add-manual-group'),
            manualGroupsList: document.getElementById('manual-groups-list'),
            countRemaining: document.getElementById('count-remaining'),

            // History
            historySection: document.getElementById('history-section'),
            projectHistory: document.getElementById('project-history'),

            // Theme
            themeToggle: document.getElementById('theme-toggle'),
            themeIconLight: document.getElementById('theme-icon-light'),
            themeIconDark: document.getElementById('theme-icon-dark')
        };

        this.init();
    }

    init() {
        this.applySavedTheme();
        this.renderClassList();
        this.setupEventListeners();
        lucide.createIcons();
    }

    setupEventListeners() {
        // App controls
        this.els.btnNewClass.addEventListener('click', () => this.showClassModal());
        this.els.btnEditClass.addEventListener('click', () => this.showClassModal(this.currentClass));
        this.els.btnDeleteClass.addEventListener('click', () => this.confirmDeleteClass());

        // Members
        this.els.inputNewMember.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.value.trim()) {
                this.addMember(e.target.value.trim());
                e.target.value = '';
            }
        });
        this.els.inputImport.addEventListener('change', (e) => this.handleImport(e));

        // Modal
        this.els.btnModalCancel.addEventListener('click', () => this.hideModal());
        this.els.btnModalSave.addEventListener('click', () => this.saveClassFromModal());

        // Mode Toggling
        this.els.selectMode.addEventListener('change', () => {
            this.els.labelMode.textContent = this.els.selectMode.value === 'FIXED_GROUPS' ? 'Combien de groupes ?' : 'Membres par groupe ?';
        });

        // Action
        this.els.btnGenerate.addEventListener('click', () => this.generate());

        // Exports
        this.els.btnExportPdf.addEventListener('click', () => {
            const data = this.getGroupsWithLabels();
            ExportManager.exportToPDF(this.currentClass.name, this.currentClass.description, data);
        });
        this.els.btnExportExcel.addEventListener('click', () => {
            ExportManager.exportToExcel(this.currentClass.name, this.generatedGroups);
        });

        // Tabs
        this.els.tabAuto.addEventListener('click', () => this.switchTab('auto'));
        this.els.tabManual.addEventListener('click', () => this.switchTab('manual'));

        // Manual Selection
        this.els.btnValidateManual.addEventListener('click', () => this.validateManualGroup());

        // Theme Toggle
        this.els.themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // --- THEME LOGIC ---

    toggleTheme() {
        const isLight = document.body.classList.toggle('light-mode');
        localStorage.setItem('theme-pref', isLight ? 'light' : 'dark');
    }

    applySavedTheme() {
        const pref = localStorage.getItem('theme-pref');
        if (pref === 'light') {
            document.body.classList.add('light-mode');
        }
    }

    // --- VIEW LOGIC ---

    renderClassList() {
        const classes = StorageManager.getAllClasses();
        this.els.classList.innerHTML = classes.length === 0
            ? `<div class="text-center py-10 text-gray-500"><p class="text-sm">Aucune classe enregistrée</p></div>`
            : classes.map(c => `
                <button onclick="app.loadClass('${c.id}')" class="w-full p-4 glass-panel text-left hover:bg-white/10 transition-all flex items-center justify-between group">
                    <div>
                        <p class="font-bold text-white truncate w-48">${c.name}</p>
                        <p class="text-xs text-gray-400">${c.members.length} membres</p>
                    </div>
                </button>
            `).join('');
    }

    renderMembers() {
        if (!this.currentClass) return;
        this.els.countMembers.textContent = this.currentClass.members.length;
        this.els.memberList.innerHTML = this.currentClass.members.map(m => `
            <div class="flex justify-between items-center p-2 rounded hover:bg-white/5 group bg-white/5 border border-white/5 stagger-item">
                <span class="text-sm">${m.name}</span>
                <button onclick="app.removeMember('${m.id}')" class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
        `).join('');
        lucide.createIcons();
    }

    loadClass(id) {
        const c = StorageManager.getClassById(id);
        if (!c) return;
        this.currentClass = c;

        // Reset results when loading new class
        this.generatedGroups = [];
        this.els.resultsArea.innerHTML = '';
        this.els.exportActions.classList.add('hidden-section');

        // Update UI
        this.els.className.textContent = c.name;
        this.els.classDesc.textContent = c.description || 'Pas de description.';
        this.els.welcomeView.classList.replace('active-section', 'hidden-section');
        this.els.dashboardView.classList.replace('hidden-section', 'active-section');

        this.renderMembers();
        this.renderHistory();
        this.resetManualGrouping();
    }

    switchTab(tab) {
        if (tab === 'auto') {
            this.els.tabAuto.classList.add('border-ensea-cyan', 'bg-white/5', 'text-white');
            this.els.tabAuto.classList.remove('border-transparent', 'text-gray-500');
            this.els.tabManual.classList.remove('border-ensea-cyan', 'bg-white/5', 'text-white');
            this.els.tabManual.classList.add('border-transparent', 'text-gray-500');
            this.els.panelAuto.classList.remove('hidden');
            this.els.panelManual.classList.add('hidden');
        } else {
            this.els.tabManual.classList.add('border-ensea-cyan', 'bg-white/5', 'text-white');
            this.els.tabManual.classList.remove('border-transparent', 'text-gray-500');
            this.els.tabAuto.classList.remove('border-ensea-cyan', 'bg-white/5', 'text-white');
            this.els.tabAuto.classList.add('border-transparent', 'text-gray-500');
            this.els.panelManual.classList.remove('hidden');
            this.els.panelAuto.classList.add('hidden');
            this.renderManualPool();
        }
        lucide.createIcons();
    }

    resetManualGrouping() {
        this.manualGroups = [];
        this.currentManualSelection = [];
        this.renderManualPool();
        this.renderManualSelection();
        this.renderManualGroupsSummary();
    }

    renderManualPool() {
        if (!this.currentClass) return;

        const assignedIds = new Set([
            ...this.manualGroups.flatMap(g => g.map(m => m.id)),
            ...this.currentManualSelection.map(m => m.id)
        ]);

        const available = this.currentClass.members.filter(m => !assignedIds.has(m.id));
        this.els.countRemaining.textContent = available.length;

        this.els.pool.innerHTML = available.map(m => `
            <button onclick="app.toggleManualSelection('${m.id}')" class="text-[10px] p-2 glass-panel hover:bg-ensea-cyan/20 text-left truncate border-white/5 bg-white/5">
                ${m.name}
            </button>
        `).join('');
    }

    toggleManualSelection(id) {
        const member = this.currentClass.members.find(m => m.id === id);
        if (!member) return;

        const idx = this.currentManualSelection.findIndex(m => m.id === id);
        if (idx === -1) {
            this.currentManualSelection.push(member);
        } else {
            this.currentManualSelection.splice(idx, 1);
        }
        this.renderManualSelection();
        this.renderManualPool();
    }

    renderManualSelection() {
        this.els.btnValidateManual.disabled = this.currentManualSelection.length === 0;

        if (this.currentManualSelection.length === 0) {
            this.els.selection.innerHTML = '<span class="text-[10px] text-gray-600 italic m-auto">Aucun membre sélectionné</span>';
            return;
        }

        this.els.selection.innerHTML = this.currentManualSelection.map(m => `
            <div class="flex items-center gap-2 bg-ensea-cyan/20 px-2 py-1 rounded text-[10px] border border-ensea-cyan/30">
                <span>${m.name}</span>
                <i data-lucide="x" class="w-3 h-3 cursor-pointer hover:text-red-400" onclick="app.toggleManualSelection('${m.id}')"></i>
            </div>
        `).join('');
        lucide.createIcons();
    }

    validateManualGroup() {
        if (this.currentManualSelection.length === 0) return;
        this.manualGroups.push([...this.currentManualSelection]);
        this.currentManualSelection = [];
        this.renderManualSelection();
        this.renderManualGroupsSummary();
        this.renderManualPool();
    }

    renderManualGroupsSummary() {
        if (this.manualGroups.length === 0) {
            this.els.manualGroupsList.innerHTML = '';
            return;
        }

        this.els.manualGroupsList.innerHTML = `
            <p class="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Groupes validés (${this.manualGroups.length})</p>
            <div class="space-y-1">
                ${this.manualGroups.map((g, idx) => `
                    <div class="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                        <span class="text-[10px] font-bold">Groupe Manuel ${idx + 1} (${g.length} pers.)</span>
                        <button onclick="app.removeManualGroup(${idx})" class="text-gray-500 hover:text-red-400 p-1">
                            <i data-lucide="trash-2" class="w-3 h-3"></i>
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
        lucide.createIcons();
    }

    removeManualGroup(index) {
        this.manualGroups.splice(index, 1);
        this.renderManualGroupsSummary();
        this.renderManualPool();
    }

    renderHistory() {
        if (!this.currentClass) return;
        const projects = this.currentClass.projects || [];

        if (projects.length > 0) {
            this.els.historySection.classList.remove('hidden');
            this.els.projectHistory.innerHTML = projects.map((p, idx) => `
                <div class="glass-panel p-3 text-xs flex flex-col gap-1 hover:border-ensea-cyan/50 transition-colors group cursor-pointer" onclick="app.viewHistoricalProject(${idx})">
                    <div class="flex justify-between items-start">
                        <span class="font-bold text-gray-200 truncate pr-2">${p.title || 'Projet sans titre'}</span>
                        <span class="text-[9px] text-gray-500 whitespace-nowrap">${new Date(p.date).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-[10px] text-gray-400 opacity-60">${p.groups.length} groupes</span>
                        <button onclick="event.stopPropagation(); app.deleteProject(${idx})" class="text-red-500/70 hover:text-red-500 transition-all p-1" title="Supprimer ce projet">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </div>
            `).reverse().join('');
            lucide.createIcons();
        } else {
            this.els.historySection.classList.add('hidden');
        }
    }

    // --- DATA LOGIC ---

    addMember(name) {
        const member = { id: crypto.randomUUID(), name };
        this.currentClass.members.push(member);
        StorageManager.saveClass(this.currentClass);
        this.renderMembers();
        this.renderClassList();
    }

    removeMember(memberId) {
        this.currentClass.members = this.currentClass.members.filter(m => m.id !== memberId);
        StorageManager.saveClass(this.currentClass);
        this.renderMembers();
        this.renderClassList();
    }

    async handleImport(e) {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const newMembers = await DataParser.parseFile(file);
            this.currentClass.members = [...this.currentClass.members, ...newMembers];
            StorageManager.saveClass(this.currentClass);
            this.renderMembers();
            this.renderClassList();
        } catch (err) {
            alert("Erreur lors de l'import : " + err.message);
        }
        e.target.value = '';
    }

    // --- MODAL LOGIC ---

    showClassModal(cls = null) {
        this.editingId = cls ? cls.id : null;
        this.els.modalTitle.textContent = cls ? 'Modifier la Classe' : 'Nouvelle Classe';
        this.els.modalInputName.value = cls ? cls.name : '';
        this.els.modalInputDesc.value = cls ? cls.description : '';
        this.els.modalClass.classList.remove('hidden');
    }

    hideModal() {
        this.els.modalClass.classList.add('hidden');
    }

    saveClassFromModal() {
        const name = this.els.modalInputName.value.trim();
        const description = this.els.modalInputDesc.value.trim();

        if (!name) return alert("Le nom est requis");

        const data = {
            id: this.editingId,
            name,
            description,
            members: this.editingId ? this.currentClass.members : []
        };

        const saved = StorageManager.saveClass(data);
        this.hideModal();
        this.renderClassList();
        this.loadClass(saved.id);
    }

    confirmDeleteClass() {
        if (confirm(`Supprimer la classe "${this.currentClass.name}" ?`)) {
            StorageManager.deleteClass(this.currentClass.id);
            this.currentClass = null;
            this.els.dashboardView.classList.replace('active-section', 'hidden-section');
            this.els.welcomeView.classList.replace('hidden-section', 'active-section');
            this.renderClassList();
        }
    }

    // --- ENGINE LOGIC ---

    generate() {
        const members = this.currentClass.members;
        if (members.length === 0) return alert("Ajoutez des membres avant de lancer.");

        // Find assigned members from manual grouping
        const assignedIds = new Set(this.manualGroups.flatMap(g => g.map(m => m.id)));
        const remainingMembers = members.filter(m => !assignedIds.has(m.id));

        const mode = this.els.selectMode.value;
        const value = parseInt(this.els.inputModeValue.value);

        if (isNaN(value) || value < 1) return alert("Valeur invalide.");

        let randomGroups = [];
        if (remainingMembers.length > 0) {
            if (mode === 'FIXED_GROUPS') {
                randomGroups = AllocationEngine.distributeByCount(remainingMembers, value);
            } else {
                randomGroups = AllocationEngine.distributeBySize(remainingMembers, value);
            }
        }

        // Combine manual and random groups
        this.generatedGroups = [...this.manualGroups, ...randomGroups];
        this.renderResults();
    }

    renderResults() {
        const getInitials = (name) => {
            const parts = name.trim().split(/\s+/);
            if (parts.length === 0) return "?";
            if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
            return (parts[0][0] + (parts[parts.length - 1][0] || "")).toUpperCase();
        };

        const totalMembers = this.generatedGroups.reduce((acc, g) => acc + g.length, 0);
        const sessionTitle = document.getElementById('global-session-name')?.value || "";

        let html = `
            <div class="glass-panel p-6 mb-8 stagger-item bg-white/5 border-white/10 flex items-center gap-6">
                <div class="w-16 h-16 bg-ensea-blue/10 rounded-full flex items-center justify-center border border-ensea-blue/10">
                    <i data-lucide="graduation-cap" class="w-8 h-8 text-ensea-cyan"></i>
                </div>
                <div class="flex-1">
                    <div class="flex flex-col gap-1 mb-3">
                        <label class="text-[10px] font-bold text-ensea-cyan uppercase tracking-widest pl-1 opacity-70">Classe : ${this.currentClass.name} — Nom du Projet / Session</label>
                        <input type="text" id="global-session-name" placeholder="Ex: Projet Architecture Mobile 2024" 
                            class="bg-transparent border-none text-2xl font-black text-white focus:ring-0 placeholder:text-white/10 p-1 w-full"
                            value="${sessionTitle}">
                    </div>
                    <div class="flex flex-wrap gap-4 text-xs text-gray-400 font-semibold">
                        <span class="flex items-center gap-2"><i data-lucide="users" class="w-4 h-4 text-gray-500"></i> ${totalMembers} étudiants</span>
                        <span class="flex items-center gap-2"><i data-lucide="layers" class="w-4 h-4 text-gray-500"></i> ${this.generatedGroups.length} groupes</span>
                        <span class="flex items-center gap-2"><i data-lucide="calendar" class="w-4 h-4 text-gray-500"></i> ${new Date().toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
                <button onclick="app.saveCurrentProject()" class="glass-btn p-3 rounded-xl hover:scale-105 transition-transform" title="Enregistrer l'historique">
                    <i data-lucide="save" class="w-6 h-6"></i>
                </button>
            </div>

            <div class="flex items-center gap-3 mb-6 px-2 text-white">
                <i data-lucide="list" class="w-5 h-5 text-ensea-cyan"></i>
                <h3 class="text-lg font-bold">Composition des groupes</h3>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        `;

        html += this.generatedGroups.map((group, idx) => `
            <div class="glass-panel p-5 bg-white/5 border-white/10 hover:border-ensea-cyan/30 transition-all stagger-item" style="animation-delay: ${idx * 0.05}s">
                <div class="flex items-center justify-between mb-6">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-ensea-blue/20 rounded-full flex items-center justify-center border border-ensea-blue/30">
                            <i data-lucide="users" class="w-5 h-5 text-ensea-cyan"></i>
                        </div>
                        <span class="text-base font-extrabold text-white">Groupe ${idx + 1}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-[10px] font-bold bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/5">
                            ${group.length} membres
                        </span>
                        <button onclick="app.removeGroupFromResult(${idx})" class="p-1.5 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 rounded-lg transition-colors" title="Supprimer ce groupe">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
                <div class="space-y-2">
                    ${group.map((m, i) => `
                        <div class="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 group/member hover:bg-white/10 transition-colors">
                            <div class="w-8 h-8 bg-ensea-cyan/10 text-ensea-cyan rounded-full flex items-center justify-center text-[9px] font-black border border-ensea-cyan/20">
                                ${getInitials(m.name)}
                            </div>
                            <span class="text-sm text-gray-300 font-bold uppercase group-hover/member:text-white transition-colors">
                                ${m.name}
                            </span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');

        html += `</div>`;

        this.els.resultsArea.innerHTML = html;
        this.els.exportActions.classList.remove('hidden-section');
        lucide.createIcons();
    }

    removeGroupFromResult(index) {
        if (confirm("Voulez-vous supprimer ce groupe de la liste actuelle ?")) {
            this.generatedGroups.splice(index, 1);
            this.renderResults();
        }
    }

    saveCurrentProject() {
        const title = document.getElementById('global-session-name').value.trim();
        if (!title) return alert("Veuillez donner un nom à ce projet avant de l'enregistrer.");

        if (!this.currentClass.projects) this.currentClass.projects = [];

        const project = {
            id: crypto.randomUUID(),
            title: title,
            date: new Date().toISOString(),
            groups: this.generatedGroups
        };

        this.currentClass.projects.push(project);
        StorageManager.saveClass(this.currentClass);
        this.renderHistory();

        // Petit feedback visuel
        const btn = document.querySelector('[onclick="app.saveCurrentProject()"]');
        btn.innerHTML = '<i data-lucide="check" class="w-4 h-4 text-green-400"></i> Enregistré !';
        lucide.createIcons();
    }

    viewHistoricalProject(index) {
        const project = this.currentClass.projects[index];
        this.generatedGroups = project.groups;
        this.renderResults();
        document.getElementById('global-session-name').value = project.title;
        // Changer le texte du bouton d'enregistrement
        const btn = document.querySelector('[onclick="app.saveCurrentProject()"]');
        if (btn) btn.innerHTML = '<i data-lucide="refresh-cw" class="w-4 h-4"></i> Recharger Original';
        lucide.createIcons();
    }

    deleteProject(index) {
        if (confirm("Supprimer ce projet de l'historique ?")) {
            this.currentClass.projects.splice(index, 1);
            StorageManager.saveClass(this.currentClass);
            this.renderHistory();
        }
    }

    getGroupsWithLabels() {
        const sessionTitle = document.getElementById('global-session-name')?.value.trim() || "";
        return {
            sessionTitle,
            groups: this.generatedGroups.map((group, idx) => ({
                members: group,
                label: "" // Plus de label individuel
            }))
        };
    }
}

// Global instance
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.app = new App();
    } catch (e) {
        console.error("App initialization failed:", e);
    }
});
