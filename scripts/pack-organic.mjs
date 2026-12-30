import { Buffer } from "node:buffer";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { animated } from "./webp.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const full = [];
  for (let i = 1; i <= 84; i++) {
    const png = await readFile(
      "private/blender/frame" + String(i).padStart(2, "0") + ".png",
    );
    const encode = async (size, quality) =>
      Buffer.from(
        await page.evaluate(
          async ({ src, size, quality }) => {
            const img = new globalThis.Image();
            img.src = src;
            await img.decode();
            const canvas = globalThis.document.createElement("canvas");
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext("2d", { alpha: false });
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(img, 0, 0, size, size);
            return canvas.toDataURL("image/webp", quality).split(",")[1];
          },
          {
            src: "data:image/png;base64," + png.toString("base64"),
            size,
            quality,
          },
        ),
        "base64",
      );
    full.push(await encode(512, 0.9));
    if (i === 1)
      await writeFile("public/organic-seed.webp", await encode(384, 0.94));
  }
  await writeFile("public/werb0-organic-growth.webp", animated(full, 512, 60));
} finally {
  await browser.close();
}
