// 文件信息接口
export interface FileInfo {
  filename: string
  size: number
  path?: string
  downloadUrl?: string
  previewUrl?: string
}

// 压缩结果接口
export interface CompressionResult {
  success: boolean
  original: FileInfo
  compressed?: FileInfo
  compressionRatio?: number
  savedBytes?: number
  error?: string
}

// 上传进度接口
export interface UploadProgress {
  filename: string
  progress: number
  status: 'uploading' | 'compressing' | 'completed' | 'error'
}

// 压缩选项接口
export interface CompressionOptions {
  quality: number
  format?: 'jpeg' | 'png' | 'webp'
}

// API 响应接口
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}

// 批量压缩结果接口
export interface BatchCompressionResult {
  results: CompressionResult[]
  summary: {
    totalFiles: number
    successCount: number
    failureCount: number
    totalOriginalSize: number
    totalCompressedSize: number
    overallCompressionRatio: number
    totalSavedBytes: number
  }
}

// 支持的格式接口
export interface SupportedFormats {
  supported: string[]
  maxSize: string
  maxFiles: number
}

// 文件状态枚举
export enum FileStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  COMPRESSING = 'compressing',
  COMPLETED = 'completed',
  ERROR = 'error'
}

// 文件项接口
export interface FileItem {
  id: string
  file: File
  status: FileStatus
  progress: number
  result?: CompressionResult
  error?: string
  preview?: string
}