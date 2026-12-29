export function createGrid(tiles, bounds, jump) {
  const grid = document.querySelector('#grid');
  const buttons = new Map();
  const [west, north, east, south] = bounds || [];
  if (bounds) {
    const map = document.querySelector('#city-map');
    map.className = 'full';
    map.querySelector('summary').textContent = tiles.length + ' city blocks';
    map.open = matchMedia('(min-width: 621px) and (min-height: 481px)').matches;
    grid.style.setProperty('--columns', (east - west) / 128);
    grid.style.setProperty('--rows', (south - north) / 128);
  }
  for (const { id, name, box: [x, z, x1, z1] } of tiles) {
    const button = document.createElement('button');
    button.textContent = id;
    if (name) button.title = name.slice(id.length + 1).replaceAll('-', ' ');
    if (bounds) {
      // Use 128 m grid lines so the jump targets show each block's actual footprint.
      button.style.gridColumn = `${1 + (x - west) / 128} / ${1 + (x1 - west) / 128}`;
      button.style.gridRow = `${1 + (z - north) / 128} / ${1 + (z1 - north) / 128}`;
      if (x1 - x === 128) button.className = 'narrow';
    }
    button.addEventListener('click', () => jump(id, (x + x1) / 2, (z + z1) / 2));
    grid.append(button);
    buttons.set(id, button);
  }
  return buttons;
}
