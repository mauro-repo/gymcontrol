// src/middlewares/upload.middleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

// ✅ MAPEO DE TIPOS A SUBCARPETAS
const FOLDER_MAP = {
  avatar:    'profiles',
  producto:  'products',
  categoria: 'categories',
  actividad: 'activities',
  logo:      'logo'
};

// ✅ CONFIGURACIONES DE REDIMENSIONADO POR TIPO (con Sharp)
const RESIZE_CONFIGS = {
  avatar:    { width: 300,  height: 300,  fit: 'cover' },
  producto:  { width: 800,  height: 800,  fit: 'cover' },
  categoria: { width: 600,  height: 400,  fit: 'cover' },
  actividad: { width: 900,  height: 600,  fit: 'cover' },
  logo:      { width: 400,  height: 150,  fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }
};

// ✅ FILE FILTER: Solo acepta .jpg, .jpeg, .png
const fileFilter = (req, file, cb) => {
  const allowed = /\.(jpg|jpeg|png)$/i;
  if (allowed.test(path.extname(file.originalname))) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten imágenes JPG, JPEG o PNG'), false);
  }
};

// ✅ MULTER CONFIGURADO: 2MB límite, fileFilter, memoria (para procesar con sharp)
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});

// ✅ FUNCIÓN PARA PROCESAR Y GUARDAR EN LA SUBCARPETA CORRESPONDIENTE
export async function processImage(buffer, tipo = 'producto') {
  const subfolder = FOLDER_MAP[tipo] || 'products';
  const targetDir = path.join(UPLOAD_DIR, subfolder);
  
  // Crear la subcarpeta si no existe
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  const config = RESIZE_CONFIGS[tipo] || RESIZE_CONFIGS.producto;
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
  const outputPath = path.join(targetDir, filename);
  
  // ✅ REDIMENSIONAMIENTO CON SHARP + CONVERSIÓN A WEBP
  await sharp(buffer)
    .resize(config.width, config.height, { fit: config.fit, background: config.background })
    .webp({ quality: 85 })
    .toFile(outputPath);
  
  // La URL pública incluye la subcarpeta
  return `/uploads/${subfolder}/${filename}`;
}

// ✅ SINGLE FILE: Para rutas que suben una sola imagen
export function uploadAndProcess(fieldName, tipo) {
  return [
    uploadImage.single(fieldName),
    async (req, res, next) => {
      if (!req.file) return next();
      try {
        req.file.processedUrl = await processImage(req.file.buffer, tipo);
        next();
      } catch (err) {
        next(err);
      }
    }
  ];
}

// ✅ MULTIPLE FILES: Para rutas que suben varias imágenes (logos claro/oscuro)
export function uploadMultipleAndProcess(fields) {
  const multerFields = fields.map(f => ({ name: f.name, maxCount: 1 }));
  return [
    uploadImage.fields(multerFields),
    async (req, res, next) => {
      if (!req.files) return next();
      try {
        for (const field of fields) {
          if (req.files[field.name]?.[0]) {
            req.files[field.name][0].processedUrl = await processImage(
              req.files[field.name][0].buffer,
              field.tipo
            );
          }
        }
        next();
      } catch (err) {
        next(err);
      }
    }
  ];
}