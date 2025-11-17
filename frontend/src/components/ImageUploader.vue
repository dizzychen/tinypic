<template>
  <div class="uploader-container">
    <!-- 上传区域 -->
    <div 
      class="upload-area"
      :class="{ 
        'drag-over': isDragOver,
        'has-files': fileItems.length > 0 
      }"
      @drop="handleDrop"
      @dragover.prevent="handleDragOver"
      @dragenter.prevent="handleDragEnter"
      @dragleave="handleDragLeave"
      @click="triggerFileInput"
    >
      <input
        ref="fileInput"
        type="file"
        multiple
        accept="image/jpeg,image/jpg,image/png,image/webp"
        @change="handleFileSelect"
        style="display: none;"
      >
      
      <div class="upload-content">
        <div class="upload-icon">
          <t-icon name="cloud-upload" size="48px" />
        </div>
        <h3>拖拽图片到此处，或点击选择文件</h3>
        <p class="upload-tips">
          支持 JPEG、PNG、WebP 格式，单个文件最大 50MB，最多 10 个文件
        </p>
        <t-button theme="primary" size="large" :loading="isProcessing">
          选择图片
        </t-button>
      </div>
    </div>

    <!-- 压缩设置 -->
    <div class="compression-settings" v-if="fileItems.length > 0">
      <div class="settings-row">
        <div class="setting-item">
          <label>压缩质量</label>
          <t-slider
            v-model="compressionOptions.quality"
            :min="1"
            :max="100"
            :step="1"
            :marks="{ 20: '高压缩', 50: '平衡', 80: '高质量', 100: '最高' }"
            style="width: 200px;"
          />
          <span class="quality-value">{{ compressionOptions.quality }}%</span>
        </div>
        
        <div class="setting-item">
          <label>输出格式</label>
          <t-select 
            v-model="compressionOptions.format" 
            placeholder="与原格式相同"
            clearable
            style="width: 120px;"
          >
            <t-option value="jpeg" label="JPEG" />
            <t-option value="png" label="PNG" />
            <t-option value="webp" label="WebP" />
          </t-select>
        </div>
        
        <div class="setting-item">
          <t-button 
            theme="primary" 
            @click="startCompression"
            :loading="isProcessing"
            :disabled="fileItems.length === 0"
          >
            开始压缩
          </t-button>
        </div>
      </div>
    </div>

    <!-- 文件列表 -->
    <div class="file-list" v-if="fileItems.length > 0">
      <div class="file-list-header">
        <h4>文件列表 ({{ fileItems.length }})</h4>
        <t-button 
          theme="default" 
          variant="text" 
          @click="clearAllFiles"
          :disabled="isProcessing"
        >
          清空全部
        </t-button>
      </div>
      
      <div class="file-items">
        <div 
          v-for="item in fileItems" 
          :key="item.id"
          class="file-item"
          :class="{ 
            'processing': item.status === FileStatus.UPLOADING || item.status === FileStatus.COMPRESSING,
            'completed': item.status === FileStatus.COMPLETED,
            'error': item.status === FileStatus.ERROR
          }"
        >
          <div class="file-info">
            <div class="file-preview">
              <img 
                v-if="item.preview" 
                :src="item.preview" 
                :alt="item.file.name"
                class="preview-image"
              >
              <div v-else class="preview-placeholder">
                <t-icon name="image" size="24px" />
              </div>
            </div>
            
            <div class="file-details">
              <div class="file-name">{{ item.file.name }}</div>
              <div class="file-meta">
                {{ formatFileSize(item.file.size) }} • {{ item.file.type.split('/')[1].toUpperCase() }}
              </div>
              <div class="file-status">
                <span v-if="item.status === FileStatus.PENDING" class="status-pending">
                  等待处理
                </span>
                <span v-else-if="item.status === FileStatus.UPLOADING" class="status-uploading">
                  上传中...
                </span>
                <span v-else-if="item.status === FileStatus.COMPRESSING" class="status-compressing">
                  压缩中...
                </span>
                <span v-else-if="item.status === FileStatus.COMPLETED" class="status-completed">
                  ✅ 压缩完成
                </span>
                <span v-else-if="item.status === FileStatus.ERROR" class="status-error">
                  ❌ {{ item.error || '处理失败' }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- 进度条 -->
          <div 
            v-if="item.status === FileStatus.UPLOADING || item.status === FileStatus.COMPRESSING" 
            class="progress-container"
          >
            <t-progress 
              :percentage="item.progress" 
              :show-info="false"
              size="small"
            />
          </div>
          
          <!-- 压缩结果和操作按钮 -->
          <div class="result-actions-container">
            <!-- 压缩结果 -->
            <div v-if="item.result && item.result.success" class="compression-result">
              <div class="result-stats">
                <span class="original-size">原始: {{ formatFileSize(item.result.original.size) }}</span>
                <span class="arrow">→</span>
                <span class="compressed-size">压缩后: {{ formatFileSize(item.result.compressed!.size) }}</span>
                <span class="compression-ratio">
                  {{ item.result.compressionRatio && item.result.compressionRatio > 0 
                     ? `节省 ${item.result.compressionRatio}%` 
                     : '已优化' }}
                </span>
              </div>
              <div class="action-buttons">
                <t-button 
                  theme="primary" 
                  size="small" 
                  @click="downloadFile(item.result!)"
                >
                  下载
                </t-button>
                <t-button 
                  theme="default" 
                  variant="text" 
                  size="small"
                  @click="removeFile(item.id)"
                  :disabled="isProcessing"
                >
                  移除
                </t-button>
              </div>
            </div>
            
            <!-- 仅移除按钮（当没有压缩结果时） -->
            <div v-else class="file-actions">
              <t-button 
                theme="default" 
                variant="text" 
                size="small"
                @click="removeFile(item.id)"
                :disabled="isProcessing"
              >
                移除
              </t-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { compressImages } from '../services/api'
import { formatFileSize, validateFileType, validateFileSize } from '../services/api'
import type { 
  FileItem, 
  CompressionOptions, 
  CompressionResult
} from '../types'
import { FileStatus } from '../types'

// Props
interface Props {
  isProcessing?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isProcessing: false
})

