/**
 * Handles loading levels from levels.json and managing level state
 */
export class LevelLoader {
    constructor() {
        this.levels = [];
        this.isLoaded = false;
    }

    async load() {
        if (this.isLoaded && this.levels.length > 0) return;

        // Initial fallback to prevent crashes if accessed before fetch completes
        if (this.levels.length === 0) {
            this.levels = [
                {
                    level: 1,
                    containers: [
                        { capacity: 4, balls: ["#ff0000", "#ff5555", "#00ff00", "#00aa00"] },
                        { capacity: 4, balls: ["#00ff00", "#00aa00", "#ff0000", "#ff5555"] },
                        { capacity: 4, balls: [] }
                    ]
                }
            ];
        }

        try {
            const response = await fetch('./assets/levels.json');
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data) && data.length > 0) {
                    this.levels = data;
                }
            }
            this.isLoaded = true;
            console.log("LevelLoader: Levels ready", this.levels.length);
        } catch (e) {
            console.warn("LevelLoader: Fetch failed, using fallback levels", e);
            this.isLoaded = true;
        }
    }

    getLevel(index) {
        if (!this.levels || this.levels.length === 0) {
            console.warn("LevelLoader: Accessing levels before load, returning empty level");
            return { level: 1, containers: [{ capacity: 4, balls: [] }, { capacity: 4, balls: [] }] };
        }
        // Human-friendly 1-based index
        const actualIndex = (index - 1) % this.levels.length;
        const level = this.levels[actualIndex];
        return JSON.parse(JSON.stringify(level));
    }

    getMaxLevels() {
        return this.levels.length;
    }
}

export const instance = new LevelLoader();
