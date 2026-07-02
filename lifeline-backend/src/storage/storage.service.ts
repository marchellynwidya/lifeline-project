import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class StorageService {
  private readonly uploadRoot = path.join(process.cwd(), 'uploads');

  constructor() {
    if (!fs.existsSync(this.uploadRoot)) {
      fs.mkdirSync(this.uploadRoot, { recursive: true });
    }
  }

  async save(buffer: Buffer, originalName: string): Promise<string> {
    const ext = path.extname(originalName);
    const safeName = `${randomUUID()}${ext}`;
    const fullPath = path.join(this.uploadRoot, safeName);

    await fs.promises.writeFile(fullPath, buffer);

    return safeName;
  }

  getAbsolutePath(storagePath: string): string {
    return path.join(this.uploadRoot, storagePath);
  }

  async delete(storagePath: string): Promise<void> {
    const fullPath = this.getAbsolutePath(storagePath);
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  }
}