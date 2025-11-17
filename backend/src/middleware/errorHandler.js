import { logger } from '../utils/logger.js';

/**
 * 全局错误处理中间件
 */
export function errorHandler(error, req, res, next) {
  logger.error('服务器错误:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Multer 错误处理
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      error: '文件大小超过限制，最大支持 10MB'
    });
  }

  if (error.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      error: '文件数量超过限制，最多支持 10 个文件'
    });
  }

  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      error: '意外的文件字段'
    });
  }

  // 文件类型错误
  if (error.message && error.message.includes('不支持的文件类型')) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }

  // Sharp 图片处理错误
  if (error.message && error.message.includes('Input file')) {
    return res.status(400).json({
      success: false,
      error: '无效的图片文件或文件已损坏'
    });
  }

  // 磁盘空间不足
  if (error.code === 'ENOSPC') {
    return res.status(507).json({
      success: false,
      error: '服务器存储空间不足，请稍后再试'
    });
  }

  // 权限错误
  if (error.code === 'EACCES' || error.code === 'EPERM') {
    return res.status(500).json({
      success: false,
      error: '服务器权限错误'
    });
  }

  // 文件不存在
  if (error.code === 'ENOENT') {
    return res.status(404).json({
      success: false,
      error: '文件不存在'
    });
  }

  // 网络超时
  if (error.code === 'ETIMEDOUT') {
    return res.status(408).json({
      success: false,
      error: '请求超时，请重试'
    });
  }

  // 默认服务器错误
  const statusCode = error.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? '服务器内部错误' 
    : error.message;

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      details: error
    })
  });
}