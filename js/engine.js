/**
 * Core engine for shuffling and group generation.
 */

class AllocationEngine {
    /**
     * Fisher-Yates (Knuth) Shuffle Algorithm.
     */
    static shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    /**
     * Splits members into a specific number of groups.
     */
    static distributeByCount(members, count) {
        const shuffled = this.shuffle(members);
        const groups = Array.from({ length: count }, () => []);

        shuffled.forEach((member, index) => {
            groups[index % count].push(member);
        });

        return groups;
    }

    /**
     * Splits members into groups of a specific size.
     */
    static distributeBySize(members, size) {
        const shuffled = this.shuffle(members);
        const groups = [];

        for (let i = 0; i < shuffled.length; i += size) {
            groups.push(shuffled.slice(i, i + size));
        }

        return groups;
    }
}

window.AllocationEngine = AllocationEngine;
