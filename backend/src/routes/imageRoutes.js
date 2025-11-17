import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import mime from 'mime-types';

import { compressImage } from '../services/imageService.js';
import { validateImageFile, validateCompressionParams } from '../middleware/validation.js';
import { fileUploadLogger } from '../middleware/requestLogger.js';
import { logger } from '../utils/logger.js';

/**
 * 安全地处理文件名
 * @param {string} filename - 原始文件名
 * @returns {string} 处理后的安全文件名
 */
const sanitizeFilename = (filename) => {
  // 参数验证
  if (!filename || typeof filename !== 'string') {
    return `unknown_${Date.now()}`;
  }
  
  try {
    // 提取文件名和扩展名
    const lastDotIndex = filename.lastIndexOf('.');
    const hasExtension = lastDotIndex > 0 && lastDotIndex < filename.length - 1;
    const baseName = hasExtension ? filename.substring(0, lastDotIndex) : filename;
    const extension = hasExtension ? filename.substring(lastDotIndex) : '';
    
    // URL解码（处理编码的文件名）
    let decoded = baseName;
    if (baseName.includes('%')) {
      try {
        decoded = decodeURIComponent(baseName);
      } catch (e) {
        // 解码失败，保持原样
      }
    }
    
    // 移除危险字符，保留：中文、英文、数字、下划线、连字符、空格
    let sanitized = decoded
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9_\-\s]/g, '_')
      .replace(/\s+/g, '_') // 将多个空格替换为单个下划线
      .replace(/_+/g, '_') // 将多个下划线合并为一个
      .replace(/^_+|_+$/g, ''); // 移除首尾下划线
    
    // 限制文件名长度（保留扩展名空间）
    const maxBaseLength = 100;
    if (sanitized.length > maxBaseLength) {
      sanitized = sanitized.substring(0, maxBaseLength);
    }
    
    // 确保文件名不为空
    if (!sanitized) {
      sanitized = `file_${Date.now()}`;
    }
    
    // 清理扩展名（只保留字母数字和点）
    const cleanExtension = extension.replace(/[^a-zA-Z0-9.]/g, '').toLowerCase();
    
    return sanitized + cleanExtension;
  } catch (error) {
    logger.warn('文件名处理异常:', { filename, error: error.message });
    return `file_${Date.now()}`;
  }
};

/**
 * 处理文件名的中间件
 * 确保上传的文件名安全且符合系统要求
 */
const handleFilename = (req, res, next) => {
  try {
    // 处理单个文件
    if (req.file?.originalname) {
      const originalName = req.file.originalname;
      const sanitized = sanitizeFilename(originalName);
      req.file.originalname = sanitized;
      
      if (originalName !== sanitized) {
        logger.info('文件名已清理', { 
          original: originalName, 
          sanitized,
          requestId: req.id 
        });
      }
    }
    
    // 处理多个文件
    if (Array.isArray(req.files) && req.files.length > 0) {
      req.files.forEach((file, index) => {
        if (file.originalname) {
          const originalName = file.originalname;
          const sanitized = sanitizeFilename(originalName);
          file.originalname = sanitized;
          
          if (originalName !== sanitized) {
            logger.info('文件名已清理', { 
              index,
              original: originalName, 
              sanitized,
              requestId: req.id 
            });
          }
        }
      });
    }
    
    next();
  } catch (error) {
    logger.error('文件名处理中间件错误:', error);
    next(error);
  }
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// 配置 multer 存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型。仅支持 JPEG, PNG, WebP 格式'), false);
  }
};

// 配置 multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 10 // 最多10个文件
  },
  // 处理中文文件名编码
  preservePath: false,
  // 确保文件名正确编码
  onError: (err, next) => {
    next(err);
  }
});

// 压缩单个图片
router.post('/compress', upload.single('image'), handleFilename, fileUploadLogger, validateImageFile, validateCompressionParams, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择要压缩的图片文件'
      });
    }

    const { quality = 80, format } = req.body;
    
    logger.info(`开始压缩图片: ${req.file.originalname}`);
    
    const result = await compressImage(req.file, {
      quality: parseInt(quality),
      format: format || req.file.mimetype.split('/')[1]
    });

    logger.info(`图片压缩完成: ${req.file.originalname}, 压缩率: ${result.compressionRatio}%`);

    // 设置响应头确保中文正确显示
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    
    res.json({
      success: true,
      data: {
        success: true,
        original: {
          filename: req.file.originalname,
          size: req.file.size,
          path: `/uploads/${req.file.filename}`,
          previewUrl: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
        },
        compressed: {
          filename: result.filename,
          size: result.size,
          path: `/compressed/${result.filename}`,
          downloadUrl: `${req.protocol}://${req.get('host')}/compressed/${result.filename}`
        },
        compressionRatio: result.compressionRatio,
        savedBytes: result.savedBytes
      }
    });

  } catch (error) {
    logger.error('图片压缩失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '图片压缩失败'
    });
  }
});

// 批量压缩图片
router.post('/compress-batch', upload.array('images', 10), handleFilename, fileUploadLogger, validateCompressionParams, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: '请选择要压缩的图片文件'
      });
    }

    const { quality = 80, format } = req.body;
    const results = [];
    let totalOriginalSize = 0;
    let totalCompressedSize = 0;

    logger.info(`开始批量压缩 ${req.files.length} 个图片`);

    for (const file of req.files) {
      try {
        const result = await compressImage(file, {
          quality: parseInt(quality),
          format: format || file.mimetype.split('/')[1]
        });

        totalOriginalSize += file.size;
        totalCompressedSize += result.size;

        results.push({
          success: true,
          original: {
            filename: file.originalname,
            size: file.size,
            path: `/uploads/${file.filename}`,
            previewUrl: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
          },
          compressed: {
            filename: result.filename,
            size: result.size,
            path: `/compressed/${result.filename}`,
            downloadUrl: `${req.protocol}://${req.get('host')}/compressed/${result.filename}`
          },
          compressionRatio: result.compressionRatio,
          savedBytes: result.savedBytes
        });

      } catch (error) {
        logger.error(`压缩文件 ${file.originalname} 失败:`, error);
        results.push({
          success: false,
          original: {
            filename: file.originalname,
            size: file.size,
            path: `/uploads/${file.filename}`,
            previewUrl: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
          },
          error: error.message
        });
      }
    }

    const overallCompressionRatio = totalOriginalSize > 0 
      ? Math.round(((totalOriginalSize - totalCompressedSize) / totalOriginalSize) * 100)
      : 0;

    logger.info(`批量压缩完成，总压缩率: ${overallCompressionRatio}%`);

    // 设置响应头确保中文正确显示
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    res.json({
      success: true,
      data: {
        results,
        summary: {
          totalFiles: req.files.length,
          successCount: results.filter(r => r.success).length,
          failureCount: results.filter(r => !r.success).length,
          totalOriginalSize,
          totalCompressedSize,
          overallCompressionRatio,
          totalSavedBytes: totalOriginalSize - totalCompressedSize
        }
      }
    });

  } catch (error) {
    logger.error('批量压缩失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '批量压缩失败'
    });
  }
});

// 获取支持的格式
router.get('/formats', (req, res) => {
  res.json({
    success: true,
    data: {
      supported: ['jpeg', 'jpg', 'png', 'webp'],
      maxSize: '10MB',
      maxFiles: 10
    }
  });
});

export default router;