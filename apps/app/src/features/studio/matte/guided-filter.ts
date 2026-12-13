/** The mean of every `(2 * radius + 1)` square around each pixel, edges clipped, from an integral image. */
function boxMean(
  source: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const stride = width + 1;
  const sums = new Float64Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      row += source[y * width + x];
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }
  const out = new Float32Array(source.length);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width, x + radius + 1);
      const total =
        sums[y1 * stride + x1] -
        sums[y0 * stride + x1] -
        sums[y1 * stride + x0] +
        sums[y0 * stride + x0];
      out[y * width + x] = total / ((y1 - y0) * (x1 - x0));
    }
  }
  return out;
}

/**
 * The guided filter (He et al.): `mask` is smoothed, but its edges are pulled onto the edges of `guide`, a
 * picture of the same size. Costs a few box filters, so it is cheap at the size of a matte. Values are 0 to 1.
 * `radius` is how far a pixel looks around, `epsilon` how strong an edge in the guide must be to be followed.
 */
export function guidedFilter(
  guide: Float32Array,
  mask: Float32Array,
  width: number,
  height: number,
  radius: number,
  epsilon: number,
): Float32Array {
  const size = mask.length;
  const meanI = boxMean(guide, width, height, radius);
  const meanP = boxMean(mask, width, height, radius);
  const product = new Float32Array(size);
  const square = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    product[i] = guide[i] * mask[i];
    square[i] = guide[i] * guide[i];
  }
  const corrIP = boxMean(product, width, height, radius);
  const corrII = boxMean(square, width, height, radius);
  const a = new Float32Array(size);
  const b = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const variance = corrII[i] - meanI[i] * meanI[i];
    const covariance = corrIP[i] - meanI[i] * meanP[i];
    a[i] = covariance / (variance + epsilon);
    b[i] = meanP[i] - a[i] * meanI[i];
  }
  const meanA = boxMean(a, width, height, radius);
  const meanB = boxMean(b, width, height, radius);
  const out = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    out[i] = Math.min(1, Math.max(0, meanA[i] * guide[i] + meanB[i]));
  }
  return out;
}
