// Self-contained HTML. Only the model's existing minimap is embedded.
// Fragment links keep the map usable offline without JavaScript.
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function inspectionMap(rows, minimap, viewer = false) {
  const markers = new Map();
  const records = rows.map(({ place, cell, source, finding, camera, reverse, at, detail, date }, i) => {
    const title = escape(place);
    if (!markers.has(cell)) {
      const x = cell.charCodeAt(0) - 65, y = Number(cell.slice(1)) - 1;
      markers.set(cell, `<a href="#check-${i}" title="${title}" aria-label="${cell} · ${title}"
        style="left:${x * 6.25}%;top:${y * 6.25}%">${cell}</a>`);
    }
    return `<article id="check-${i}">
      <small>${cell}　·　${escape(date || '')}　·　X ${at[0]}　Z ${at[1]}</small>
      <h2>${title}</h2><p>${escape(finding)}</p>
      <p class="source">${escape(source)}</p>
      ${viewer ? `<a class="open" href="./index.html?focus=${escape((detail || at).join(','))}">Explore in 3D →</a>` : ''}
      <details><summary>Camera settings</summary>${[camera, reverse].filter(Boolean).map(v =>
        `<code>${escape(v)}</code>`).join('')}</details>
    </article>`;
  });
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Knoxville · Inspection history</title>
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
body{margin:0;background:#f7f7f1;color:#152f32;font:16px/1.48 system-ui,sans-serif}
main{margin:auto;max-width:1480px;padding:3vw;display:grid;gap:4vw;grid-template-columns:1fr 1fr}
aside{position:sticky;top:3vh;align-self:start}
h1,h2{font-family:Georgia,serif;line-height:1.1;font-weight:500}
h1{font-size:clamp(30px,3.2vw,54px);margin:6px 0}
h2{font-size:27px;margin:7px 0}
small{font:600 12px/1.5 monospace;letter-spacing:.06em;color:#096457;text-transform:uppercase}
aside p,.source,summary{font-size:14px;color:#476163}
article{border-top:1px solid #9fada9;padding:19px 16px 24px;scroll-margin:3vh}
article:target{background:#fce9cd;border-color:#ac4a21}
summary{cursor:pointer}
.open{display:inline-block;background:#0a4c4c;padding:7px 13px;color:white;font-weight:600;font-size:14px;text-decoration:none;margin-bottom:10px}
code{display:block;overflow-wrap:anywhere;padding:.5em 0}
.map{margin-top:18px;width:min(100%,66vh);aspect-ratio:1;position:relative;background:center/cover url(data:image/webp;base64,${minimap})}
.map:before{content:"";position:absolute;inset:0;background-size:6.25% 6.25%;background-image:linear-gradient(#183a403d 1px,transparent 1px),linear-gradient(90deg,#183a403d 1px,transparent 1px)}
.map a{display:grid;place-content:center;position:absolute;width:6.25%;height:6.25%;background:#0a4c4c;border:1px solid #fff;color:white;text-decoration:none;font:600 clamp(9px,1vw,14px) monospace}
.map a:hover,.map a:focus{background:#a13b13;outline:2px solid white;z-index:2}
footer,footer a{color:#496462;font-size:12px;margin-top:8px}
@media(max-width:820px){main{display:block;padding:6vw}aside{position:static;margin-bottom:32px}article{padding:16px 4px}.map a{font-size:clamp(8px,2.35vw,14px)}}
</style>
<main><aside><small>Knoxville, Tennessee　/　3D model</small>
<h1>Inspection history</h1>
<p>${rows.length} checks in ${markers.size} of 256 squares. Select a marked square to read the findings.
Each square spans 128 metres. A mark indicates a sample within it.</p>
<div class="map" aria-label="North up, A1 at top left">${[...markers.values()].join('')}</div>
<footer>North ↑　·　A1 at top left　·　Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL)</footer>
</aside><section>${records.join('\n')}</section></main></html>`;
}
