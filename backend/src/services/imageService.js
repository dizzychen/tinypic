import sharp from 'sharp';
import { join, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';

import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 压缩图片
 * @param {Object} file - 上传的文件对象
 * @param {Object} options - 压缩选项
 * @param {number} options.quality - 压缩质量 (1-100)
 * @param {string} options.format - 输出格式 (jpeg, png, webp)
 * @returns {Promise<Object>} 压缩结果
 */
export async function compressImage(file, options = {}) {
  const {
    quality = 80,
    format = 'jpeg'
  } = options;

  // 记录开始时的内存使用
  const startMemory = process.memoryUsage();
  const startTime = Date.now();

  try {
    const inputPath = file.path;
    const outputFilename = `${uuidv4()}.${format}`;
    const outputPath = join(__dirname, '../../compressed', outputFilename);

    // 获取原始图片信息
    const originalStats = await fs.stat(inputPath);
    const originalSize = originalStats.size;
    
    // 检查可用内存
    const memoryUsage = process.memoryUsage();
    const availableMemory = memoryUsage.heapTotal - memoryUsage.heapUsed;
    
    if (originalSize > availableMemory * 0.5) {
      logger.warn(`文件过大，可能导致内存不足: ${(originalSize / 1024 / 1024).toFixed(2)}MB`);
    }

    // 创建 Sharp 实例，配置内存限制
    let sharpInstance = sharp(inputPath, {
      limitInputPixels: 268402689, // 限制输入像素数 (16384 x 16384)
      sequentialRead: true, // 顺序读取，减少内存使用
      density: 72 // 设置默认DPI
    });

    // 获取图片元数据
    const metadata = await sharpInstance.metadata();
    
    // 检查图片尺寸是否过大
    if (metadata.width && metadata.height) {
      const totalPixels = metadata.width * metadata.height;
      if (totalPixels > 50000000) { // 5000万像素
        logger.warn(`图片像素过多: ${totalPixels.toLocaleString()} 像素`);
      }
    }
    
    // 根据格式设置压缩选项
    switch (format.toLowerCase()) {
      case 'jpeg':
      case 'jpg':
        sharpInstance = sharpInstance.jpeg({
          quality,
          progressive: true,
          mozjpeg: true
        });
        break;
        
      case 'png':
        sharpInstance = sharpInstance.png({
          quality,
          compressionLevel: 9,
          progressive: true
        });
        break;
        
      case 'webp':
        sharpInstance = sharpInstance.webp({
          quality,
          effort: 6
        });
        break;
        
      default:
        throw new Error(`不支持的输出格式: ${format}`);
    }

    // 智能尺寸压缩 - 根据文件大小和尺寸决定压缩策略
    const shouldResize = metadata.width > 2048 || metadata.height > 2048 || originalSize > 5 * 1024 * 1024;
    
    if (shouldResize) {
      let maxDimension = 2048;
      
      // 根据文件大小调整最大尺寸
      if (originalSize > 8 * 1024 * 1024) {
        maxDimension = 1600; // 8MB以上文件，限制为1600px
      } else if (originalSize > 5 * 1024 * 1024) {
        maxDimension = 1920; // 5-8MB文件，限制为1920px
      }
      
      sharpInstance = sharpInstance.resize(maxDimension, maxDimension, {
        fit: 'inside',
        withoutEnlargement: true
      });
      
      logger.info(`图片尺寸压缩: ${metadata.width}x${metadata.height} -> 最大${maxDimension}px`);
    }

    // 执行压缩
    await sharpInstance.toFile(outputPath);

    // 获取压缩后的文件大小
    const compressedStats = await fs.stat(outputPath);
    const compressedSize = compressedStats.size;

    // 计算压缩率
    const compressionRatio = Math.round(((originalSize - compressedSize) / originalSize) * 100);
    const savedBytes = originalSize - compressedSize;

    // 记录文件信息用于后续清理
    const fileInfo = {
      originalPath: inputPath,
      compressedPath: outputPath,
      timestamp: Date.now()
    };
    
    // 调度文件清理（延迟1小时清理原始文件，24小时清理压缩文件）
    scheduleFileCleanup(fileInfo);

    // 记录性能统计
    const endTime = Date.now();
    const endMemory = process.memoryUsage();
    const processingTime = endTime - startTime;
    const memoryUsed = endMemory.heapUsed - startMemory.heapUsed;
    
    logger.info(`图片压缩完成: ${file.originalname}`, {
      processingTime: `${processingTime}ms`,
      memoryUsed: `${(memoryUsed / 1024 / 1024).toFixed(2)}MB`,
      compressionRatio: `${compressionRatio}%`,
      originalSize: `${(originalSize / 1024 / 1024).toFixed(2)}MB`,
      compressedSize: `${(compressedSize / 1024 / 1024).toFixed(2)}MB`
    });

    // 强制垃圾回收（如果可用）
    if (global.gc && memoryUsed > 50 * 1024 * 1024) { // 50MB以上触发GC
      global.gc();
      logger.info('触发垃圾回收');
    }

    return {
      filename: outputFilename,
      size: compressedSize,
      compressionRatio,
      savedBytes,
      originalSize,
      format,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        channels: metadata.channels,
        density: metadata.density
      }
    };

  } catch (error) {
    logger.error('图片压缩处理失败:', error);
    
    // 清理失败的文件
    try {
      if (file.path && await fs.access(file.path).then(() => true).catch(() => false)) {
        await fs.unlink(file.path);
        logger.info(`清理失败的原始文件: ${file.path}`);
      }
    } catch (cleanupError) {
      logger.warn('清理失败的文件时出错:', cleanupError);
    }
    
    throw new Error(`图片压缩失败: ${error.message}`);
  }
}

