// Browser stand-in for the Electron preload API. The schedule is prebuilt into
// data.json by the GitHub Actions workflow (sportsonline.st sends no CORS headers).

const POLL_MS = 10 * 60 * 1000;

async function fetchData() {
  try {
    const res = await fetch('data.json?v=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { schedule: null, channels247: [], fetchedAt: Date.now(), error: `Gagal memuat jadwal: ${err.message}` };
  }
}

window.api = {
  getSchedule: () => fetchData(),
  adblockReady: async () => true,
  getBlockedCount: async () => '🔒 sandbox aktif',
  onSchedule: (cb) => setInterval(async () => cb(await fetchData()), POLL_MS),
  onBlocked: () => {},
  openExternal: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  // No allow-popups and no allow-top-navigation: the browser itself refuses every pop-up and
  // whole-page redirect the embedded page tries, regardless of which click triggered it —
  // this is the one defense that still works even on the ad bound to the player's own
  // unmute click. A fully locked-down sandbox gets refused by the player ("Sandbox not
  // allowed"), but this narrower set of permissions (it still gets scripts, same-origin and
  // forms) is accepted.
  createPlayer: () => {
    const frame = document.createElement('iframe');
    frame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture');
    frame.setAttribute('referrerpolicy', 'origin');
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock allow-orientation-lock');
    return frame;
  },
};
