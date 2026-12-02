// Saved jobs and saved sample mentors live in this browser's localStorage.
// (Saved real members are stored by the server, see /save and /saved.)
// Anything that changes a saved list calls notifySaved() so the sidebar can refresh.

const SAMPLES_KEY = "secondhalf:saved-samples";
const JOBS_KEY = "secondhalf:saved-jobs";

export const SAVED_EVENT = "secondhalf:saved-changed";

function read(key: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

function toggle(key: string, id: string): boolean {
  const list = read(key);
  const saved = !list.includes(id);
  localStorage.setItem(key, JSON.stringify(saved ? [...list, id] : list.filter((x) => x !== id)));
  notifySaved();
  return saved;
}

export const notifySaved = () => window.dispatchEvent(new Event(SAVED_EVENT));

export const getSavedSamples = () => read(SAMPLES_KEY);
export const toggleSavedSample = (id: string) => toggle(SAMPLES_KEY, id);

export const getSavedJobs = () => read(JOBS_KEY);
export const toggleSavedJob = (id: string) => toggle(JOBS_KEY, id);