/**
 * 获取图片信息
 * @param {string} imagePath - 图片路径
 * @returns {Promise<Object>} 图片信息
 */
export async function getImageInfo(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    const stats = await fs.stat(imagePath);
    
    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      size: stats.size,
      channels: metadata.channels,
      density: metadata.density,
      hasAlpha: metadata.hasAlpha,
      isAnimated: metadata.pages > 1
    };
  } catch (error) {
    throw new Error(`获取图片信息失败: ${error.message}`);
  }
}

/**
 * 验证图片文件
 * @param {string} filePath - 文件路径
 * @returns {Promise<boolean>} 是否为有效图片
 */
export async function validateImage(filePath) {
  try {
    const metadata = await sharp(filePath).metadata();
    return !!(metadata.width && metadata.height);
  } catch (error) {
    return false;
  }
}

/**
 * 文件清理队列
 */
const cleanupQueue = new Set();

/**
 * 调度文件清理
 * @param {Object} fileInfo - 文件信息
 */
function scheduleFileCleanup(fileInfo) {
  const { originalPath, compressedPath, timestamp } = fileInfo;
  
  // 1小时后清理原始文件
  setTimeout(async () => {
    try {
      if (await fs.access(originalPath).then(() => true).catch(() => false)) {
        await fs.unlink(originalPath);
        logger.info(`定时清理原始文件: ${originalPath}`);
      }
    } catch (error) {
      logger.warn(`清理原始文件失败: ${originalPath}`, error);
    }
  }, 60 * 60 * 1000); // 1小时

  // 24小时后清理压缩文件
  setTimeout(async () => {
    try {
      if (await fs.access(compressedPath).then(() => true).catch(() => false)) {
        await fs.unlink(compressedPath);
        logger.info(`定时清理压缩文件: ${compressedPath}`);
      }
    } catch (error) {
      logger.warn(`清理压缩文件失败: ${compressedPath}`, error);
    }
  }, 24 * 60 * 60 * 1000); // 24小时
}

/**
 * 检查内存使用情况
 * @returns {Object} 内存使用信息
 */
export function checkMemoryUsage() {
  const usage = process.memoryUsage();
  const totalMemory = require('os').totalmem();
  const freeMemory = require('os').freemem();
  
  return {
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024), // MB
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024), // MB
    external: Math.round(usage.external / 1024 / 1024), // MB
    rss: Math.round(usage.rss / 1024 / 1024), // MB
    systemTotal: Math.round(totalMemory / 1024 / 1024), // MB
    systemFree: Math.round(freeMemory / 1024 / 1024), // MB
    systemUsed: Math.round((totalMemory - freeMemory) / 1024 / 1024), // MB
    systemUsagePercent: Math.round(((totalMemory - freeMemory) / totalMemory) * 100)
  };
}

/**
 * 检查磁盘空间
 * @param {string} directory - 目录路径
 * @returns {Promise<Object>} 磁盘空间信息
 */
