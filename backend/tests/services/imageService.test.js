import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { promises as fs } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import { 
  compressImage, 
  getImageInfo, 
  validateImage, 
  checkMemoryUsage,
  checkDiskSpace 
} from '../../src/services/imageService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('ImageService', () => {
  const testImagePath = join(__dirname, '../fixtures/test-image.jpg');
  const testOutputDir = join(__dirname, '../temp');

  beforeEach(async () => {
    // 创建测试输出目录
    await fs.mkdir(testOutputDir, { recursive: true });
  });

  afterEach(async () => {
    // 清理测试文件
    try {
      await fs.rmdir(testOutputDir, { recursive: true });
    } catch (error) {
      // 忽略清理错误
    }
  });

  describe('checkMemoryUsage', () => {
    it('should return memory usage information', () => {
      const memoryInfo = checkMemoryUsage();
      
      expect(memoryInfo).toHaveProperty('heapUsed');
      expect(memoryInfo).toHaveProperty('heapTotal');
      expect(memoryInfo).toHaveProperty('systemTotal');
      expect(memoryInfo).toHaveProperty('systemFree');
      expect(memoryInfo).toHaveProperty('systemUsagePercent');
      
      expect(typeof memoryInfo.heapUsed).toBe('number');
      expect(typeof memoryInfo.systemUsagePercent).toBe('number');
      expect(memoryInfo.systemUsagePercent).toBeGreaterThanOrEqual(0);
      expect(memoryInfo.systemUsagePercent).toBeLessThanOrEqual(100);
    });
  });

  describe('checkDiskSpace', () => {
    it('should return disk space information', async () => {
      const diskInfo = await checkDiskSpace('/tmp');
      
      if (diskInfo) {
        expect(diskInfo).toHaveProperty('total');
        expect(diskInfo).toHaveProperty('used');
        expect(diskInfo).toHaveProperty('available');
        expect(diskInfo).toHaveProperty('usePercentage');
        
        expect(typeof diskInfo.usePercentage).toBe('number');
        expect(diskInfo.usePercentage).toBeGreaterThanOrEqual(0);
        expect(diskInfo.usePercentage).toBeLessThanOrEqual(100);
      }
    });
  });

  describe('validateImage', () => {
    it('should return false for non-existent file', async () => {
      const result = await validateImage('/non/existent/file.jpg');
      expect(result).toBe(false);
    });

    it('should return false for invalid file', async () => {
      // 创建一个无效的图片文件
      const invalidImagePath = join(testOutputDir, 'invalid.jpg');
      await fs.writeFile(invalidImagePath, 'not an image');
      
      const result = await validateImage(invalidImagePath);
      expect(result).toBe(false);
    });
  });

  describe('getImageInfo', () => {
    it('should throw error for non-existent file', async () => {
      await expect(getImageInfo('/non/existent/file.jpg'))
        .rejects
        .toThrow('获取图片信息失败');
    });

    it('should throw error for invalid image file', async () => {
      const invalidImagePath = join(testOutputDir, 'invalid.jpg');
      await fs.writeFile(invalidImagePath, 'not an image');
      
      await expect(getImageInfo(invalidImagePath))
        .rejects
        .toThrow('获取图片信息失败');
    });
  });

  describe('compressImage', () => {
    it('should throw error for invalid file object', async () => {
      await expect(compressImage(null))
        .rejects
        .toThrow();
    });

    it('should throw error for file without path', async () => {
      const invalidFile = {
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1000
      };
      
      await expect(compressImage(invalidFile))
        .rejects
        .toThrow();
    });

    it('should validate compression options', async () => {
      const file = {
        path: '/non/existent/file.jpg',
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1000
      };
      
      // 测试无效的质量参数
      await expect(compressImage(file, { quality: 0 }))
        .rejects
        .toThrow();
        
      await expect(compressImage(file, { quality: 101 }))
        .rejects
        .toThrow();
    });

    it('should validate format parameter', async () => {
      const file = {
        path: '/non/existent/file.jpg',
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1000
      };
      
      await expect(compressImage(file, { format: 'invalid' }))
        .rejects
        .toThrow('不支持的输出格式');
    });
  });
});