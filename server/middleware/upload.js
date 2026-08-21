import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '..', 'uploads');

// Ensures the target folder exists before multer tries to write into it
const ensureDir = (dir) => {
  const full = path.join(uploadsRoot, dir);
  if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
  return full;
};

const storage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => cb(null, ensureDir(subfolder)),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });

const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Only image files (jpg, png, webp, gif) are allowed'));
};

const limits = { fileSize: 5 * 1024 * 1024, files: 6 }; // 5MB per file, max 6 files

export const uploadProductImages = multer({ storage: storage('products'), fileFilter: imageFilter, limits }).array('images', 6);
export const uploadAvatar = multer({ storage: storage('avatars'), fileFilter: imageFilter, limits: { ...limits, files: 1 } }).single('avatar');

// Converts multer's req.files into public URLs the client can render directly
export const filesToUrls = (req) => (req.files || []).map((f) => `/uploads/products/${f.filename}`);
export const fileToUrl = (req) => (req.file ? `/uploads/avatars/${req.file.filename}` : undefined);

// ---------- Image compression ----------
// Resizes + re-compresses uploaded images in place after multer saves them.
// GIFs are skipped so animated uploads aren't flattened to a single frame.
const COMPRESSIBLE = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const compressImage = async (filePath, maxWidth) => {
  const ext = path.extname(filePath).toLowerCase();
  if (!COMPRESSIBLE.has(ext)) return;
  const tmpPath = `${filePath}.compressing`;
  try {
    let pipeline = sharp(filePath).rotate().resize({ width: maxWidth, withoutEnlargement: true });
    if (ext === '.jpg' || ext === '.jpeg') pipeline = pipeline.jpeg({ quality: 78, mozjpeg: true });
    else if (ext === '.png') pipeline = pipeline.png({ quality: 78, compressionLevel: 8 });
    else if (ext === '.webp') pipeline = pipeline.webp({ quality: 78 });
    await pipeline.toFile(tmpPath);
    await fs.promises.rename(tmpPath, filePath);
  } catch (err) {
    // Non-fatal — keep the original upload rather than fail the request
    console.error(`Image compression failed for ${filePath}:`, err.message);
    if (fs.existsSync(tmpPath)) await fs.promises.unlink(tmpPath).catch(() => {});
  }
};

// Call after uploadProductImages / uploadAvatar has run, before responding.
export const compressUploaded = async (req, maxWidth = 1600) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) return;
  await Promise.all(files.map((f) => compressImage(f.path, maxWidth)));
};
