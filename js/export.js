/**
 * Logique d'exportation pour PDF et Excel.
 */

class ExportManager {
    /**
     * Exporte les groupes en PDF via une fenêtre d'impression.
     * Design inspiré du style "Clean Academic" (Gris clair, badges d'initiales, cartes épurées).
     */
    static exportToPDF(className, description, data) {
        if (!data || !data.groups || data.groups.length === 0) {
            alert("Aucun groupe à exporter.");
            return;
        }

        const { sessionTitle, groups } = data;
        const totalMembers = groups.reduce((acc, g) => acc + (g.members ? g.members.length : 0), 0);

        // Fonction pour obtenir les initiales
        const getInitials = (name) => {
            const parts = name.trim().split(/\s+/);
            if (parts.length === 0) return "?";
            if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        };

        let html = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <title>Rapport - ${sessionTitle || className}</title>
                <link rel="preconnect" href="https://fonts.googleapis.com">
                <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
                <style>
                    :root {
                        --bg-main: #ffffff;
                        --bg-card: #fdfdfe;
                        --text-dark: #002d57;
                        --text-muted: #6b7280;
                        --accent-blue: #004b90;
                        --accent-cyan: #00b5e2;
                        --row-bg: #f8fbff;
                    }
                    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; }
                    body { 
                        font-family: 'Inter', system-ui, sans-serif; 
                        padding: 15mm; 
                        color: var(--text-dark); 
                        background: var(--bg-main); 
                        line-height: 1.4; 
                        margin: 0;
                        font-size: 10pt;
                    }

                    /* Header Card */
                    .header-card {
                        background: var(--bg-card);
                        border-radius: 16px;
                        padding: 25px 30px;
                        display: flex;
                        align-items: center;
                        gap: 25px;
                        margin-bottom: 30px;
                        border: 1px solid #e5e7eb;
                    }
                    .icon-circle {
                        width: 60px;
                        height: 60px;
                        background: #ffffff;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
                    }
                    .header-content h1 {
                        margin: 0;
                        font-size: 20pt;
                        font-weight: 800;
                        letter-spacing: -0.02em;
                    }
                    .header-stats {
                        display: flex;
                        gap: 20px;
                        margin-top: 10px;
                        color: var(--text-dark);
                        font-weight: 600;
                        font-size: 10pt;
                    }
                    .stat-item {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                    }

                    /* Divider */
                    .section-divider {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        margin-bottom: 20px;
                        padding-bottom: 10px;
                        border-bottom: 1px solid #f3f4f6;
                        color: var(--text-dark);
                    }
                    .section-divider h2 {
                        font-size: 13pt;
                        font-weight: 700;
                        margin: 0;
                    }

                    /* Group Card */
                    .groups-grid {
                        display: grid;
                        grid-template-columns: 1fr;
                        gap: 20px;
                    }
                    .group-card {
                        border: 1px solid #e5e7eb;
                        border-radius: 16px;
                        padding: 20px;
                        page-break-inside: avoid;
                    }
                    .group-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 15px;
                    }
                    .group-title-box {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                    }
                    .group-icon {
                        width: 36px;
                        height: 36px;
                        background: var(--accent-cyan);
                        color: white;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 14pt;
                    }
                    .group-name {
                        font-weight: 800;
                        font-size: 12pt;
                    }
                    .member-pill {
                        background: #f3f4f6;
                        color: var(--text-dark);
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 8.5pt;
                        font-weight: 700;
                    }

                    /* Member List */
                    .member-list {
                        display: flex;
                        flex-direction: column;
                        gap: 8px;
                    }
                    .member-row {
                        background: var(--row-bg);
                        padding: 10px 15px;
                        border-radius: 8px;
                        display: flex;
                        align-items: center;
                        gap: 12px;
                    }
                    .initials-avatar {
                        width: 28px;
                        height: 28px;
                        background: var(--accent-cyan);
                        color: white;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 7.5pt;
                        font-weight: 800;
                        flex-shrink: 0;
                        opacity: 0.9;
                    }
                    .member-name {
                        font-weight: 700;
                        font-size: 10pt;
                        text-transform: uppercase;
                    }

                    .footer {
                        margin-top: 40px;
                        text-align: center;
                        font-size: 8pt;
                        color: var(--text-muted);
                    }

                    @media print {
                        body { padding: 0mm; }
                        @page { margin: 15mm; }
                        .header-card { background-color: var(--bg-card) !important; }
                        .member-row { background-color: var(--row-bg) !important; }
                    }
                </style>
            </head>
            <body>
                <header class="header-card">
                    <div class="icon-circle">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                    </div>
                    <div class="header-content">
                        <div style="font-size: 8.5pt; color: var(--accent-cyan); font-weight: 800; text-transform: uppercase; margin-bottom: 2px; letter-spacing: 0.05em;">Classe : ${className}</div>
                        <h1 style="margin: 0; line-height: 1.2;">${sessionTitle || "Répartition des Groupes"}</h1>
                        <div class="header-stats">
                            <div class="stat-item">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                                ${totalMembers} étudiants
                            </div>
                            <div class="stat-item">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                                ${groups.length} groupes
                            </div>
                            <div class="stat-item">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                                ${new Date().toLocaleDateString('fr-FR')}
                            </div>
                        </div>
                    </div>
                </header>

                <div class="section-divider">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
                    <h2>Composition des groupes</h2>
                </div>

                <div class="groups-grid">
                    ${groups.map((g, idx) => `
                        <div class="group-card">
                            <div class="group-header">
                                <div class="group-title-box">
                                    <div class="group-icon">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                                    </div>
                                    <span class="group-name">Groupe ${idx + 1}</span>
                                </div>
                                <span class="member-pill">${g.members.length} membres</span>
                            </div>
                            <div class="member-list">
                                ${g.members.map((m) => `
                                    <div class="member-row">
                                        <div class="initials-avatar">${getInitials(m.name)}</div>
                                        <div class="member-name">${m.name}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>

                <footer class="footer">
                    Made with love by Dedson • AFFINITÉ ALEA
                </footer>

                <script>
                    window.onload = () => {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `;

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(html);
            printWindow.document.close();
        } else {
            alert("Veuillez autoriser les fenêtres surgissantes pour l'export.");
        }
    }

    static exportToExcel(className, groups) {
        const data = [];
        const maxLen = Math.max(...groups.map(g => g.length));
        const header = groups.map((_, i) => `Groupe ${i + 1}`);
        data.push(header);
        for (let i = 0; i < maxLen; i++) {
            const row = groups.map(group => group[i] ? group[i].name : '');
            data.push(row);
        }
        const ws = XLSX.utils.aoa_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Répartition");
        XLSX.writeFile(wb, `Repartition_${className.replace(/\s+/g, '_')}.xlsx`);
    }
}

window.ExportManager = ExportManager;
