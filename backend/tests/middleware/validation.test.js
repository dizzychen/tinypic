import { describe, it, expect, jest } from '@jest/globals';
import { validateImageFile, validateCompressionParams } from '../../src/middleware/validation.js';

describe('Validation Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      file: null,
      files: null,
      body: {}
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    
    next = jest.fn();
  });

  describe('validateImageFile', () => {
    it('should return error when no file is uploaded', () => {
      validateImageFile(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '请选择要上传的图片文件'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should validate single file successfully', () => {
      req.file = {
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1024 * 1024, // 1MB
        path: '/tmp/test.jpg'
      };
      
      validateImageFile(req, res, next);
      
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject invalid file type', () => {
      req.file = {
        originalname: 'test.txt',
        mimetype: 'text/plain',
        size: 1024,
        path: '/tmp/test.txt'
      };
      
      validateImageFile(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '不支持的文件类型。仅支持 JPEG、PNG、WebP 格式'
      });
    });

    it('should reject oversized file', () => {
      req.file = {
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 11 * 1024 * 1024, // 11MB
        path: '/tmp/test.jpg'
      };
      
      validateImageFile(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '文件大小超过限制。最大支持 10MB'
      });
    });

    it('should reject invalid file extension', () => {
      req.file = {
        originalname: 'test.exe',
        mimetype: 'image/jpeg', // 虽然mimetype正确，但扩展名不对
        size: 1024,
        path: '/tmp/test.exe'
      };
      
      validateImageFile(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '文件扩展名无效'
      });
    });

    it('should validate multiple files', () => {
      req.files = [
        {
          originalname: 'test1.jpg',
          mimetype: 'image/jpeg',
          size: 1024 * 1024,
          path: '/tmp/test1.jpg'
        },
        {
          originalname: 'test2.png',
          mimetype: 'image/png',
          size: 2 * 1024 * 1024,
          path: '/tmp/test2.png'
        }
      ];
      
      validateImageFile(req, res, next);
      
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject if any file in batch is invalid', () => {
      req.files = [
        {
          originalname: 'test1.jpg',
          mimetype: 'image/jpeg',
          size: 1024 * 1024,
          path: '/tmp/test1.jpg'
        },
        {
          originalname: 'test2.txt',
          mimetype: 'text/plain',
          size: 1024,
          path: '/tmp/test2.txt'
        }
      ];
      
      validateImageFile(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '文件 test2.txt: 不支持的文件类型。仅支持 JPEG、PNG、WebP 格式'
      });
    });
  });

  describe('validateCompressionParams', () => {
    it('should set default quality when not provided', () => {
      validateCompressionParams(req, res, next);
      
      expect(req.body.quality).toBe(80);
      expect(next).toHaveBeenCalled();
    });

    it('should validate quality parameter', () => {
      req.body.quality = '50';
      
      validateCompressionParams(req, res, next);
      
      expect(req.body.quality).toBe(50);
      expect(next).toHaveBeenCalled();
    });

    it('should reject invalid quality parameter', () => {
      req.body.quality = '150';
      
      validateCompressionParams(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '压缩质量必须在 1-100 之间'
      });
    });

    it('should validate format parameter', () => {
      req.body.format = 'webp';
      
      validateCompressionParams(req, res, next);
      
      expect(req.body.format).toBe('webp');
      expect(next).toHaveBeenCalled();
    });

    it('should reject invalid format parameter', () => {
      req.body.format = 'gif';
      
      validateCompressionParams(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '不支持的输出格式。支持的格式: jpeg, png, webp'
      });
    });

    it('should handle non-string quality parameter', () => {
      req.body.quality = 75; // number instead of string
      
      validateCompressionParams(req, res, next);
      
      expect(req.body.quality).toBe(75);
      expect(next).toHaveBeenCalled();
    });

    it('should reject invalid quality type', () => {
      req.body.quality = {}; // object instead of string/number
      
      validateCompressionParams(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: '压缩质量参数类型无效'
      });
    });
  });
});