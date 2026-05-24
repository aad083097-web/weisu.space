import { Controller, Post, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuid } from 'uuid';
import { extname, join } from 'path';
import sharp from 'sharp';
import { promises as fs } from 'fs';

// 上传目录：优先读环境变量 UPLOADS_DIR，否则用默认绝对路径
const UPLOADS_ROOT = process.env.UPLOADS_DIR
  ? process.env.UPLOADS_DIR
  : join('/www/wwwroot/personal-memory-garden/backend', 'uploads');

const IMAGES_DIR = join(UPLOADS_ROOT, 'images');
const THUMBS_DIR = join(UPLOADS_ROOT, 'thumbnails');

// ========== 图片处理配置 ==========
const MAX_DIMENSION = 3840;        // 4K 分辨率上限
const THUMB_WIDTH = 600;           // 缩略图宽度（列表/详情）
const MICRO_WIDTH = 200;           // 微缩图宽度（网格快速首屏加载）
const JPEG_QUALITY = 82;           // 主图 JPEG 质量
const THUMB_QUALITY = 70;          // 缩略图质量
const MICRO_QUALITY = 50;          // 微缩图质量
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB 上限，覆盖手机直拍照片

// 支持的文件类型（含 HEIC/HEIF）
const ALLOWED_MIMES = /^image\/(jpeg|png|gif|webp|heic|heif|x-ms-bmp)$/;
const HEIC_MIMES = /^image\/(heic|heif)$/;

function getBackendUrl(): string {
  return process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3003}`;
}

/**
 * 核心：图片压缩 + 缩略图生成
 * - 超过 4K 分辨率 → 等比缩放
 * - HEIC/HEIF → 转 JPEG
 * - 所有图片 → JPEG 压缩（GIF 保持原样）
 * - 生成 600px 宽度缩略图
 */
async function processImage(filePath: string, filename: string): Promise<{
  width: number;
  height: number;
  size: number;
}> {
  await fs.mkdir(THUMBS_DIR, { recursive: true });

  const image = sharp(filePath, { failOn: 'none' });
  const metadata = await image.metadata();
  const isGif = metadata.format === 'gif';

  // 判断是否需要缩小
  const origW = metadata.width || 0;
  const origH = metadata.height || 0;
  const needsResize = origW > MAX_DIMENSION || origH > MAX_DIMENSION;

  // 第一步：压缩主图
  // .rotate() 读取 EXIF 方向标签并自动旋转像素，解决手机照片方向错误问题
  let pipeline = image.rotate();
  if (needsResize) {
    pipeline = pipeline.resize(MAX_DIMENSION, MAX_DIMENSION, {
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  const tmpPath = filePath + '.tmp';
  try {
    if (isGif) {
      // GIF 保持原样
      await pipeline.toFile(tmpPath);
    } else {
      // 统一输出为 JPEG（包括 HEIC → JPEG 转换）
      await pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toFile(tmpPath);
    }
    // 用压缩后的文件替换原文件
    await fs.rename(tmpPath, filePath);
  } catch {
    // 压缩失败则清理临时文件，保留原文件
    try { await fs.unlink(tmpPath); } catch {}
  }

  // 第二步：生成 600px 缩略图
  const thumbFilename = `thumb_${filename.replace(/\.[^.]+$/, '.jpg')}`;
  const thumbPath = join(THUMBS_DIR, thumbFilename);

  try {
    await sharp(filePath)
      .resize(THUMB_WIDTH, THUMB_WIDTH, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: THUMB_QUALITY, mozjpeg: true })
      .toFile(thumbPath);
  } catch (err: any) {
    console.warn('[upload] 缩略图生成失败:', err.message);
  }

  // 第三步：生成 200px 微缩图（首屏极速加载）
  const microFilename = `micro_${filename.replace(/\.[^.]+$/, '.jpg')}`;
  const microPath = join(THUMBS_DIR, microFilename);

  try {
    await sharp(filePath)
      .resize(MICRO_WIDTH, MICRO_WIDTH, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: MICRO_QUALITY, mozjpeg: true })
      .toFile(microPath);
  } catch (err: any) {
    console.warn('[upload] 微缩图生成失败:', err.message);
  }

  // 获取最终尺寸信息
  try {
    const finalMeta = await sharp(filePath).metadata();
    const stat = await fs.stat(filePath);
    return {
      width: finalMeta.width || 0,
      height: finalMeta.height || 0,
      size: stat.size,
    };
  } catch {
    return { width: 0, height: 0, size: 0 };
  }
}

@Controller('upload')
export class UploadController {
  @Post('image')
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: IMAGES_DIR,
      filename: (_req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        // HEIC/HEIF → 转存为 .jpg
        const normExt = HEIC_MIMES.test(file.mimetype) ? '.jpg' : ext;
        cb(null, `${uuid()}${normExt}`);
      },
    }),
    fileFilter: (_req, file, cb) => {
      if (!file.mimetype.match(ALLOWED_MIMES)) {
        return cb(new BadRequestException('不支持的文件类型，仅支持 JPG、PNG、GIF、WebP、HEIC、BMP'), false);
      }
      cb(null, true);
    },
    limits: { fileSize: MAX_FILE_SIZE },
  }))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('请选择图片文件');

    const baseUrl = getBackendUrl();
    const imageUrl = `${baseUrl}/uploads/images/${file.filename}`;
    const thumbFilename = `thumb_${file.filename.replace(/\.[^.]+$/, '.jpg')}`;
    const thumbUrl = `${baseUrl}/uploads/thumbnails/${thumbFilename}`;
    const microFilename = `micro_${file.filename.replace(/\.[^.]+$/, '.jpg')}`;
    const microUrl = `${baseUrl}/uploads/thumbnails/${microFilename}`;

    // 同步处理图片（压缩 + 缩略图），确保返回时文件已就绪
    let width = 0, height = 0, size = file.size;
    try {
      const result = await processImage(file.path, file.filename);
      width = result.width;
      height = result.height;
      size = result.size;
      console.log(`[upload] 图片处理完成: ${file.filename} → ${(size / 1024).toFixed(0)}KB, ${width}x${height}`);
    } catch (err: any) {
      console.error(`[upload] 图片处理异常: ${file.filename}`, err.message);
      // 处理失败不影响上传，原图仍然可用
    }

    return {
      success: true,
      data: {
        url: imageUrl,
        originalUrl: imageUrl,
        thumbnailUrl: thumbUrl,
        microUrl,
        width,
        height,
        size,
      },
      message: '图片上传成功',
    };
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('video', {
    storage: diskStorage({
      destination: join(UPLOADS_ROOT, 'videos'),
      filename: (_req, file, cb) => {
        cb(null, `${uuid()}${extname(file.originalname)}`);
      },
    }),
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  }))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('请选择视频文件');
    return {
      success: true,
      data: {
        url: `${getBackendUrl()}/uploads/videos/${file.filename}`,
        thumbnailUrl: '',
        duration: 0, size: file.size, width: 0, height: 0,
      },
      message: '视频上传成功',
    };
  }
}
