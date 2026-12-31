#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.resolve(
  process.env.DGW_IMAGE_SOURCE || path.join(ROOT, "web site image")
);
const PUBLIC_IMAGES_DIR = path.join(ROOT, "public", "images");
const PRODUCTS_OUT_DIR = path.join(PUBLIC_IMAGES_DIR, "products");
const CATEGORIES_OUT_DIR = path.join(PUBLIC_IMAGES_DIR, "categories");
const FEATURED_OUT_DIR = path.join(PUBLIC_IMAGES_DIR, "featured");
const REPORT_OUT_PATH = path.join(ROOT, "src", "data", "inventory-report.json");

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

/**
 * Security & quality exclusion list determined via visual inspection of every source asset.
 * Excluded images expose readable or partially readable COA/Product keys or mismatched product stickers.
 */
const EXCLUDED_IMAGES = {
  "pp 2021 FPP/Untitled design(1).jpg":
    "Exposes an unscratched Office Professional Plus 2021 product key on the inner card.",
  "win 10 iot lisc 2019/Untitled design(4).jpg":
    "Close-up of OEM COA card exposing partial product key characters.",
  "win 10 iot lisc 2021/Untitled design.jpg":
    "Close-up of OEM COA card exposing partial product key characters.",
  "win 11 iot lisc 2024/Untitled design(2).jpg":
    "Close-up of OEM COA card exposing partial product key characters.",
  "win 10 home  STICKER/Untitled design.jpg":
    "COA sticker sheet exposing partial serial/key labels and depicting Windows 11 Pro instead of Windows 10 Home.",
  "win 10 home  STICKER/Untitled design(1).jpg":
    "COA sticker sheet exposing partial product key labels.",
  "win 10 home  STICKER/Untitled design(2).jpg":
    "COA sticker strip exposing partial product key labels.",
  "win 10 home  STICKER/Untitled design(3).jpg":
    "Close-up COA stickers exposing partial product key characters.",
  "win 10 pro oem Sticker/Untitled design.jpg":
    "Close-up COA stickers exposing partial product key characters.",
  "win 10 pro oem Sticker/Untitled design(1).jpg":
    "COA sticker rolls exposing partial product key characters.",
  "win 10 pro oem Sticker/Untitled design(2).jpg":
    "COA sticker sheets exposing partial product key characters.",
  "win 10 pro oem Sticker/Untitled design(3).jpg":
    "COA sticker sheets exposing partial product key characters.",
  "win 11 home sticker/Untitled design.jpg":
    "Close-up Windows 11 Home COA stickers exposing partial product key characters.",
  "win 11 home sticker/Untitled design(1).jpg":
    "Windows 11 Home COA sticker strip exposing partial product key characters.",
  "win 11 home sticker/Untitled design(2).jpg":
    "Windows 11 Home COA sticker strip exposing partial product key characters.",
  "win 11 home sticker/Untitled design(3).jpg":
    "Close-up Windows 11 Home COA stickers exposing partial product key characters.",
  "win 11 pro oem sticker/Untitled design.jpg":
    "Windows 11 Pro COA sticker roll exposing partial product key characters.",
  "win 11 pro oem sticker/Untitled design(1).jpg":
    "Windows 11 Pro COA sticker rolls exposing partial product key characters.",
  "win 11 pro oem sticker/Untitled design(2).jpg":
    "Close-up Windows 11 Pro COA stickers exposing partial product key characters.",
  "win 11 pro oem sticker/Untitled design(3).jpg":
    "Close-up Windows 11 Pro COA stickers exposing partial product key characters.",
  "win 11 pro oem sticker/Untitled design(4).jpg":
    "Windows 11 Pro COA sticker sheets exposing partial product key characters.",
};

/**
 * Explicit mapping from every source folder name to its canonical variant slug
 * and preferred primary image filename (determined visually).
 */
