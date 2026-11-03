import type { UserProfile } from '../domain/user';
import type { Job } from '../domain/job';
import type { Application } from '../domain/application';
import type { Person } from '../domain/person';
import type { Action } from '../domain/action';
import type { Engagement } from '../domain/engagement';
import type { Artifact } from '../domain/artifact';
import type { CompanyResearchData } from '../domain/research';
import type { StarStory } from '../domain/star';
import type { Suggestion } from '../domain/suggestion';

// Backup file structure for export/import
interface JobOSBackup {
    meta: { version: number; date: string; appName: string };
    data: Record<string, unknown>;
}

const STORAGE_KEYS = {
    JOBS: 'job_os_jobs',
    APPLICATIONS: 'job_os_applications',
    PEOPLE: 'job_os_people',
    ACTIONS: 'job_os_actions',
    ENGAGEMENTS: 'job_os_engagements',
    ARTIFACTS: 'job_os_artifacts',
    USER_PROFILE: 'job_os_user_profile',
    SUGGESTIONS: 'job_os_suggestions',
    STREAK_DATA: 'job_os_streak_data',
    COMPANY_RESEARCH: 'job_os_company_research',
    STAR_STORIES: 'job_os_star_stories',
};

// Per-user namespace, set at login and kept for the session
let _userId = 'anon';
const pKey = (k: string) => `${k}__${_userId}`;

// Streak data interface for persistence
export interface PersistedStreakData {
    bestStreak: number;
    bestStreakDate: string;
}

// Raw list access. All keys are namespaced per user.
const get = <T>(key: string): T[] => {
    const data = localStorage.getItem(pKey(key));
    return data ? JSON.parse(data) : [];
};

const set = <T>(key: string, data: T[]) => {
    localStorage.setItem(pKey(key), JSON.stringify(data));
};

// Every entity list works the same way: read the whole list, upsert by id,
// filter by id to delete. One helper instead of nine copies of that pattern.
const collection = <T extends { id: string }>(key: string) => ({
    all: () => get<T>(key),
    save: (item: T) => {
        const items = get<T>(key);
        const index = items.findIndex(i => i.id === item.id);
        if (index >= 0) items[index] = item;
        else items.push(item);
        set(key, items);
    },
    remove: (id: string) => set(key, get<T>(key).filter(i => i.id !== id)),
});

const jobs = collection<Job>(STORAGE_KEYS.JOBS);
const applications = collection<Application>(STORAGE_KEYS.APPLICATIONS);
const people = collection<Person>(STORAGE_KEYS.PEOPLE);
const actions = collection<Action>(STORAGE_KEYS.ACTIONS);
const engagements = collection<Engagement>(STORAGE_KEYS.ENGAGEMENTS);
const artifacts = collection<Artifact>(STORAGE_KEYS.ARTIFACTS);
const suggestions = collection<Suggestion>(STORAGE_KEYS.SUGGESTIONS);
const starStories = collection<StarStory>(STORAGE_KEYS.STAR_STORIES);

