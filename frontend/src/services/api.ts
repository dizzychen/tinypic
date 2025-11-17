import axios from 'axios'
import type { 
  ApiResponse, 
  CompressionResult, 
  BatchCompressionResult, 
  SupportedFormats,
  CompressionOptions 
} from '../types'

// 创建 axios 实例
const api = axios.create({
  baseURL: '/api',
  timeout: 30000, // 30秒超时
  headers: {
    'Content-Type': 'multipart/form-data',
    'Accept': 'application/json; charset=utf-8'
  },
  responseType: 'json',
  responseEncoding: 'utf8'
})

// 请求拦截器
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    // 确保响应数据的字符编码正确
    if (typeof response.data === 'string') {
      try {
        response.data = JSON.parse(response.data)
      } catch (e) {
        // 如果不是JSON字符串，保持原样
      }
    }
    // 返回完整的 AxiosResponse，让使用者通过 .data 访问响应体
    return response as any
  },
  (error) => {
    // 处理网络错误
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('请求超时，请检查网络连接或稍后重试')
      }
      if (error.code === 'ERR_NETWORK') {
        throw new Error('网络连接失败，请检查网络设置')
      }
      throw new Error('网络错误，请检查网络连接')
    }
    
    // 处理服务器错误
    const { status, data } = error.response
    const errorMessage = data?.error || data?.message
    
    switch (status) {
      case 400:
        throw new Error(errorMessage || '请求参数错误')
      case 401:
        throw new Error('未授权访问，请重新登录')
      case 403:
        throw new Error('访问被拒绝，权限不足')
      case 404:
        throw new Error('请求的资源不存在')
      case 413:
        throw new Error('文件过大，请选择小于 50MB 的文件')
      case 415:
        throw new Error('不支持的文件格式，请选择 JPEG、PNG 或 WebP 格式')
      case 422:
        throw new Error(errorMessage || '请求数据格式错误')
      case 429:
        throw new Error('请求过于频繁，请稍后再试')
      case 500:
        throw new Error('服务器内部错误，请稍后再试')
      case 502:
        throw new Error('网关错误，服务暂时不可用')
      case 503:
        throw new Error('服务暂时不可用，请稍后再试')
      case 504:
        throw new Error('服务器响应超时，请稍后再试')
      default:
        throw new Error(errorMessage || `服务器错误 (${status})`)
    }
  }
)

/**
 * 重试机制
 */
async function retryRequest<T>(
  requestFn: () => Promise<T>,
  maxRetries: number = 2,
  delay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await requestFn()
    } catch (error) {
      lastError = error as Error
      
      // 不重试的错误类型
      if (error instanceof Error) {
        const noRetryMessages = [
          '文件过大',
          '不支持的文件格式',
          '请求参数错误',
          '未授权访问',
          '访问被拒绝'
        ]
        
        if (noRetryMessages.some(msg => error.message.includes(msg))) {
          throw error
        }
      }
      
      // 最后一次重试失败
      if (i === maxRetries) {
        throw lastError
      }
      
      // 等待后重试
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
    }
  }
  
  throw lastError!
}

/**
 * 压缩单个图片
 */
export async function compressImage(
  file: File, 
  options: CompressionOptions = { quality: 80 },
  onProgress?: (progress: number) => void
): Promise<CompressionResult> {
  // 输入验证
  if (!file || !(file instanceof File)) {
    throw new Error('无效的文件对象')
  }
  
  if (file.size === 0) {
    throw new Error('文件大小为0，请选择有效的图片文件')
  }
  
  if (options.quality && (options.quality < 1 || options.quality > 100)) {
    throw new Error('压缩质量必须在1-100之间')
  }

  const formData = new FormData()
  formData.append('image', file)
  formData.append('quality', (options.quality || 80).toString())
  
  if (options.format) {
    formData.append('format', options.format)
  }

  return retryRequest(async () => {
    const axiosResponse = await api.post<ApiResponse<CompressionResult>>(
      '/images/compress',
      formData,
      {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onProgress) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            onProgress(Math.min(Math.max(progress, 0), 100)) // 确保进度在0-100之间
          }
        }
      }
    )

    // axios 响应拦截器返回 response，获取其 data 属性（ApiResponse）
    const apiResponse = axiosResponse.data as ApiResponse<CompressionResult>

    if (!apiResponse || typeof apiResponse !== 'object') {
      throw new Error('服务器返回数据格式错误')
    }

    if (!apiResponse.success) {
      throw new Error(apiResponse.error || '压缩失败')
    }

    if (!apiResponse.data) {
      throw new Error('服务器未返回压缩结果')
    }

    return apiResponse.data
  })
}

/**
 * 批量压缩图片
 */
export async function compressImages(
  files: File[],
  options: CompressionOptions = { quality: 80 },
  onProgress?: (progress: number) => void
): Promise<BatchCompressionResult> {
  // 输入验证
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('请选择要压缩的图片文件')
  }
  
  if (files.length > 10) {
    throw new Error('最多只能同时处理10个文件')
  }
  
  // 验证每个文件
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    if (!file || !(file instanceof File)) {
      throw new Error(`第${i + 1}个文件无效`)
    }
    if (file.size === 0) {
      throw new Error(`文件"${file.name}"大小为0`)
    }
  }
  
  if (options.quality && (options.quality < 1 || options.quality > 100)) {
    throw new Error('压缩质量必须在1-100之间')
  }

  const formData = new FormData()
  
  files.forEach(file => {
    formData.append('images', file)
  })
  
  formData.append('quality', (options.quality || 80).toString())
  
  if (options.format) {
    formData.append('format', options.format)
  }

  return retryRequest(async () => {
    const axiosResponse = await api.post<ApiResponse<BatchCompressionResult>>(
      '/images/compress-batch',
      formData,
      {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onProgress) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            onProgress(Math.min(Math.max(progress, 0), 100)) // 确保进度在0-100之间
          }
        }
      }
    )

    // axios 响应拦截器返回 response，获取其 data 属性（ApiResponse）
    const apiResponse = axiosResponse.data as ApiResponse<BatchCompressionResult>

    if (!apiResponse || typeof apiResponse !== 'object') {
      throw new Error('服务器返回数据格式错误')
    }

    if (!apiResponse.success) {
      throw new Error(apiResponse.error || '批量压缩失败')
    }

    if (!apiResponse.data) {
      throw new Error('服务器未返回压缩结果')
    }

    return apiResponse.data
  })
}

/**
 * 获取支持的格式信息
 */
export async function getSupportedFormats(): Promise<SupportedFormats> {
  try {
    const axiosResponse = await api.get<ApiResponse<SupportedFormats>>('/images/formats')
    
    // 获取 axios 响应中的 data 属性（ApiResponse）
    const apiResponse = axiosResponse.data as ApiResponse<SupportedFormats>
    
    if (!apiResponse.success) {
      throw new Error(apiResponse.error || '获取格式信息失败')
    }
    
    return apiResponse.data!
  } catch (error) {
    throw error
  }
}

/**
 * 健康检查
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await axios.get('/health', { timeout: 5000 })
    return response.status === 200
  } catch (error) {
    console.error('健康检查失败:', error)
    return false
  }
}

/**
 * 下载文件
 */
export function downloadFile(url: string, filename: string): void {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.target = '_blank'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

/**
 * 验证文件类型
 */
export function validateFileType(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  return allowedTypes.includes(file.type)
}

/**
 * 验证文件大小
 */
export function validateFileSize(file: File, maxSize: number = 50 * 1024 * 1024): boolean {
  return file.size <= maxSize
}

export default api