// Emits
const emit = defineEmits<{
  'files-selected': [files: File[]]
  'upload-progress': [progress: { filename: string; progress: number }]
  'compression-complete': [results: CompressionResult[]]
}>()

// 响应式数据
const fileInput = ref<HTMLInputElement>()
const isDragOver = ref(false)
const fileItems = ref<FileItem[]>([])

// 压缩选项
const compressionOptions = reactive<CompressionOptions>({
  quality: 80,
  format: undefined
})

// 生成唯一ID
const generateId = () => Math.random().toString(36).substr(2, 9)

// 创建文件预览
const createFilePreview = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.readAsDataURL(file)
  })
}

// 拖拽事件处理
const handleDragEnter = () => {
  isDragOver.value = true
}

const handleDragOver = () => {
  isDragOver.value = true
}

const handleDragLeave = (e: DragEvent) => {
  if (!e.relatedTarget || !(e.currentTarget as Element).contains(e.relatedTarget as Node)) {
    isDragOver.value = false
  }
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
  
  const files = Array.from(e.dataTransfer?.files || [])
  handleFiles(files)
}

// 文件选择处理
const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = Array.from(target.files || [])
  handleFiles(files)
  
  // 清空input值，允许重复选择同一文件
  target.value = ''
}

// 处理文件
const handleFiles = async (files: File[]) => {
  if (files.length === 0) return
  
  // 验证文件
  const validFiles: File[] = []
  
  for (const file of files) {
    // 检查文件类型
    if (!validateFileType(file)) {
      MessagePlugin.error(`文件 ${file.name} 格式不支持`)
      continue
    }
    
    // 检查文件大小
    if (!validateFileSize(file)) {
      MessagePlugin.error(`文件 ${file.name} 大小超过 50MB`)
      continue
    }
    
    // 检查是否已存在
    const exists = fileItems.value.some(item => 
      item.file.name === file.name && item.file.size === file.size
    )
    
    if (exists) {
      MessagePlugin.warning(`文件 ${file.name} 已存在`)
      continue
    }
    
    validFiles.push(file)
  }
  
  if (validFiles.length === 0) return
  
  // 检查总文件数量
  if (fileItems.value.length + validFiles.length > 10) {
    MessagePlugin.error('最多只能同时处理 10 个文件')
    return
  }
  
  // 创建文件项
  for (const file of validFiles) {
    const fileItem: FileItem = {
      id: generateId(),
      file,
      status: FileStatus.PENDING,
      progress: 0
    }
    
    // 创建预览
    try {
      fileItem.preview = await createFilePreview(file)
    } catch (error) {
      // 预览创建失败，使用默认图标
    }
    
    fileItems.value.push(fileItem)
  }
  
  emit('files-selected', validFiles)
  
  MessagePlugin.success(`成功添加 ${validFiles.length} 个文件`)
}

// 移除文件
const removeFile = (id: string) => {
  const index = fileItems.value.findIndex(item => item.id === id)
  if (index > -1) {
    fileItems.value.splice(index, 1)
  }
}

// 清空所有文件
const clearAllFiles = () => {
  fileItems.value = []
}