export const StorageService = {
    // Jobs. Deleting a job also deletes its application, or the board
    // ends up pointing at jobs that no longer exist.
    getJobs: jobs.all,
    saveJob: jobs.save,
    deleteJob: (id: string) => {
        jobs.remove(id);
        set(STORAGE_KEYS.APPLICATIONS,
            get<Application>(STORAGE_KEYS.APPLICATIONS).filter(a => a.jobId !== id));
    },

    getApplications: applications.all,
    saveApplication: applications.save,

    getPeople: people.all,
    savePerson: people.save,
    deletePerson: people.remove,

    getActions: actions.all,
    saveAction: actions.save,

    getEngagements: engagements.all,
    saveEngagement: engagements.save,

    getArtifacts: artifacts.all,
    saveArtifact: artifacts.save,
    deleteArtifact: artifacts.remove,

    getSuggestions: suggestions.all,
    saveSuggestion: suggestions.save,
    deleteSuggestion: suggestions.remove,

    // Streak Data
    getStreakData: (): PersistedStreakData => {
        const data = localStorage.getItem(pKey(STORAGE_KEYS.STREAK_DATA));
        return data ? JSON.parse(data) : { bestStreak: 0, bestStreakDate: '' };
    },
    saveStreakData: (data: PersistedStreakData) => {
        localStorage.setItem(pKey(STORAGE_KEYS.STREAK_DATA), JSON.stringify(data));
    },

    setUserId: (id: string) => {
        _userId = id;
    },

    initialize: (force: boolean = false) => {
        // 1. Cleanup Orphans: Remove applications that point to non-existent jobs
        const currentJobs = get<Job>(STORAGE_KEYS.JOBS);
        const apps = get<Application>(STORAGE_KEYS.APPLICATIONS);
        const jobIds = new Set(currentJobs.map(j => j.id));

        const validApps = apps.filter(a => jobIds.has(a.jobId));
        if (validApps.length !== apps.length) {
            set(STORAGE_KEYS.APPLICATIONS, validApps);
        }

        if (force || !localStorage.getItem(pKey(STORAGE_KEYS.JOBS))) {
            const seedJobs: Job[] = [
                {
                    id: 'job-1',
                    title: 'Senior Product Engineer',
                    company: 'TechCorp',
                    location: 'Remote',
                    isRemote: true,
                    source: 'LinkedIn',
                    description: 'We are looking for a product-minded engineer to lead our core team. React/Node/TS stack.',
                    dateAdded: new Date().toISOString()
                },
                {
                    id: 'job-2',
                    title: 'Founding Engineer',
                    company: 'Stealth AI Startup',
                    location: 'San Francisco',
                    isRemote: false,
                    source: 'Referral',
                    description: 'Early stage AI startup building the future of work. High equity, high agency.',
                    dateAdded: new Date().toISOString()
                },
                {
                    id: 'job-3',
                    title: 'Frontend Lead',
                    company: 'DesignSystem Inc.',
                    location: 'New York',
                    isRemote: false,
                    source: 'Hacker News',
                    description: 'Leading the design system team. Heavy focus on a11y and performance.',
                    dateAdded: new Date().toISOString()
                },
                {
                    id: 'job-4',
                    title: 'Product Manager',
                    company: 'ScaleUp SaaS',
                    location: 'Remote',
                    isRemote: true,
                    source: 'LinkedIn',
                    description: 'Looking for a PM to own the growth funnel.',
                    dateAdded: new Date(Date.now() - 8 * 86400000).toISOString()
                }
            ];

            const seedApps: Application[] = [
                {
                    id: 'app-1',
                    jobId: 'job-1',
                    status: 'Applied',
                    notes: 'Applied via website. Strong referral from Sarah.',
                    lastActionDate: new Date().toISOString(),
                    archived: false
                },
                {
                    id: 'app-2',
                    jobId: 'job-2',
                    status: 'OutreachStarted',
                    notes: 'Emailed the founder directly.',
                    lastActionDate: new Date(Date.now() - 86400000).toISOString(),
                    archived: false
                },
                {
                    id: 'app-3',
                    jobId: 'job-3',
                    status: 'Saved',
                    notes: 'Need to update portfolio before applying.',
                    lastActionDate: new Date().toISOString(),
                    archived: false
                },
                {
                    id: 'app-4',
                    jobId: 'job-4',
                    status: 'Applied', // Stalled state
                    notes: 'Applied last week. Crickets so far.',
                    lastActionDate: new Date(Date.now() - 8 * 86400000).toISOString(),
                    archived: false
                }
            ];

            const seedPeople: Person[] = [
                {
                    id: 'p-1',
                    name: 'Sarah Jenkins',
                    role: 'Engineering Director',
                    company: 'TechCorp',
                    type: 'Referral',
                    email: 'sarah@techcorp.com',
                    notes: 'Worked together at PreviousCo.',
                    dateAdded: new Date(Date.now() - 86400000 * 10).toISOString()
                },
                {
                    id: 'p-2',
                    name: 'David Chen',
                    role: 'Founder',
                    company: 'Stealth AI Startup',
                    type: 'Recruiter', // Using Recruiter as proxy/fallback for Founder if needed
                    email: 'david@stealth.ai',
                    notes: 'Met at AI meetup.',
                    dateAdded: new Date(Date.now() - 86400000).toISOString()
                }
            ];

            const seedArtifacts: Artifact[] = [
                {
                    id: 'art-1',
                    applicationId: 'job-1',
                    type: 'Resume',
                    name: 'TechCorp Targeted Resume',
                    content: 'Experience: Senior Engineer...\nSkills: React, TypeScript, Node.js...',
                    version: 1,
                    createdDate: new Date().toISOString(),
                    lastModifiedDate: new Date().toISOString()
                }
            ];

            const seedSuggestions = [
                {
                    id: 'sugg-1',
                    title: 'Publish LinkedIn Content',
                    description: 'Share a recent learning or project update.',
                    frequency: 'Weekly',
                    nextDueDate: new Date().toISOString(),
                    isActive: true,
                    history: [],
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'sugg-2',
                    title: 'Read Tech News',
                    description: 'Spend 15 mins reading HN or TechCrunch.',
                    frequency: 'Daily',
                    nextDueDate: new Date().toISOString(),
                    isActive: true,
                    history: [],
                    createdAt: new Date().toISOString()
                }
            ];

            set(STORAGE_KEYS.JOBS, seedJobs);
            set(STORAGE_KEYS.APPLICATIONS, seedApps);
            set(STORAGE_KEYS.PEOPLE, seedPeople);
            set(STORAGE_KEYS.ARTIFACTS, seedArtifacts);
            set(STORAGE_KEYS.SUGGESTIONS, seedSuggestions);
        }
    },

    // User Profile
    getUserProfile: () => {
        const data = localStorage.getItem(pKey(STORAGE_KEYS.USER_PROFILE));
        return data ? JSON.parse(data) : null;
    },
    saveUserProfile: (profile: UserProfile) => {
        localStorage.setItem(pKey(STORAGE_KEYS.USER_PROFILE), JSON.stringify(profile));
    },

    // Reset. Clears only the current user's data, not global settings.
    clearAll: () => {
        // Set all lists to empty arrays so initialize() sees "data exists" and doesn't re-seed
        set(STORAGE_KEYS.JOBS, []);
        set(STORAGE_KEYS.APPLICATIONS, []);
        set(STORAGE_KEYS.PEOPLE, []);
        set(STORAGE_KEYS.ACTIONS, []);
        set(STORAGE_KEYS.ENGAGEMENTS, []);
        set(STORAGE_KEYS.ARTIFACTS, []);
        set(STORAGE_KEYS.SUGGESTIONS, []);
        set(STORAGE_KEYS.COMPANY_RESEARCH, []);
        set(STORAGE_KEYS.STAR_STORIES, []);
        localStorage.removeItem(pKey(STORAGE_KEYS.USER_PROFILE));
        localStorage.removeItem(pKey(STORAGE_KEYS.STREAK_DATA));
    },

    // Data Management (Backup/Restore)
    exportAllData: (): string => {
        const backup: JobOSBackup = {
            meta: { version: 1, date: new Date().toISOString(), appName: 'JobOS' },
            data: {}
        };
        Object.values(STORAGE_KEYS).forEach(key => {
            const raw = localStorage.getItem(pKey(key));
            if (raw) {
                try { backup.data[key] = JSON.parse(raw); } catch { /* skip */ }
            }
        });
        const settings = localStorage.getItem('job_os_settings');
        if (settings) backup.data['job_os_settings'] = JSON.parse(settings);
        return JSON.stringify(backup, null, 2);
    },

    importData: (jsonContent: string): boolean => {
        try {
            const backup = JSON.parse(jsonContent);
            if (!backup?.meta?.appName || backup.meta.appName !== 'JobOS') return false;
            Object.entries(backup.data).forEach(([key, value]) => {
                const validKeys = Object.values(STORAGE_KEYS);
                if (validKeys.includes(key)) {
                    localStorage.setItem(pKey(key), JSON.stringify(value));
                } else if (key === 'job_os_settings') {
                    localStorage.setItem(key, JSON.stringify(value));
                }
            });
            return true;
        } catch {
            return false;
        }
    },

    // Company Research. One record per job, keyed by jobId rather than id.
    getCompanyResearch: (jobId: string): CompanyResearchData | null => {
        const all = get<CompanyResearchData>(STORAGE_KEYS.COMPANY_RESEARCH);
        return all.find(r => r.jobId === jobId) || null;
    },
    saveCompanyResearch: (research: CompanyResearchData) => {
        const all = get<CompanyResearchData>(STORAGE_KEYS.COMPANY_RESEARCH);
        const idx = all.findIndex(r => r.jobId === research.jobId);
        if (idx >= 0) all[idx] = research;
        else all.push(research);
        set(STORAGE_KEYS.COMPANY_RESEARCH, all);
    },

    // STAR Stories
    getStarStories: (jobId: string): StarStory[] => {
        return starStories.all().filter(s => s.jobId === jobId);
    },
    saveStarStory: starStories.save,
    deleteStarStory: starStories.remove,

    // Settings (API Keys, etc)
    getSettings: () => {
        const data = localStorage.getItem('job_os_settings');
        const settings = data ? JSON.parse(data) : {
            aiProvider: 'letsmcp', // Default to LetsMCP first
            apiKey: '',
            model: 'gemini-1.5-flash',
            mcpUrl: '', // Default to relative path via proxy
            mcpProvider: 'groq', // Default provider on MCP server
        };

        // Runtime patch: If URL is explicitly localhost:3002 (old default), clear it to use proxy
        if (settings.mcpUrl === 'http://localhost:3002') {
            settings.mcpUrl = '';
        }
        return settings;
    },
    saveSettings: (settings: {
        aiProvider: string;
        apiKey: string;
        model?: string;
        mcpUrl?: string;
        mcpProvider?: string;
    }) => {
        localStorage.setItem('job_os_settings', JSON.stringify(settings));
    }
};
