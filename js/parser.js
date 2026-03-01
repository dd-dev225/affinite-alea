/**
 * Parser for Excel, CSV, and TXT files using SheetJS.
 */

class DataParser {
    static async parseFile(file) {
        const extension = file.name.split('.').pop().toLowerCase();

        if (extension === 'txt') {
            return this.parseTXT(file);
        } else {
            return this.parseExcel(file);
        }
    }

    static parseTXT(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target.result;
                const members = text.split(/\r?\n/)
                    .map(name => name.trim())
                    .filter(name => name !== '')
                    .map(name => ({ id: crypto.randomUUID(), name }));
                resolve(members);
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    static parseExcel(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

                    // Flatten or find the first column with names
                    const members = jsonData
                        .flat()
                        .filter(cell => cell && typeof cell === 'string' && cell.trim() !== '')
                        .map(name => ({ id: crypto.randomUUID(), name: name.trim() }));

                    resolve(members);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }
}

window.DataParser = DataParser;
