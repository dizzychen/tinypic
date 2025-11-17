import { describe, it, expect, beforeEach, vi } from 'vitest'
import { 
  formatFileSize, 
  validateFileType, 
  validateFileSize,
  compressImage,
  compressImages
} from '../../src/services/api'

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      post: vi.fn(),
      get: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() }
      }
    }))
  }
}))

describe('API Service', () => {
  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 B')
      expect(formatFileSize(1024)).toBe('1 KB')
      expect(formatFileSize(1024 * 1024)).toBe('1 MB')
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
      expect(formatFileSize(1536)).toBe('1.5 KB')
      expect(formatFileSize(1572864)).toBe('1.5 MB')
    })

    it('should handle edge cases', () => {
      expect(formatFileSize(1)).toBe('1 B')
      expect(formatFileSize(1023)).toBe('1023 B')
      expect(formatFileSize(1025)).toBe('1 KB')
    })
  })

  describe('validateFileType', () => {
    it('should accept valid image types', () => {
      const jpegFile = new File([''], 'test.jpg', { type: 'image/jpeg' })
      const pngFile = new File([''], 'test.png', { type: 'image/png' })
      const webpFile = new File([''], 'test.webp', { type: 'image/webp' })
      
      expect(validateFileType(jpegFile)).toBe(true)
      expect(validateFileType(pngFile)).toBe(true)
      expect(validateFileType(webpFile)).toBe(true)
    })

    it('should reject invalid file types', () => {
      const textFile = new File([''], 'test.txt', { type: 'text/plain' })
      const pdfFile = new File([''], 'test.pdf', { type: 'application/pdf' })
      const gifFile = new File([''], 'test.gif', { type: 'image/gif' })
      
      expect(validateFileType(textFile)).toBe(false)
      expect(validateFileType(pdfFile)).toBe(false)
      expect(validateFileType(gifFile)).toBe(false)
    })
  })

  describe('validateFileSize', () => {
    it('should accept files within size limit', () => {
      const smallFile = new File(['x'.repeat(1024)], 'small.jpg', { type: 'image/jpeg' })
      const mediumFile = new File(['x'.repeat(5 * 1024 * 1024)], 'medium.jpg', { type: 'image/jpeg' })
      
      expect(validateFileSize(smallFile)).toBe(true)
      expect(validateFileSize(mediumFile)).toBe(true)
    })

    it('should reject files exceeding size limit', () => {
      // Create a file larger than 10MB
      const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' })
      
      expect(validateFileSize(largeFile)).toBe(false)
    })

    it('should accept custom size limit', () => {
      const file = new File(['x'.repeat(2 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' })
      
      expect(validateFileSize(file, 1024 * 1024)).toBe(false) // 1MB limit
      expect(validateFileSize(file, 3 * 1024 * 1024)).toBe(true) // 3MB limit
    })

    it('should handle zero-size files', () => {
      const emptyFile = new File([''], 'empty.jpg', { type: 'image/jpeg' })
      
      expect(validateFileSize(emptyFile)).toBe(true)
    })
  })

  describe('compressImage', () => {
    it('should throw error for invalid file', async () => {
      await expect(compressImage(null as any)).rejects.toThrow('无效的文件对象')
    })

    it('should throw error for zero-size file', async () => {
      const emptyFile = new File([''], 'empty.jpg', { type: 'image/jpeg' })
      
      await expect(compressImage(emptyFile)).rejects.toThrow('文件大小为0')
    })

    it('should throw error for invalid quality', async () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      
      await expect(compressImage(file, { quality: 0 })).rejects.toThrow('压缩质量必须在1-100之间')
      await expect(compressImage(file, { quality: 101 })).rejects.toThrow('压缩质量必须在1-100之间')
    })
  })

  describe('compressImages', () => {
    it('should throw error for empty array', async () => {
      await expect(compressImages([])).rejects.toThrow('请选择要压缩的图片文件')
    })

    it('should throw error for non-array input', async () => {
      await expect(compressImages(null as any)).rejects.toThrow('请选择要压缩的图片文件')
    })

    it('should throw error for too many files', async () => {
      const files = Array(11).fill(null).map((_, i) => 
        new File(['test'], `test${i}.jpg`, { type: 'image/jpeg' })
      )
      
      await expect(compressImages(files)).rejects.toThrow('最多只能同时处理10个文件')
    })

    it('should throw error for invalid files in array', async () => {
      const files = [
        new File(['test'], 'test1.jpg', { type: 'image/jpeg' }),
        null as any,
        new File(['test'], 'test3.jpg', { type: 'image/jpeg' })
      ]
      
      await expect(compressImages(files)).rejects.toThrow('第2个文件无效')
    })

    it('should throw error for zero-size files', async () => {
      const files = [
        new File(['test'], 'test1.jpg', { type: 'image/jpeg' }),
        new File([''], 'empty.jpg', { type: 'image/jpeg' })
      ]
      
      await expect(compressImages(files)).rejects.toThrow('文件"empty.jpg"大小为0')
    })

    it('should throw error for invalid quality', async () => {
      const files = [new File(['test'], 'test.jpg', { type: 'image/jpeg' })]
      
      await expect(compressImages(files, { quality: 0 })).rejects.toThrow('压缩质量必须在1-100之间')
    })
  })
})