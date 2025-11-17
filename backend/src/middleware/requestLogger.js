import { logger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * 请求日志中间件
 */
export function requestLogger(req, res, next) {
  const startTime = Date.now();
  const requestId = uuidv4().substring(0, 8);
  
  // 将请求ID添加到请求对象中
  req.requestId = requestId;
  
  // 获取客户端信息
  const clientInfo = {
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    referer: req.get('Referer')
  };
  
  // 记录请求开始
  logger.info(`Request started: ${req.method} ${req.originalUrl}`, {
    headers: {
      'content-type': req.get('Content-Type'),
      'content-length': req.get('Content-Length'),
      'accept': req.get('Accept')
    },
    query: req.query,
    body: req.method === 'POST' ? '[BODY DATA]' : undefined
  }, {
    requestId,
    ip: clientInfo.ip
  });
  
  // 监听响应完成
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const responseSize = res.get('Content-Length') || 0;
    
    // 记录请求完成
    logger.apiRequest(
      req.method,
      req.originalUrl,
      res.statusCode,
      duration,
      {
        requestId,
        ip: clientInfo.ip,
        responseSize: `${responseSize} bytes`
      }
    );
    
    // 记录慢请求
    if (duration > 5000) { // 5秒以上
      logger.warn(`Slow request detected: ${req.method} ${req.originalUrl}`, {
        duration: `${duration}ms`,
        statusCode: res.statusCode
      }, {
        requestId,
        ip: clientInfo.ip
      });
    }
  });
  
  // 监听响应错误
  res.on('error', (error) => {
    const duration = Date.now() - startTime;
    
    logger.error(`Request error: ${req.method} ${req.originalUrl}`, {
      error: error.message,
      stack: error.stack,
      duration: `${duration}ms`
    }, {
      requestId,
      ip: clientInfo.ip
    });
  });
  
  next();
}

/**
 * 文件上传日志中间件
 */
export function fileUploadLogger(req, res, next) {
  if (req.file || req.files) {
    const files = req.files || [req.file];
    const fileInfo = files.map(file => ({
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: `${(file.size / 1024 / 1024).toFixed(2)}MB`
    }));
    
    logger.userAction('File Upload', 'anonymous', {
      fileCount: files.length,
      files: fileInfo,
      totalSize: `${(files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(2)}MB`
    }, {
      requestId: req.requestId,
      ip: req.ip
    });
  }
  
  next();
}