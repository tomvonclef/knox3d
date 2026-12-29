import './metrics.css';
import { MiB } from './budget.js';

// Only count allocations made through this device after startup. Track
// explicit destruction without keeping references to retired GPU objects.
function track(device, method, size) {
  let total = 0;
  const create = device?.[method];
  if (!create) return () => null;
  try {
    device[method] = function (desc) {
      const resource = create.call(this, desc);
      if (total === null) return resource;
      const amount = size(resource), destroy = resource.destroy;
      let live = true;
      try {
        resource.destroy = function () {
          destroy.call(this);
          if (live && total !== null) total -= amount;
          live = false;
        };
        total += amount;
      } catch {
        total = null; // This browser disallows instrumentation.
      }
      return resource;
    };
  } catch {
    total = null;
  }
  return () => total;
}

export function createMetrics(engine) {
  const bytes = track(engine._device, 'createBuffer', buffer => buffer.size);
  const textures = track(engine._device, 'createTexture', () => 1);
  const panel = document.createElement('details');
  panel.id = 'metrics';
  panel.open = matchMedia('(min-width: 621px) and (min-height: 481px)').matches;
  panel.innerHTML = `
    <summary><small>Performance</small><b>— FPS</b></summary>
    <div class="history" title="Frame intervals with guides at 16.7 and 33.3 ms">
      <small>Last 120 frames</small>
      <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30H120 M0 20H120" stroke="#ffffff35" stroke-dasharray="2 2"/>
        <polyline fill="none" stroke="#94e5c1" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      </svg>
    </div>
    <dl>
      <dt title="95% of frame intervals were at or below this time">Frame p95</dt><dd>—</dd>
      <dt>Slowest frame</dt><dd>—</dd>
      <dt>Last block load</dt><dd>—</dd>
      <dt title="Allocated GPU buffer bytes since startup, excluding textures and driver overhead">Tracked buffers</dt><dd>—</dd>
      <dt title="Texture objects created since startup and not yet destroyed">Tracked textures</dt><dd>—</dd>
    </dl>`;
  document.body.append(panel);
  const fps = panel.querySelector('b'), line = panel.querySelector('polyline');
  const [p95, peak, load, memory, count] = panel.querySelectorAll('dd');
  const reserved = document.createElement('dd');
  const times = new Float64Array(120);
  let previous, shown = 0, cursor = 0, samples = 0;
  document.addEventListener('visibilitychange', () => {
    previous = undefined; // A background tab can suspend rAF.
    cursor = samples = 0;
  });
  return {
    bytes, textures,
    budget(used, limit) {
      if (!reserved.isConnected) {
        const label = document.createElement('dt');
        label.textContent = 'Reserved';
        label.title = 'Estimated GPU bytes for resident and loading city blocks';
        count.after(label, reserved);
      }
      reserved.textContent = Math.ceil(used / MiB) + ' / ' + limit / MiB + ' MiB';
    },
    loaded(ms) { load.textContent = Math.round(ms) + ' ms'; },
    frame(now) {
      const dt = now - previous;
      previous = now;
      if (!(dt > 0)) return;
      times[cursor] = dt;
      cursor = (cursor + 1) % times.length;
      samples = Math.min(samples + 1, times.length);
      if (now - shown < 250) return;
      shown = now;
      const recent = times.slice(0, samples);
      fps.textContent = Math.round(1000 * samples / recent.reduce((a, b) => a + b)) + ' FPS';
      if (!panel.open) return;
      let points = '';
      for (let i = times.length - samples; i < times.length; i++) {
        const ms = times[(cursor + i) % times.length];
        points += `${i},${Math.max(1, 40 - ms * .6)} `;
      }
      line.setAttribute('points', points);
      recent.sort();
      p95.textContent = recent[Math.ceil(.95 * samples) - 1].toFixed(1) + ' ms';
      peak.textContent = recent.at(-1).toFixed(1) + ' ms';
      memory.textContent = bytes() === null ? '—' : (bytes() / 1048576).toFixed(1) + ' MiB';
      count.textContent = textures() ?? '—';
    },
  };
}