const FOLDER_CONFIG = {
  "365 account": {
    variantSlug: "microsoft-365-account",
    preferredPrimary: "Untitled design.jpg",
  },
  "HB 2019": {
    variantSlug: "office-home-business-2019-fpp",
    preferredPrimary: "Untitled design(5).jpg",
  },
  "HB 2021": {
    variantSlug: "office-home-business-2021-fpp",
    preferredPrimary: "Helvetica World(1).jpg",
  },
  "HB 2024": {
    variantSlug: "office-home-business-2024-fpp",
    preferredPrimary: "Helvetica World(1).jpg",
  },
  "HS 20219": {
    variantSlug: "office-home-student-2019-fpp",
    preferredPrimary: "Helvetica World.jpg",
  },
  "hb 2016 Mac book": {
    variantSlug: "office-home-business-2016-mac-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "hb 2019 Mac book": {
    variantSlug: "office-home-business-2019-mac-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "hb 2021 Mac book": {
    variantSlug: "office-home-business-2021-mac-digital",
    preferredPrimary: "Helvetica World.jpg",
  },
  "hb 2024 pc windows & mac": {
    variantSlug: "office-home-business-2024-digital",
    preferredPrimary: "Helvetica World.jpg",
  },
  "hs 2019 pc windows": {
    variantSlug: "office-home-student-2019-digital",
    preferredPrimary: "Helvetica World.jpg",
  },
  "pp 16 email bind digital": {
    variantSlug: "office-pro-plus-2016-email-bind-digital",
    preferredPrimary: "Helvetica World(1).jpg",
  },
  "pp 2016 DVD": {
    variantSlug: "office-pro-plus-2016-dvd",
    preferredPrimary: "Helvetica World(1).jpg",
  },
  "pp 2016 offline digital": {
    variantSlug: "office-pro-plus-2016-offline-digital",
    preferredPrimary: "ChatGPT-Image-Oct-13-2025-10_17_51-PM.webp",
  },
  "pp 2016 online digital": {
    variantSlug: "office-pro-plus-2016-online-digital",
    preferredPrimary: "Microsoft-Windows-10-Pro-digital-license-key-keyslo.co_.uk-4-2.webp",
  },
  "pp  2019 online digital": {
    variantSlug: "office-pro-plus-2019-online-digital",
    preferredPrimary: "Helvetica World.jpg",
  },
  "pp 2019 DVD": {
    variantSlug: "office-pro-plus-2019-dvd",
    preferredPrimary: "Untitled design(4).jpg",
  },
  "pp 2019 FPP": {
    variantSlug: "office-pro-plus-2019-fpp",
    preferredPrimary: "Untitled design(6).jpg",
  },
  "pp 2019 email bind digital": {
    variantSlug: "office-pro-plus-2019-email-bind-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "pp 2019 offline digital": {
    variantSlug: "office-pro-plus-2019-offline-digital",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "pp 2021 DVD": {
    variantSlug: "office-pro-plus-2021-dvd",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "pp 2021 FPP": {
    variantSlug: "office-pro-plus-2021-fpp",
    preferredPrimary: "Untitled design.jpg",
  },
  "pp 2021 email bind digital": {
    variantSlug: "office-pro-plus-2021-email-bind-digital",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "pp 2021 offline digital": {
    variantSlug: "office-pro-plus-2021-offline-digital",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "pp 2021 online digital": {
    variantSlug: "office-pro-plus-2021-online-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "pp 2024 DVD": {
    variantSlug: "office-pro-plus-2024-dvd",
    preferredPrimary: "Untitled design(6).jpg",
  },
  "pp 2024 FPP": {
    variantSlug: "office-pro-plus-2024-fpp",
    preferredPrimary: "Untitled design.jpg",
  },
  "pp 24 offline digital": {
    variantSlug: "office-pro-plus-2024-offline-digital",
    preferredPrimary: "Helvetica World(1).jpg",
  },
  "visio & project 2021": {
    variantSlug: "visio-project-pro-2021",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "win 10 HOME": {
    variantSlug: "windows-10-home-oem-dvd",
    preferredPrimary: "Untitled design(6).jpg",
  },
  "win 10 home  STICKER": {
    variantSlug: "windows-10-home-oem-sticker",
    preferredPrimary: "",
  },
  "win 10 home FPP": {
    variantSlug: "windows-10-home-fpp",
    preferredPrimary: "Untitled design(4).jpg",
  },
  "win 10 home digital": {
    variantSlug: "windows-10-home-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 10 iot lisc 2019": {
    variantSlug: "windows-10-iot-ltsc-2019-oem",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "win 10 iot lisc 2021": {
    variantSlug: "windows-10-iot-ltsc-2021-oem",
    preferredPrimary: "Untitled design(2).jpg",
  },
  "win 10 pro FPP": {
    variantSlug: "windows-10-pro-fpp",
    preferredPrimary: "Untitled design(6).jpg",
  },
  "win 10 pro oem": {
    variantSlug: "windows-10-pro-oem-dvd",
    preferredPrimary: "Untitled design(2).jpg",
  },
  "win 10 pro oem Sticker": {
    variantSlug: "windows-10-pro-oem-sticker",
    preferredPrimary: "",
  },
  "win 10 pro oem digital": {
    variantSlug: "windows-10-pro-oem-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 10 retail digital": {
    variantSlug: "windows-10-pro-retail-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 11 HOME oem": {
    variantSlug: "windows-11-home-oem-dvd",
    preferredPrimary: "Untitled design(5).jpg",
  },
  "win 11 home FPP": {
    variantSlug: "windows-11-home-fpp",
    preferredPrimary: "Untitled design(4).jpg",
  },
  "win 11 home digital": {
    variantSlug: "windows-11-home-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 11 home sticker": {
    variantSlug: "windows-11-home-oem-sticker",
    preferredPrimary: "",
  },
  "win 11 iot lisc 2024": {
    variantSlug: "windows-11-iot-ltsc-2024-oem",
    preferredPrimary: "Untitled design(3).jpg",
  },
  "win 11 pro fpp": {
    variantSlug: "windows-11-pro-fpp",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 11 pro oem": {
    variantSlug: "windows-11-pro-oem-dvd",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 11 pro oem digital": {
    variantSlug: "windows-11-pro-oem-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win 11 pro oem sticker": {
    variantSlug: "windows-11-pro-oem-sticker",
    preferredPrimary: "",
  },
  "win 11 retail digital": {
    variantSlug: "windows-11-pro-retail-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server 2016 dat digital": {
    variantSlug: "windows-server-2016-datacenter-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server 2016 std digital": {
    variantSlug: "windows-server-2016-standard-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server 2019 dat Digital": {
    variantSlug: "windows-server-2019-datacenter-digital",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "win server dat 2019 digital": {
    variantSlug: "windows-server-2019-datacenter-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server dat 2019": {
    variantSlug: "windows-server-2019-datacenter-oem",
    preferredPrimary: "Untitled design(1).jpg",
  },
  "win server 2019 std Digital": {
    variantSlug: "windows-server-2019-standard-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win sever std 2019": {
    variantSlug: "windows-server-2019-standard-oem",
    preferredPrimary: "Untitled design(3).jpg",
  },
  "win server dat 2022": {
    variantSlug: "windows-server-2022-datacenter-oem",
    preferredPrimary: "Untitled design(2).jpg",
  },
  "win server dat 2022 digital": {
    variantSlug: "windows-server-2022-datacenter-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win sever std 2022": {
    variantSlug: "windows-server-2022-standard-oem",
    preferredPrimary: "Untitled design(3).jpg",
  },
  "win server std 2022 digital": {
    variantSlug: "windows-server-2022-standard-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server dat 2025": {
    variantSlug: "windows-server-2025-datacenter-oem",
    preferredPrimary: "Untitled design(2).jpg",
  },
  "win server dat 2025 digital": {
    variantSlug: "windows-server-2025-datacenter-digital",
    preferredPrimary: "Untitled design.jpg",
  },
  "win server std 2025": {
    variantSlug: "windows-server-2025-standard-oem",
    preferredPrimary: "Untitled design(4).jpg",
  },
  "win server std 2025 digital": {
    variantSlug: "windows-server-2025-standard-digital",
    preferredPrimary: "Untitled design.jpg",
  },
};

const FOLDERS_REQUIRING_MANUAL_REVIEW = [
  {
    folder: "HS 20219",
    reason: "Folder name contains typo '20219'; packaging artwork confirms Microsoft Office Home & Student 2019.",
  },
  {
    folder: "win sever std 2019",
    reason: "Folder name contains typo 'sever'; packaging artwork confirms Windows Server 2019 Standard.",
  },
  {
    folder: "win sever std 2022",
    reason: "Folder name contains typo 'sever'; packaging artwork confirms Windows Server 2022 Standard.",
  },
  {
    folder: "win server 2019 dat Digital / win server dat 2019 digital",
    reason: "Duplicate folders representing Windows Server 2019 Datacenter Digital; merged into one SKU gallery.",
  },
  {
    folder: "pp 2016 online digital",
    reason: "Source filename 'Microsoft-Windows-10-Pro-digital-license-key-keyslo.co_.uk-4-2.webp' does not match folder name, though image artwork shows Office 2016 Professional Plus.",
  },
  {
    folder: "pp 2021 DVD",
    reason: "Secondary images Untitled design(3), (5), and Untitled design show 2024 packaging inside the 2021 DVD folder; kept 2021 DVD artwork as primary.",
  },
  {
    folder: "visio & project 2021",
    reason: "Folder groups Visio Professional 2021 and Project Professional 2021 together in bundled artwork.",
  },
  {
    folder: "win server 2016 dat digital",
    reason: "Artwork includes small 'TEAMNET' corner watermark.",
  },
  {
    folder: "win 10 home  STICKER / win 10 pro oem Sticker / win 11 home sticker / win 11 pro oem sticker",
    reason: "All 17 sticker images expose partial COA product key characters (and win 10 home STICKER/Untitled design.jpg shows Windows 11 Pro); excluded from public assets pending redacted photos.",
  },
];

function fileHash(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 12);
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source image directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  // Clean output directories so repeated runs stay idempotent and never accumulate stale files
  fs.rmSync(PRODUCTS_OUT_DIR, { recursive: true, force: true });
  fs.rmSync(CATEGORIES_OUT_DIR, { recursive: true, force: true });
  fs.rmSync(FEATURED_OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(PRODUCTS_OUT_DIR, { recursive: true });
  fs.mkdirSync(CATEGORIES_OUT_DIR, { recursive: true });
  fs.mkdirSync(FEATURED_OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(REPORT_OUT_PATH), { recursive: true });

  const discoveredFolders = fs
    .readdirSync(SOURCE_DIR)
    .filter((name) => fs.statSync(path.join(SOURCE_DIR, name)).isDirectory())
    .sort((a, b) => a.localeCompare(b));

  const hashRegistry = new Map();
  const unsupportedFiles = [];
  const excludedSensitiveImages = [];
  const unmappedFolders = [];
  const importedByVariant = new Map();

  let totalSourceImages = 0;
  let totalImportedImages = 0;

  for (const folder of discoveredFolders) {
    const folderPath = path.join(SOURCE_DIR, folder);
    const config = FOLDER_CONFIG[folder];
    if (!config) {
      unmappedFolders.push(folder);
    }

    const files = fs
      .readdirSync(folderPath)
      .filter((f) => !f.startsWith("."))
      .sort((a, b) => {
        if (config?.preferredPrimary === a) return -1;
        if (config?.preferredPrimary === b) return 1;
        return a.localeCompare(b);
      });

    for (const file of files) {
      const fullPath = path.join(folderPath, file);
      if (fs.statSync(fullPath).isDirectory()) continue;
      const ext = path.extname(file).toLowerCase();
      if (!SUPPORTED_EXTENSIONS.has(ext)) {
        unsupportedFiles.push(`${folder}/${file}`);
        continue;
      }

      totalSourceImages++;
      const relKey = `${folder}/${file}`;
      const sha = fileHash(fullPath);

      if (!hashRegistry.has(sha)) {
        hashRegistry.set(sha, []);
      }
      hashRegistry.get(sha).push(relKey);

      if (EXCLUDED_IMAGES[relKey]) {
        excludedSensitiveImages.push({
          source: relKey,
          reason: EXCLUDED_IMAGES[relKey],
        });
        continue;
      }

      if (!config) continue;

      const variantSlug = config.variantSlug;
      if (!importedByVariant.has(variantSlug)) {
        importedByVariant.set(variantSlug, []);
      }
      const existingList = importedByVariant.get(variantSlug);
      const index = existingList.length + 1;
      const outFileName = `${variantSlug}-${String(index).padStart(2, "0")}.webp`;
      const variantOutDir = path.join(PRODUCTS_OUT_DIR, variantSlug);
      fs.mkdirSync(variantOutDir, { recursive: true });
      const outFilePath = path.join(variantOutDir, outFileName);

      await sharp(fullPath)
        .rotate()
        .resize(900, 900, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 86, effort: 4 })
        .toFile(outFilePath);

      const publicPath = `/images/products/${variantSlug}/${outFileName}`;
      existingList.push(publicPath);
      totalImportedImages++;
    }
  }

  // Copy curated category and featured showcase copies strictly from verified imported product assets
  const categoryShowcaseSources = {
    windows: "windows-11-pro-fpp/windows-11-pro-fpp-01.webp",
    office: "office-home-business-2024-fpp/office-home-business-2024-fpp-01.webp",
    "microsoft-365": "microsoft-365-account/microsoft-365-account-01.webp",
    "windows-server": "windows-server-2025-datacenter-digital/windows-server-2025-datacenter-digital-01.webp",
    "visio-project": "visio-project-pro-2021/visio-project-pro-2021-01.webp",
  };

  for (const [catSlug, rel] of Object.entries(categoryShowcaseSources)) {
    const src = path.join(PRODUCTS_OUT_DIR, rel);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(CATEGORIES_OUT_DIR, `${catSlug}.webp`));
    }
  }

  const featuredShowcaseSources = {
    "windows-11-pro": "windows-11-pro-fpp/windows-11-pro-fpp-01.webp",
    "office-home-business-2024": "office-home-business-2024-fpp/office-home-business-2024-fpp-01.webp",
    "windows-server-2025-datacenter": "windows-server-2025-datacenter-digital/windows-server-2025-datacenter-digital-01.webp",
    "microsoft-365-account": "microsoft-365-account/microsoft-365-account-01.webp",
    "visio-project-2021": "visio-project-pro-2021/visio-project-pro-2021-01.webp",
  };

  for (const [featSlug, rel] of Object.entries(featuredShowcaseSources)) {
    const src = path.join(PRODUCTS_OUT_DIR, rel);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(FEATURED_OUT_DIR, `${featSlug}.webp`));
    }
  }

  const duplicateFiles = [];
  for (const [hash, files] of hashRegistry.entries()) {
    if (files.length > 1) {
      duplicateFiles.push({ hash, files });
    }
  }

  const variantImages = Object.fromEntries(
    [...importedByVariant.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  );

  const report = {
    generatedAt: new Date().toISOString(),
    discoveredFolderCount: discoveredFolders.length,
    discoveredFolders,
    totalSourceImages,
    importedImages: totalImportedImages,
    excludedSensitiveCount: excludedSensitiveImages.length,
    excludedSensitiveImages,
    duplicateFiles,
    unsupportedFiles,
    unmappedFolders,
    missingProductInformation: [
      "Confirmed commercial INR pricing has not been supplied (explicit demo pricing mode is configurable).",
      "Verified customer support phone, email, and business policy sign-off are pending store owner input.",
      "Redacted OEM COA sticker product imagery is needed for the 4 Sticker variants.",
      "Verified activation guides and hardware specification sheets per SKU are pending owner review.",
    ],
    foldersRequiringManualReview: FOLDERS_REQUIRING_MANUAL_REVIEW,
    variantImages,
  };

  fs.writeFileSync(REPORT_OUT_PATH, JSON.stringify(report, null, 2) + "\n", "utf8");

  console.log(`Discovered folders: ${report.discoveredFolderCount}`);
  console.log(`Source images inspected: ${report.totalSourceImages}`);
  console.log(`Imported WebP images: ${report.importedImages}`);
  console.log(`Excluded sensitive images: ${report.excludedSensitiveCount}`);
  console.log(`Duplicate file groups: ${report.duplicateFiles.length}`);
  console.log(`Unsupported files: ${report.unsupportedFiles.length}`);
  console.log(`Inventory report written to ${path.relative(ROOT, REPORT_OUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
