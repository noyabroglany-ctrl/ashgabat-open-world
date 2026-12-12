export class MissionUI {
  constructor(root, manager, callbacks = {}) {
    this.root = root; this.manager = manager; this.callbacks = callbacks; this.lastKey = '';
    if (!root || !globalThis.document) return;
    this.panel = document.createElement('section'); this.panel.className = 'mission-stage7-panel'; this.panel.hidden = true; this.panel.setAttribute('aria-label','Wezipeler');
    this.panel.innerHTML = '<header><div><small class="mission-kicker">AŞGABAT · STORY MODE</small><strong data-title>Wezipeler</strong></div><button type="button" data-close>ÝAP</button></header><p data-description></p><div data-objectives></div><footer><button type="button" data-pause>PAUZA</button><button type="button" data-abandon>TAŞLA</button></footer><p data-reward aria-live="polite"></p>';
    root.append(this.panel);
    this.panel.querySelector('[data-close]').addEventListener('click', () => { this.panel.hidden = true; });
    this.panel.querySelector('[data-pause]').addEventListener('click', () => { if (manager.pause()) this.render(); else if (manager.resume()) this.render(); });
    this.panel.querySelector('[data-abandon]').addEventListener('click', () => { manager.abandon(); this.render(); });
    this.button = document.createElement('button'); this.button.className = 'mission-stage7-toggle'; this.button.type = 'button'; this.button.textContent = 'WEZIPELER'; this.button.addEventListener('click', () => { this.panel.hidden = !this.panel.hidden; this.render(); }); root.append(this.button);
  }
  render() {
    if (!this.panel) return;
    const status = this.manager.status();
    const key = JSON.stringify(status);
    if (key === this.lastKey) return; this.lastKey = key;
    this.panel.querySelector('[data-title]').textContent = status?.title ?? 'Täze wezipe garaşýar';
    this.panel.querySelector('[data-description]').textContent = status?.description ?? 'Häzirki wagtda işjeň wezipe ýok. Täze hekaýa wezipeleri açylar.';
    const list = this.panel.querySelector('[data-objectives]'); list.replaceChildren();
    for (const item of status?.objectives ?? []) { const row = document.createElement('p'); row.className = item.complete ? 'is-complete' : ''; row.textContent = (item.complete ? '✓ ' : '○ ') + item.title + ' · ' + item.current + '/' + item.target; list.append(row); }
    this.panel.querySelector('[data-pause]').textContent = status?.state === 'Paused' ? 'DOWAM ET' : 'PAUZA';
    this.panel.querySelector('[data-pause]').disabled = !status;
    this.panel.querySelector('[data-abandon]').disabled = !status;
  }
  notify(text) { if (this.panel) this.panel.querySelector('[data-reward]').textContent = text; }
  dispose() { this.panel?.remove(); this.button?.remove(); }
}
