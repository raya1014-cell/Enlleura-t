// CANVIA AQUEST ENLLAÇ per l'adreça real de la teva web
const INVITE_URL = 'https://raya1014-cell.github.io/Enlleura-t/.';
const INVITE_TEXT = 'Vine a fer voluntariat amb mi a Enlleura’t!';

const STORAGE_KEY = 'enlleuraProgressV3';
const LEVELS = [
  { name: 'Explorador', min: 0, next: 300 },
  { name: 'Col·laborador', min: 300, next: 700 },
  { name: 'Compromès', min: 700, next: 1500 },
  { name: 'Llegenda', min: 1500, next: null }
];

let signups = [];
let progress = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Number.isFinite(saved.points) && Number.isFinite(saved.xp) && Number.isFinite(saved.sessions)) {
      return { points: Math.max(0, saved.points), xp: Math.max(0, saved.xp), sessions: Math.max(0, saved.sessions), redemptions: Array.isArray(saved.redemptions) ? saved.redemptions : [] };
    }
  } catch (error) { console.warn('No s’ha pogut llegir el progrés desat.', error); }
  return { points: 3, xp: 300, sessions: 3, redemptions: [] };
}
function saveProgress() { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
function getLevel(xp) { return [...LEVELS].reverse().find(level => xp >= level.min) || LEVELS[0]; }

function updateProgressUI() {
  const level = getLevel(progress.xp);
  const hours = progress.sessions * 2.5;
  const percent = level.next ? Math.min(100, ((progress.xp - level.min) / (level.next - level.min)) * 100) : 100;
  const remaining = level.next ? Math.max(0, level.next - progress.xp) : 0;
  const remainingText = level.next ? `${remaining} XP per al nivell següent` : 'Has assolit el nivell màxim';
  document.getElementById('hoursMetric').textContent = `${hours.toLocaleString('ca-ES')} h`;
  document.getElementById('pointsMetric').textContent = progress.points;
  document.getElementById('activitiesMetric').textContent = progress.sessions;
  ['homeLevelName', 'profileLevelName', 'rewardLevelName', 'impactLevelName'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = level.name; });
  ['homeXp', 'profileXp', 'rewardXp', 'impactLevelXp'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = `${progress.xp} XP`; });
  ['homeXpRemaining', 'profileXpRemaining', 'impactXpRemaining'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = remainingText; });
  ['homeLevelProgress', 'profileLevelProgress', 'impactLevelProgress'].forEach(id => { const el = document.getElementById(id); if (el) el.style.width = `${percent}%`; });
  document.getElementById('profilePoints').textContent = progress.points;
  document.getElementById('profileSessions').textContent = progress.sessions;
  document.getElementById('profileHours').textContent = `${hours.toLocaleString('ca-ES')} h`;
  document.getElementById('rewardPoints').textContent = progress.points;
  const impactHours = document.getElementById('impactHours');
  if (impactHours) impactHours.textContent = `${hours.toLocaleString('ca-ES')} h`;
  const impactPoints = document.getElementById('impactPoints');
  if (impactPoints) impactPoints.textContent = progress.points;
  const impactXp = document.getElementById('impactXp');
  if (impactXp) impactXp.textContent = `${progress.xp} XP`;
  [25, 45, 65].forEach(cost => { const button = document.getElementById(`redeem${cost}`); if (button) button.disabled = progress.points < cost; });
  renderRedemptions();
}
function renderRedemptions() {
  const container = document.getElementById('redemptionHistory');
  if (!progress.redemptions.length) { container.textContent = 'Encara no has bescanviat cap recompensa.'; return; }
  container.innerHTML = '';
  progress.redemptions.slice().reverse().forEach(item => {
    const row = document.createElement('div'); row.className = 'redemption-row';
    const name = document.createElement('strong'); name.textContent = item.name;
    const detail = document.createElement('span'); detail.textContent = `−${item.cost} punts · ${item.date}`;
    row.append(name, detail); container.append(row);
  });
}
function showPage(page) {
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === page));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => showPage(b.dataset.page)));
document.querySelectorAll('.chips').forEach(group => group.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
  if (group.id === 'interestChips') chip.classList.toggle('selected');
  else { group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected')); chip.classList.add('selected'); }
})));
function toast(message) {
  const el = document.getElementById('toast'); el.textContent = message; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}
function saveProfile() {
  const name = document.getElementById('name').value.trim() || 'Voluntari/ària';
  toast('Perfil desat per a ' + name + ' (demostració)');
}
function registerVolunteering() {
  progress.sessions += 1; progress.points += 1; progress.xp += 100;
  saveProgress(); updateProgressUI();
  toast('Voluntariat registrat: +1 punt, +100 XP i 2 h i 30 min!');
}
function redeemReward(cost, name) {
  if (progress.points < cost) { toast(`Et falten ${cost - progress.points} punts per bescanviar aquesta recompensa.`); return; }
  progress.points -= cost;
  progress.redemptions.push({ cost, name, date: new Date().toLocaleDateString('ca-ES') });
  saveProgress(); updateProgressUI(); toast(`Has bescanviat: ${name}.`);
}
function joinActivity(activity) {
  const existing = JSON.parse(localStorage.getItem('enlleuraPendingSignups') || '[]');
  if (existing.includes(activity)) { toast('Ja t’has inscrit a aquesta activitat.'); return; }
  existing.push(activity);
  localStorage.setItem('enlleuraPendingSignups', JSON.stringify(existing));
  renderPendingSignups();
  toast('Inscripció enviada: ' + activity);
  showPage('inscripcions');
}
function renderPendingSignups() {
  const container = document.getElementById('pendingSignups');
  if (!container) return;
  const items = JSON.parse(localStorage.getItem('enlleuraPendingSignups') || '[]');
  if (!items.length) { container.textContent = 'Encara no tens cap nova sol·licitud pendent.'; return; }
  container.innerHTML = '';
  items.forEach(activity => {
    const row = document.createElement('div');
    row.className = 'redemption-row';
    const title = document.createElement('strong'); title.textContent = activity;
    const status = document.createElement('span'); status.textContent = 'Inscripció enviada · pendent de confirmació';
    row.append(title, status); container.append(row);
  });
}

function setupInvite() {
  document.getElementById('inviteLink').value = INVITE_URL;
  const message = encodeURIComponent(`${INVITE_TEXT} ${INVITE_URL}`);
  document.getElementById('inviteWhatsapp').href = `https://wa.me/?text=${message}`;
  document.getElementById('inviteEmail').href = `mailto:?subject=${encodeURIComponent('Et convido a Enlleura’t')}&body=${message}`;
}
async function copyInviteLink() {
  const input = document.getElementById('inviteLink');
  try {
    await navigator.clipboard.writeText(input.value);
    toast('Enllaç copiat!');
  } catch (error) {
    input.select();
    toast('Prem Ctrl+C per copiar l’enllaç.');
  }
}

document.addEventListener('DOMContentLoaded', () => { updateProgressUI(); renderPendingSignups(); setupInvite(); });