export async function checkDiskSpace(directory) {
  try {
    const { execSync } = await import('child_process');
    const output = execSync(`df -h "${directory}"`, { encoding: 'utf8' });
    const lines = output.trim().split('\n');
    const data = lines[1].split(/\s+/);
    
    return {
      total: data[1],
      used: data[2],
      available: data[3],
      usePercentage: parseInt(data[4].replace('%', ''))
    };
  } catch (error) {
    logger.error('检查磁盘空间失败:', error);
    return null;
  }
}

/**
 * 清理过期文件
 * @param {string} directory - 目录路径
 * @param {number} maxAge - 最大年龄（毫秒）
 */
export async function cleanupOldFiles(directory, maxAge = 24 * 60 * 60 * 1000) {
  try {
    // 检查磁盘空间
    const diskSpace = await checkDiskSpace(directory);
    if (diskSpace && diskSpace.usePercentage > 80) {
      logger.warn(`磁盘空间不足: ${diskSpace.usePercentage}% 已使用`);
      // 如果磁盘空间不足，缩短清理时间
      maxAge = Math.min(maxAge, 6 * 60 * 60 * 1000); // 最多保留6小时
    }

    const files = await fs.readdir(directory);
    const now = Date.now();
    let cleanedCount = 0;
    let cleanedSize = 0;
    
    for (const file of files) {
      const filePath = join(directory, file);
      try {
        const stats = await fs.stat(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          cleanedSize += stats.size;
          await fs.unlink(filePath);
          cleanedCount++;
          logger.info(`清理过期文件: ${file} (${(stats.size / 1024 / 1024).toFixed(2)}MB)`);
        }
      } catch (error) {
        logger.warn(`处理文件 ${file} 时出错:`, error);
      }
    }
    
    if (cleanedCount > 0) {
      logger.info(`清理完成: 删除 ${cleanedCount} 个文件，释放 ${(cleanedSize / 1024 / 1024).toFixed(2)}MB 空间`);
    }
    
    return { cleanedCount, cleanedSize };
  } catch (error) {
    logger.error('清理过期文件失败:', error);
    return { cleanedCount: 0, cleanedSize: 0 };
  }
}

// 定期清理过期文件（每30分钟执行一次）
setInterval(async () => {
  const uploadsDir = join(__dirname, '../../uploads');
  const compressedDir = join(__dirname, '../../compressed');
  
  logger.info('开始定期清理过期文件...');
  
  const uploadResult = await cleanupOldFiles(uploadsDir, 2 * 60 * 60 * 1000); // 2小时
  const compressedResult = await cleanupOldFiles(compressedDir, 24 * 60 * 60 * 1000); // 24小时
  
  const totalCleaned = uploadResult.cleanedCount + compressedResult.cleanedCount;
  const totalSize = (uploadResult.cleanedSize + compressedResult.cleanedSize) / 1024 / 1024;
  
  if (totalCleaned > 0) {
    logger.info(`定期清理完成: 总共删除 ${totalCleaned} 个文件，释放 ${totalSize.toFixed(2)}MB 空间`);
  }
}, 30 * 60 * 1000); // 30分钟

// 启动时执行一次清理
setTimeout(async () => {
  const uploadsDir = join(__dirname, '../../uploads');
  const compressedDir = join(__dirname, '../../compressed');
  
  logger.info('启动时清理过期文件...');
  await cleanupOldFiles(uploadsDir, 2 * 60 * 60 * 1000);
  await cleanupOldFiles(compressedDir, 24 * 60 * 60 * 1000);
}, 5000); // 启动5秒后执行

// 定期监控内存使用（每5分钟）
setInterval(() => {
  const memoryInfo = checkMemoryUsage();
  
  if (memoryInfo.systemUsagePercent > 85) {
    logger.warn('系统内存使用率过高:', memoryInfo);
    
    // 触发垃圾回收
    if (global.gc) {
      global.gc();
      logger.info('触发垃圾回收以释放内存');
    }
  }
  
  if (memoryInfo.heapUsed > 500) { // 500MB
    logger.warn('Node.js堆内存使用过高:', {
      heapUsed: `${memoryInfo.heapUsed}MB`,
      heapTotal: `${memoryInfo.heapTotal}MB`
    });
  }
}, 5 * 60 * 1000); // 5分钟