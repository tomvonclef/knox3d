// The bake lays surfaces out by where they stand on the map, but the city's shaders place light, wear and courses of brick in each
// mesh's own coordinates. So every triangle remembers the matrix that put it on the map, and the shaders get what they get in the
// viewer: the mesh's own position and normal, and the matrix to turn them with.
import * as T from 'three';

const still = new T.Matrix4(), v = new T.Vector3();

// The number of a matrix in the soup's list. soup: triangles of one material, with the positions and normals on the map
export function frameOf(soup, matrix) {
  soup.frames ??= [];
  const known = soup.frames.findIndex(frame => frame.matrix.equals(matrix));
  return known < 0 ? soup.frames.push({ matrix: matrix.clone(), back: matrix.clone().invert(), upright: new T.Matrix3().setFromMatrix4(matrix).transpose() }) - 1 : known;
}

// How many numbers a soup holds for each corner. Normals are turned to the map as three numbers, even from street furniture and rooftop
// units, whose meshes pack them in four. Reading them as four gives every corner another one's normal.
export const sizeInSoup = (name, attribute) => (name === 'normal' ? 3 : attribute.itemSize);

export const hasFrames = soup => !!soup.frames?.some(({ matrix }) => !matrix.equals(still));

// geometry: triangles of the soup without an index, on the map. from: which of the soup's triangles each one comes from.
// Gives it the meshes' own positions and normals, and the rows of their matrices.
export function useOwnFrames(geometry, soup, from) {
  if (!hasFrames(soup)) return;
  const { position, normal } = geometry.attributes, rows = [0, 1, 2].map(() => new Float32Array(position.count * 4));
  from.forEach((triangle, i) => {
    const { matrix: { elements: e }, back, upright } = soup.frames[soup.frame[triangle]];
    for (let k = i * 3; k < i * 3 + 3; k++) {
      v.fromBufferAttribute(position, k).applyMatrix4(back);
      position.setXYZ(k, v.x, v.y, v.z);
      if (normal) {
        v.fromBufferAttribute(normal, k).applyMatrix3(upright).normalize();
        normal.setXYZ(k, v.x, v.y, v.z);
      }
      rows.forEach((row, j) => row.set([e[j], e[4 + j], e[8 + j], e[12 + j]], k * 4));
    }
  });
  rows.forEach((row, j) => geometry.setAttribute('aRow' + j, new T.BufferAttribute(row, 4)));
}

// Makes three.js's own names for the matrices mean the triangle's. The bake's camera stands still, so its view changes nothing.
export function readOwnFrames(vertexShader) {
  const main = /void main\s*\(\s*\)\s*\{/;
  if (!main.test(vertexShader)) throw new Error('No main() to put the frame in');
  return `attribute vec4 aRow0,aRow1,aRow2;
mat4 ownModel; mat3 ownNormal;
#define modelMatrix ownModel
#define modelViewMatrix ownModel
#define normalMatrix ownNormal
` + vertexShader.replace(main, '$& ownModel=transpose(mat4(aRow0,aRow1,aRow2,vec4(0.,0.,0.,1.))); ownNormal=transpose(inverse(mat3(ownModel)));');
}
