import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { promisify } from 'node:util';

const run = promisify(execFile);
async function read(command, args = []) {
  try {
    return (await run(command, args, { timeout: 1500 })).stdout;
  } catch {
    return '';
  }
}

// System totals only. Missing counters must not look like an idle machine.
async function sample() {
  const [vm, gpu] = process.platform === 'darwin' ?
    await Promise.all([read('vm_stat'), read('ioreg', ['-r', '-c', 'IOAccelerator'])]) : ['', ''];
  const compressed = Number(vm.match(/Compressions:\s+(\d+)/)?.[1]) * Number(vm.match(/page size of (\d+)/)?.[1]);
  const utilization = [...gpu.matchAll(/"Device Utilization %"=(\d+)/g)].map(m => Number(m[1]));
  let idle = 0, total = 0;
  for (const { times } of cpus()) {
    idle += times.idle;
    for (const time of Object.values(times)) total += time;
  }
  return { time: Date.now(), idle, total, compressed, gpuPercent: utilization.length ? Math.max(...utilization) : null };
}

export function hostIntervals(samples, start, slowFrames) {
  let frame = 0;
  return samples.slice(1).map((b, i) => {
    const a = samples[i], elapsed = (b.time - start) / 1000, first = frame;
    while (slowFrames[frame] <= elapsed) frame++;
    const compressed = b.compressed - a.compressed;
    return {
      elapsed, durationMs: b.time - a.time, stallsOver50ms: frame - first,
      cpuPercent: b.total > a.total ? 100 * (1 - (b.idle - a.idle) / (b.total - a.total)) : null,
      gpuPercent: b.gpuPercent, compressedBytes: compressed >= 0 ? compressed : null,
    };
  });
}

export async function monitorHost() {
  const samples = [await sample()];
  let pending, timer;
  function schedule() {
    timer = setTimeout(() => {
      pending = sample().then(value => { samples.push(value); schedule(); });
    }, 2000);
  }
  schedule();
  return async () => {
    await pending;
    clearTimeout(timer);
    samples.push(await sample());
    return samples;
  };
}
