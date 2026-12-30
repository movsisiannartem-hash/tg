import process from "node:process";
import { Buffer } from "node:buffer";
// Offline orthographic renderer. Run from the project root with Node and local Chrome.
// Only the compressed assets ship to the Mini App.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

function studio(reference) {
  const { sin, cos, PI, exp, abs, min, max, pow } = Math;
  const tau = PI * 2;
  const clamp = (t) => max(0, min(1, t));
  const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const mix = (a, b, t) => a + (b - a) * t;
  const size = 960;
  const image = new globalThis.ImageData(size, size);
  const depth = new Float32Array(size * size);
  const canvas = globalThis.document.createElement("canvas");
  canvas.width = canvas.height = size;
  const out = globalThis.document.createElement("canvas");
  const ctx = out.getContext("2d");
  const unit = ([x, y, z]) => {
    const d = Math.hypot(x, y, z) || 1;
    return [x / d, y / d, z / d];
  };
  const cross = ([x, y, z], [a, b, c]) => [
    y * c - z * b,
    z * a - x * c,
    x * b - y * a,
  ];
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const rotate = ([x, y, z], a, b, c) => {
    const u = y * cos(a) - z * sin(a),
      v = y * sin(a) + z * cos(a);
    const w = x * cos(b) - v * sin(b);
    return [
      w * cos(c) - u * sin(c),
      w * sin(c) + u * cos(c),
      x * sin(b) + v * cos(b),
    ];
  };
  function chrome([x, y, z], shift) {
    // Long softboxes above and to the side, narrow rim, dark flags.
    const X = 2 * x * z,
      Y = 2 * y * z,
      Z = 2 * z * z - 1;
    const band = (d, w) => exp(-((d / w) ** 2));
    const a = Y + 0.24 * X + 0.18 * Z + 0.12 * sin(4 * X + shift) + shift;
    const b = X - 0.3 * Y + 0.35 * Z;
    const L =
      19 +
      31 * (1 - Y) +
      162 * band(a + 0.35, 0.36) +
      48 * band(a + 0.66, 0.075) +
      156 * band(a - 0.82, 0.2) +
      190 * band(b - 0.52, 0.15) +
      99 * band(b + 0.75, 0.32) +
      125 * band(b + 0.57, 0.042) +
      208 * pow(1 - abs(z), 5);
    return min(255, max(10, (L - 42) * 1.12));
  }
  function vertex(f, u, v, shift, light) {
    const [x, y, z, tx, ty] = f(u, v);
    const d = 0.0001;
    const n = unit(
      cross(sub(f(u + d, v), f(u - d, v)), sub(f(u, v + d), f(u, v - d))),
    );
    const l = chrome(n, shift);
    return [
      x * size,
      y * size,
      z,
      tx === undefined ? l : mix(reflection(tx, ty), l, light),
    ];
  }
  function triangle([x, y, z, l], [a, b, c, m], [p, q, r, n]) {
    const x0 = max(0, Math.ceil(min(x, a, p))),
      x1 = min(size - 1, Math.floor(max(x, a, p)));
    const y0 = max(0, Math.ceil(min(y, b, q))),
      y1 = min(size - 1, Math.floor(max(y, b, q)));
    const det = (a - x) * (q - y) - (b - y) * (p - x);
    if (abs(det) < 1e-8) return;
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const u = ((i - x) * (q - y) - (j - y) * (p - x)) / det;
        const v = ((j - y) * (a - x) - (i - x) * (b - y)) / det;
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        const k = j * size + i,
          h = z + u * (c - z) + v * (r - z);
        if (depth[k] > h) continue;
        depth[k] = h;
        const brightness = l + (m - l) * u + (n - l) * v;
        image.data[4 * k] = brightness * 0.99;
        image.data[4 * k + 1] = brightness;
        image.data[4 * k + 2] = brightness * 1.02;
      }
  }
  function mesh(
    f,
    shift = 0,
    steps = 110,
    sides = 72,
    exposure = 1,
    light = 0,
  ) {
    let row;
    for (let i = 0; i <= steps; i++) {
      const next = [];
      for (let j = 0; j <= sides; j++) {
        const point = vertex(f, i / steps, j / sides, shift, light);
        point[3] *= exposure;
        next.push(point);
        if (i && j) {
          triangle(row[j - 1], row[j], next[j]);
          triangle(next[j], next[j - 1], row[j - 1]);
        }
      }
      row = next;
    }
  }
  function tube(f, radius, shift) {
    mesh(
      (u, v) => {
        const [x, y, z] = f(u);
        const [dx, dy] = unit(sub(f(u + 0.0001), f(u - 0.0001)));
        const r = radius(u);
        return [
          x - dy * r * cos(tau * v),
          y + dx * r * cos(tau * v),
          z + r * sin(tau * v),
        ];
      },
      shift,
      96,
      60,
    );
  }
  // Model space is a 500-unit square. Extract cross-sections of each blade and
  // the stem once, in the orthographic rest pose of Organic 01.
  const source = globalThis.document.createElement("canvas");
  source.width = source.height = size;
  const projection = source.getContext("2d");
  projection.drawImage(reference, 0, 0, size, size);
  const pixels = projection.getImageData(0, 0, size, size).data;
  function reflection(x, y) {
    const u = (x * size) / 500,
      v = (y * size) / 500,
      i = Math.floor(u),
      j = Math.floor(v);
    const k = 4 * (j * size + i) + 1,
      next = k + 4 * size;
    return mix(
      mix(pixels[k], pixels[k + 4], u - i),
      mix(pixels[next], pixels[next + 4], u - i),
      v - j,
    );
  }
  function section(count, origin, end, sample) {
    const cuts = [];
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      let lo = end,
        hi = origin;
      for (let d = origin; d <= end; d += 0.5) {
        const [x, y] = sample(u, d);
        if (reflection(x, y) > 38) {
          lo = min(d, lo);
          hi = max(d, hi);
        }
      }
      if (hi < lo) {
        cuts.push(cuts.at(-1) ?? [0, 0]);
        continue;
      }
      cuts.push([(lo + hi) / 2, (hi - lo) / 2]);
    }
    // Smooth normals along the outline without blunting the tips.
    const profile = cuts.map((c, i) =>
      c.map(
        (v, k) =>
          (v * 2 + cuts[max(0, i - 1)][k] + cuts[min(count, i + 1)][k]) / 4,
      ),
    );
    return (u) => {
      const index = clamp(u) * count;
      const a = Math.floor(index);
      return profile[a].map((v, k) =>
        mix(v, profile[min(a + 1, count)][k], index - a),
      );
    };
  }
  const root = [259, 282],
    angle = Math.atan2(-247, 211);
  const axis = (right, u, d) =>
    right
      ? [
          root[0] + u * 324 * cos(angle) - d * sin(angle),
          root[1] + u * 324 * sin(angle) + d * cos(angle),
        ]
      : [root[0] - u * 232, d];
  const blades = [
    section(232, 180, 319, (u, d) =>
      u < 0.07 && d > 286 ? [0, 0] : axis(false, u, d),
    ),
    section(324, -105, 105, (u, d) => {
      const p = axis(true, u, d);
      return p[0] < 254 || p[1] > 288 ? [0, 0] : p;
    }),
  ];
  const spine = section(129, 212, 294, (u, x) => {
    const y = 411 - u * 129;
    return y < 300 && x < 248 ? [0, 0] : [x, y];
  });

  function grow(t) {
    const rise = smooth((t - 0.085) / 0.5);
    const seedY = 435 - 173 * (1 - smooth((t - 0.12) / 0.61));
    const offset = seedY - 435;
    const weight = 1 + 0.38 * (1 - smooth(t / 0.65));
    const shift = -0.22 * (1 - smooth(t / 0.95));
    // Project the approved studio lighting in the rest pose. As the surface
    // turns away, the moving specular component follows the live 3D normals.
    const form = (surface, light, steps, sides) =>
      mesh(surface, shift, steps, sides, 1, light);
    form(
      (u, v) => {
        const x = 30.5 * sin(PI * u) * cos(tau * v),
          y = 30.5 * cos(PI * u),
          z = 30.5 * sin(PI * u) * sin(tau * v);
        return [
          (248 + x * weight) / 500,
          (seedY + y * weight) / 500,
          (z * weight) / 500,
          248 + x * 0.96,
          435 + y * 0.96,
        ];
      },
      0.15 * (1 - rise),
      72,
      96,
    );
    if (!rise) return;
    const head = spine(rise);
    const joint = [head[0], 411 - 129 * rise + offset];
    const spread = smooth((t - 0.35) / 0.57);
    const taper = 1 - 0.63 * (1 - spread);

    form(
      (u, v) => {
        const length = u * rise;
        const [x, r] = spine(length);
        const y = 411 - 129 * length;
        const w = cos(tau * v);
        const radius = r * mix(1, taper, smooth((u - 0.67) / 0.33));
        return [
          (x + radius * w) / 500,
          (y + offset) / 500,
          (radius * sin(tau * v)) / 500,
          x + 0.97 * r * w,
          y,
        ];
      },
      0.18 * (1 - rise),
      130,
      64,
    );
    // Rounded meristem at the growing end, enclosed by the leaves as they open.
    const tipRadius = head[1] * taper;
    form(
      (u, v) => {
        const x = tipRadius * sin(PI * u) * cos(tau * v);
        return [
          (joint[0] + x) / 500,
          (joint[1] + tipRadius * 0.65 * cos(PI * u)) / 500,
          (tipRadius * sin(PI * u) * sin(tau * v) - 0.2) / 500,
          head[0] + x * 0.92,
          joint[1] - offset,
        ];
      },
      0.15 * (1 - spread),
      28,
      44,
    );
    for (const right of [true, false]) {
      const growth = smooth(
        (t - (right ? 0.27 : 0.32)) / (right ? 0.64 : 0.68),
      );
      if (!growth) continue;
      const profile = blades[Number(right)];
      const turn = (1 - smooth(growth)) * (right ? -0.55 : 1.26);
      const unfolding = smooth((growth - 0.06) / 0.94);
      form(
        (u, v) => {
          const [mid, r] = profile(u);
          const k = 1 - 4 * abs(v - 0.5);
          const [tx, ty] = axis(right, u, mid + r * k * 0.985);
          const [cx, cy] = axis(right, u, mid);
          // Rounded edge, raised midrib and twisted blade. A folded leaf first
          // elongates along the vein, then rotates out of the depth plane.
          const width = r * growth * (0.58 + 0.42 * unfolding);
          const bend = (1 - unfolding) * (1.12 - 0.33 * u) * (right ? 1 : -1);
          const arch =
            width *
            (0.32 * (1 - k * k) +
              0.055 * exp(-k * k * 100) +
              0.064 * sin(tau * v) +
              0.14 * sin(PI * u) * k);
          const d = width * k * cos(bend) - arch * sin(bend);
          const z =
            width * k * sin(bend) +
            arch * cos(bend) +
            growth * (1 - unfolding) * u * 55;
          const x = (cx - root[0]) * growth - (right ? sin(angle) * d : 0);
          const y = (cy - root[1]) * growth + (right ? cos(angle) * d : d);
          return [
            (joint[0] + x * cos(turn) - y * sin(turn)) / 500,
            (joint[1] + x * sin(turn) + y * cos(turn)) / 500,
            z / 500,
            tx,
            ty,
          ];
        },
        0.3 * (1 - unfolding),
        right ? 290 : 210,
        200,
      );
    }
  }
  function object(type) {
    const put = (p, a, b, c, x = 0.5, y = 0.5, z = 0) =>
      rotate(p, a, b, c).map((v, i) => v + [x, y, z][i]);
    if (type === "links") {
      for (const side of [-1, 1])
        mesh(
          (u, v) => {
            const r = 0.324 + 0.075 * cos(v * tau);
            return put(
              [r * sin(u * tau), r * cos(u * tau), 0.075 * sin(v * tau)],
              0.2,
              side * 0.95,
              0.52,
              0.5 + side * 0.145,
            );
          },
          0,
          172,
          80,
        );
    } else if (type === "gem") {
      const power = (t) => Math.sign(t) * abs(t) ** 0.32;
      mesh(
        (u, v) => {
          const a = PI * (u - 0.5),
            b = tau * v;
          return put(
            [
              0.296 * power(cos(a)) * power(cos(b)),
              0.296 * power(cos(a)) * power(sin(b)),
              0.15 * power(sin(a)),
            ],
            -0.4,
            0.44,
            0.74,
          );
        },
        0,
        176,
        224,
      );
    } else {
      const center = [0.4, 0.4];
      mesh(
        (u, v) => {
          const r = 0.313 + 0.046 * cos(v * tau);
          return put(
            [r * cos(u * tau), r * sin(u * tau), 0.046 * sin(v * tau)],
            -0.18,
            0.78,
            -0.6,
            ...center,
          );
        },
        0,
        168,
        88,
      );
      mesh(
        (u, v) =>
          put(
            [
              0.275 * sin(u * PI) * sin(tau * v),
              0.275 * sin(u * PI) * cos(tau * v),
              0.06 * cos(u * PI),
            ],
            -0.18,
            0.78,
            -0.6,
            ...center,
          ),
        0.4,
        110,
        96,
        0.19,
      );
      tube(
        (u) => [0.56 + 0.345 * u, 0.56 + 0.345 * u, -0.24 + 0.07 * u],
        (u) => 0.042 - 0.008 * cos(u * PI),
        0,
      );
    }
  }
  return (type, t, res) => {
    image.data.fill(0);
    for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
    depth.fill(-Infinity);
    if (type === "growth") grow(t);
    else object(type);
    canvas.getContext("2d").putImageData(image, 0, 0);
    out.width = out.height = res;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, res, res);
    return out.toDataURL("image/webp", 0.91).split(",")[1];
  };
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.addScriptTag({
    content: "globalThis.studio=(" + studio.toString() + ")",
  });
  await page.evaluate(
    async (src) => {
      const ref = new globalThis.Image();
      ref.src = src;
      await ref.decode();
      globalThis.render = globalThis.studio(ref);
    },
    "data:image/webp;base64," +
      (await readFile("public/werb0-organic.webp")).toString("base64"),
  );
  const frame = async (type, t, res) =>
    Buffer.from(
      await page.evaluate((args) => globalThis.render(...args), [type, t, res]),
      "base64",
    );
  if (process.argv.includes("--objects"))
    for (const name of ["gem", "links", "finder"])
      await writeFile("public/" + name + ".webp", await frame(name, 1, 320));
  await writeFile(
    "public/werb0-organic-bud.webp",
    await frame("growth", 0.78, 520),
  );
} finally {
  await browser.close();
}
