import { logger } from '../utils/logger.js';

/**
 * 验证图片文件中间件
 */
export function validateImageFile(req, res, next) {
  try {
    // 检查是否有文件上传
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        error: '请选择要上传的图片文件'
      });
    }

    // 单文件验证
    if (req.file) {
      const validationResult = validateSingleFile(req.file);
      if (!validationResult.valid) {
        return res.status(400).json({
          success: false,
          error: validationResult.error
        });
      }
    }

    // 多文件验证
    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        const validationResult = validateSingleFile(file);
        if (!validationResult.valid) {
          return res.status(400).json({
            success: false,
            error: `文件 ${file.originalname}: ${validationResult.error}`
          });
        }
      }
    }

    next();
  } catch (error) {
    logger.error('文件验证失败:', error);
    res.status(500).json({
      success: false,
      error: '文件验证失败'
    });
  }
}

/**
 * 验证单个文件
 * @param {Object} file - 文件对象
 * @returns {Object} 验证结果
 */
function validateSingleFile(file) {
  // 基础检查
  if (!file || typeof file !== 'object') {
    return {
      valid: false,
      error: '文件对象无效'
    };
  }

  // 检查必要字段
  if (!file.mimetype || !file.size || !file.originalname) {
    return {
      valid: false,
      error: '文件信息不完整'
    };
  }

  // 检查文件类型
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp'
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: '不支持的文件类型。仅支持 JPEG、PNG、WebP 格式'
    };
  }

  // 检查文件大小 (10MB)
  const maxSize = 10 * 1024 * 1024;
  if (typeof file.size !== 'number' || file.size <= 0 || file.size > maxSize) {
    return {
      valid: false,
      error: file.size <= 0 ? '文件大小无效' : '文件大小超过限制。最大支持 10MB'
    };
  }

  // 检查文件名
  if (typeof file.originalname !== 'string' || file.originalname.length === 0 || file.originalname.length > 255) {
    return {
      valid: false,
      error: '文件名无效或过长'
    };
  }

  // 检查文件扩展名
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const fileExtension = file.originalname.toLowerCase().match(/\.[^.]+$/);
  
  if (!fileExtension || !allowedExtensions.includes(fileExtension[0])) {
    return {
      valid: false,
      error: '文件扩展名无效'
    };
  }

  // 检查文件路径（如果存在）
  if (file.path && typeof file.path !== 'string') {
    return {
      valid: false,
      error: '文件路径无效'
    };
  }

  return { valid: true };
}

/**
 * 验证压缩参数中间件
 */
export function validateCompressionParams(req, res, next) {
  try {
    const { quality, format } = req.body;

    // 验证质量参数
    if (quality !== undefined) {
      // 类型检查
      if (typeof quality !== 'string' && typeof quality !== 'number') {
        return res.status(400).json({
          success: false,
          error: '压缩质量参数类型无效'
        });
      }

      const qualityNum = parseInt(quality);
      if (isNaN(qualityNum) || qualityNum < 1 || qualityNum > 100) {
        return res.status(400).json({
          success: false,
          error: '压缩质量必须在 1-100 之间'
        });
      }
      req.body.quality = qualityNum;
    } else {
      // 设置默认值
      req.body.quality = 80;
    }

    // 验证格式参数
    if (format !== undefined) {
      if (typeof format !== 'string') {
        return res.status(400).json({
          success: false,
          error: '输出格式参数类型无效'
        });
      }

      const allowedFormats = ['jpeg', 'jpg', 'png', 'webp'];
      const normalizedFormat = format.toLowerCase().trim();
      
      if (!normalizedFormat || !allowedFormats.includes(normalizedFormat)) {
        return res.status(400).json({
          success: false,
          error: '不支持的输出格式。支持的格式: jpeg, png, webp'
        });
      }
      req.body.format = normalizedFormat;
    }

    // 验证其他可能的参数
    const allowedParams = ['quality', 'format'];
    const extraParams = Object.keys(req.body).filter(key => !allowedParams.includes(key));
    
    if (extraParams.length > 0) {
      logger.warn(`收到未知参数: ${extraParams.join(', ')}`);
    }

    next();
  } catch (error) {
    logger.error('参数验证失败:', error);
    res.status(500).json({
      success: false,
      error: '参数验证失败'
    });
  }
}