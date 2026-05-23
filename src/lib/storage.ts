import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-");
}

async function saveFile(file: File, folder: string) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = sanitizeFilename(file.name || "upload");
  const fileName = `${crypto.randomUUID()}-${safeName}`;
  const absolutePath = path.join(process.cwd(), folder, fileName);

  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, buffer);

  const relativePath = path
    .join(folder, fileName)
    .replace(/\\/g, "/");

  return { absolutePath, relativePath };
}

export async function saveCoverImage(file: File) {
  const { relativePath } = await saveFile(file, path.join("public", "covers"));
  return `/${relativePath.replace(/^public\//, "")}`;
}

export async function saveEbookFile(file: File) {
  const { relativePath } = await saveFile(file, path.join("uploads", "ebooks"));
  return relativePath;
}
