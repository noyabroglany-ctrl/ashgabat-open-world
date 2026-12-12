import * as THREE from 'three';

export class NPCDebugOverlay {
  constructor(scene, root) {
    this.scene = scene;
    this.root = root;
    this.enabled = false;
    this.panel = null;
    this.lines = new Map();
    this.material = new THREE.LineBasicMaterial({ color: 0x45e0b1, transparent: true, opacity: 0.8 });
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.root || !globalThis.document) return this.enabled;
    if (!this.enabled) {
      this.panel?.remove(); this.panel = null;
      for (const line of this.lines.values()) { this.scene.remove(line); line.geometry.dispose(); }
      this.lines.clear();
      return false;
    }
    if (!this.panel) {
      this.panel = document.createElement('pre');
      this.panel.className = 'npc-debug-panel';
      this.panel.textContent = 'NPC DEBUG';
      this.root.append(this.panel);
    }
    return true;
  }

  update(npcs, metrics = {}) {
    if (!this.enabled || !this.panel) return;
    const visible = npcs.filter((npc) => npc.active && npc.root.visible);
    this.panel.textContent = [
      'NPC DEBUG',
      'Active: ' + visible.length + ' / ' + npcs.filter((npc) => npc.active).length,
      'AI update: ' + (Number(metrics.updateMs) || 0).toFixed(2) + ' ms',
      ...visible.slice(0, 20).map((npc) => npc.npcId + ' · ' + npc.state + ' · ' + (npc.destination ? Math.round(npc.destination.x) + ',' + Math.round(npc.destination.z) : 'route') + ' · ' + (npc.scheduleState ?? '—') + ' · ' + (npc.dailySchedule ?? []).map((slot) => slot.start + '-' + slot.end + ':' + slot.state).join('/'))
    ].join('\n');
    for (const npc of visible) {
      let line = this.lines.get(npc.npcId);
      const points = npc.route?.map((p) => new THREE.Vector3(p.x, 0.08, p.z)) ?? [];
      if (points.length < 2) continue;
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      if (!line) {
        line = new THREE.Line(geometry, this.material);
        this.lines.set(npc.npcId, line);
        this.scene.add(line);
      } else {
        line.geometry.dispose();
        line.geometry = geometry;
      }
    }
    for (const [id, line] of this.lines) {
      if (!visible.some((npc) => npc.npcId === id)) {
        this.scene.remove(line); line.geometry.dispose(); this.lines.delete(id);
      }
    }
  }

  dispose() {
    this.setEnabled(false);
    this.material.dispose();
  }
}