// 开始压缩
const startCompression = async () => {
  const pendingItems = fileItems.value.filter(item => item.status === FileStatus.PENDING)
  
  if (pendingItems.length === 0) {
    MessagePlugin.warning('没有待处理的文件')
    return
  }
  
  // 验证压缩选项
  if (!compressionOptions.quality || compressionOptions.quality < 1 || compressionOptions.quality > 100) {
    MessagePlugin.error('压缩质量必须在1-100之间')
    return
  }
  
  try {
    // 更新状态为上传中，添加防护检查
    pendingItems.forEach(item => {
      if (item && typeof item === 'object') {
        item.status = FileStatus.UPLOADING
        item.progress = 0
      }
    })
    
    const files = pendingItems.map(item => item.file).filter(file => file instanceof File)
    
    if (files.length === 0) {
      MessagePlugin.error('没有有效的文件可以处理')
      return
    }
    
    // 调用压缩API
    const result = await compressImages(
      files,
      compressionOptions,
      (progress) => {
        // 更新上传进度，添加类型检查
        if (typeof progress === 'number' && progress >= 0 && progress <= 100) {
          pendingItems.forEach(item => {
            if (item && item.status === FileStatus.UPLOADING) {
              item.progress = Math.min(progress, 50) // 上传占50%
            }
          })
        }
      }
    )
    
    // 更新状态为压缩中，添加防护检查
    pendingItems.forEach(item => {
      if (item && typeof item === 'object') {
        item.status = FileStatus.COMPRESSING
        item.progress = 75
      }
    })
    
    // 等待一下让用户看到压缩状态
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 验证结果数据
    if (!result || !Array.isArray(result.results)) {
      throw new Error('服务器返回的数据格式不正确')
    }
    
    // 更新结果，添加边界检查
    result.results.forEach((compressionResult, index) => {
      const item = pendingItems[index]
      if (item && compressionResult && typeof compressionResult === 'object') {
        item.result = compressionResult
        item.status = compressionResult.success ? FileStatus.COMPLETED : FileStatus.ERROR
        item.progress = 100
        
        if (!compressionResult.success && compressionResult.error) {
          item.error = typeof compressionResult.error === 'string' ? compressionResult.error : '处理失败'
        }
      }
    })
    
    // 发送完成事件
    emit('compression-complete', result.results)
    
    // 安全地计算成功和失败数量
    const validResults = result.results.filter(r => r && typeof r === 'object')
    const successCount = result.summary?.successCount || validResults.filter(r => r.success === true).length
    const failureCount = result.summary?.failureCount || validResults.filter(r => r.success === false).length
    
    if (successCount > 0 && failureCount === 0) {
      MessagePlugin.success(`成功压缩 ${successCount} 个文件`)
    } else if (successCount > 0 && failureCount > 0) {
      MessagePlugin.warning(`成功压缩 ${successCount} 个文件，${failureCount} 个失败`)
    } else {
      MessagePlugin.error(`压缩失败，请检查文件格式`)
    }
    
  } catch (error) {
    // 压缩失败处理
    
    // 更新失败状态
    pendingItems.forEach(item => {
      item.status = FileStatus.ERROR
      item.error = error instanceof Error ? error.message : '压缩失败'
    })
    
    MessagePlugin.error(error instanceof Error ? error.message : '压缩失败')
  }
}

// 下载文件
const downloadFile = (result: CompressionResult) => {
  if (result.compressed?.downloadUrl) {
    const link = document.createElement('a')
    link.href = result.compressed.downloadUrl
    link.download = result.compressed.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}
</script>

<style scoped>
/* 修复按钮中图标和文字对齐问题 */
.t-button .t-icon {
  vertical-align: middle;
  margin-right: 4px;
}

.uploader-container {
  max-width: 800px;
  margin: 0 auto;
}

.upload-area {
  border: 2px dashed #d0d7de;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.upload-area:hover,
.upload-area.drag-over {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.upload-area.has-files {
  padding: 20px;
  margin-bottom: 20px;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  color: #667eea;
}

.upload-content h3 {
  font-size: 18px;
  color: #333;
  margin: 0;
}

.upload-tips {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.compression-settings {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.settings-row {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.setting-item label {
  font-weight: 500;
  color: #333;
  white-space: nowrap;
}

.quality-value {
  font-weight: 500;
  color: #667eea;
  min-width: 40px;
}

.file-list {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 20px;
}

.file-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.file-list-header h4 {
  margin: 0;
  color: #333;
}

.file-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-item {
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.file-item.processing {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.02);
}

.file-item.completed {
  border-color: #52c41a;
  background: rgba(82, 196, 26, 0.02);
}

.file-item.error {
  border-color: #ff4d4f;
  background: rgba(255, 77, 79, 0.02);
}

.file-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.file-preview {
  flex-shrink: 0;
}

.preview-image {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
}

.preview-placeholder {
  width: 48px;
  height: 48px;
  background: #f5f5f5;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.file-details {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  word-break: break-all;
}

.file-meta {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.file-status {
  font-size: 12px;
}

.status-pending { color: #666; }
.status-uploading { color: #1890ff; }
.status-compressing { color: #667eea; }
.status-completed { color: #52c41a; }
.status-error { color: #ff4d4f; }

.progress-container {
  margin-bottom: 12px;
}

.result-actions-container {
  margin-bottom: 8px;
}

.compression-result {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(82, 196, 26, 0.05);
  border-radius: 6px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.result-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.original-size { color: #666; }
.arrow { color: #999; }
.compressed-size { color: #52c41a; font-weight: 500; }
.compression-ratio { 
  color: #667eea; 
  font-weight: 500;
  background: rgba(102, 126, 234, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.file-actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .settings-row {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .setting-item {
    justify-content: space-between;
  }
  
  .compression-result {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .action-buttons {
    justify-content: flex-end;
  }
  
  .file-info {
    flex-direction: column;
    gap: 8px;
  }
  
  .compression-result {
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }
}
</style>