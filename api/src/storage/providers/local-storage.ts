import { createWriteStream } from "fs";
import { resolve, dirname, basename, extname } from "node:path";
import { mkdir } from "node:fs/promises";
import { pipeline } from "stream/promises";

import type { StorageProvider, UploadFileAsStreamInput } from "../storage";

const BASE_PATH = "../../../../uploads";

export class LocalStorageProvider implements StorageProvider {
  private readonly baseDir: string;

  constructor() {
    this.baseDir = BASE_PATH;
  }

  private sanitizeFileName(fileName: string) {
    const ext = extname(fileName);
    const baseName = basename(fileName, ext);
    const sanitizedBaseName = baseName.replace(/[^a-zA-Z0-9]/g, "");

    return sanitizedBaseName.concat(ext);
  }

  private resolveSafePath(relativePath: string): string {
    const resolved = resolve(this.baseDir, relativePath);

    if (!resolved.startsWith(this.baseDir)) {
      throw new Error("Invalid path traversal attempt");
    }

    return resolved;
  }

  public async uploadFileAsStream({
    path,
    contentType,
    stream,
  }: UploadFileAsStreamInput) {
    const key = this.sanitizeFileName(path);

    const fullPath = this.resolveSafePath(key);

    await mkdir(dirname(fullPath), { recursive: true });

    const writeStream = createWriteStream(fullPath);

    await pipeline(stream, writeStream);

    return {
      url: fullPath,
    };
  }
}
