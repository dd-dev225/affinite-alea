/**
 * Logic for persistent storage using localStorage with 'affinite_alea_' prefix.
 */

const STORAGE_KEY = 'affinite_alea_data';

class StorageManager {
    static getAllClasses() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    static saveClass(classData) {
        const classes = this.getAllClasses();
        const index = classes.findIndex(c => c.id === classData.id);
        
        if (index !== -1) {
            classes[index] = { ...classes[index], ...classData, updatedAt: new Date().toISOString() };
        } else {
            classData.id = classData.id || crypto.randomUUID();
            classData.createdAt = new Date().toISOString();
            classData.updatedAt = new Date().toISOString();
            classes.push(classData);
        }
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
        return classData;
    }

    static deleteClass(id) {
        let classes = this.getAllClasses();
        classes = classes.filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
    }

    static getClassById(id) {
        const classes = this.getAllClasses();
        return classes.find(c => c.id === id);
    }
}

window.StorageManager = StorageManager;
