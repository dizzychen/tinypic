<template>
  <div class="result-display">
    <div class="result-header">
      <h3>压缩结果</h3>
      <div class="result-actions">
        <t-button 
          theme="primary" 
          @click="$emit('download-all')"
          :disabled="successResults.length === 0"
        >
          下载全部 ({{ successResults.length }})
        </t-button>
        <t-button 
          theme="default" 
          variant="outline"
          @click="$emit('clear-results')"
        >
          清空结果
        </t-button>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="result-summary">
      <div class="summary-cards">
        <div class="summary-card">
          <div class="card-icon success">
            <t-icon name="check-circle" />
          </div>
          <div class="card-content">
            <div class="card-number">{{ successResults.length }}</div>
            <div class="card-label">成功压缩</div>
          </div>
        </div>
        
        <div class="summary-card" v-if="failedResults.length > 0">
          <div class="card-icon error">
            <t-icon name="close-circle" />
          </div>
          <div class="card-content">
            <div class="card-number">{{ failedResults.length }}</div>
            <div class="card-label">压缩失败</div>
          </div>
        </div>
        
        <div class="summary-card">
          <div class="card-icon info">
            <t-icon name="file" />
          </div>
          <div class="card-content">
            <div class="card-number">{{ formatBytes(totalOriginalSize) }}</div>
            <div class="card-label">原始大小</div>
          </div>
        </div>
        
        <div class="summary-card">
          <div class="card-icon success">
            <t-icon name="file-copy" />
          </div>
          <div class="card-content">
            <div class="card-number">{{ formatBytes(totalCompressedSize) }}</div>
            <div class="card-label">压缩后大小</div>
          </div>
        </div>
        
        <div class="summary-card highlight">
          <div class="card-icon">
            <t-icon name="discount" />
          </div>
          <div class="card-content">
            <div class="card-number">{{ overallCompressionRatio }}%</div>
            <div class="card-label">总压缩率</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 结果列表 -->
    <div class="result-list">
      <div 
        v-for="(result, index) in results" 
        :key="index"
        class="result-item"
        :class="{ 
          'success': result.success,
          'error': !result.success 
        }"
      >
        <div class="result-content">
          <!-- 文件信息 -->
          <div class="file-info">
            <div class="file-icon">
              <t-icon 
                :name="result.success ? 'check-circle-filled' : 'close-circle-filled'"
                :class="{ 'success-icon': result.success, 'error-icon': !result.success }"
              />
            </div>
            
            <div class="file-details">
              <div class="file-name">{{ result.original.filename }}</div>
              <div class="file-meta">
                {{ formatBytes(result.original.size) }} • 
                {{ getFileExtension(result.original.filename).toUpperCase() }}
              </div>
            </div>
          </div>

          <!-- 成功结果 -->
          <div v-if="result.success && result.compressed" class="compression-info">
            <div class="size-comparison">
              <div class="size-item original">
                <span class="size-label">原始</span>
                <span class="size-value">{{ formatBytes(result.original.size) }}</span>
              </div>
              
              <div class="arrow-container">
                <t-icon name="arrow-right" />
              </div>
              
              <div class="size-item compressed">
                <span class="size-label">压缩后</span>
                <span class="size-value">{{ formatBytes(result.compressed.size) }}</span>
              </div>
            </div>
            
            <div class="compression-stats">
              <div class="stat-badge ratio">
                {{ result.compressionRatio && result.compressionRatio > 0 
                   ? `压缩率 ${result.compressionRatio}%` 
                   : '已优化' }}
              </div>
              <div class="stat-badge saved">
                节省 {{ formatBytes(result.savedBytes || 0) }}
              </div>
            </div>
          </div>

          <!-- 失败信息 -->
          <div v-else class="error-info">
            <div class="error-message">
              {{ result.error || '压缩失败' }}
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="result-actions">
          <t-button 
            v-if="result.success && result.compressed"
            theme="primary"
            size="small"
            @click="downloadSingle(result)"
          >
            <t-icon name="download" />
            下载
          </t-button>
          
          <t-button 
            v-if="result.success && result.compressed"
            theme="default"
            variant="text"
            size="small"
            @click="previewImage(result)"
          >
            <t-icon name="view-module" />
            预览
          </t-button>
        </div>
      </div>
    </div>

    <!-- 图片预览模态框 -->
    <teleport to="body">
      <div v-if="showPreview" class="preview-modal" @click="closePreview">
        <div class="preview-modal-content" @click.stop>
          <div class="preview-modal-header">
            <h3>图片预览</h3>
            <t-button 
              theme="default" 
              variant="text" 
              @click="closePreview"
              class="close-btn"
            >
              <t-icon name="close" />
            </t-button>
          </div>
          
          <div v-if="previewResult" class="preview-container">
            <div class="preview-comparison">
              <div class="preview-item">
                <h4>原始图片</h4>
                <div class="preview-info">
                  {{ previewResult?.original ? formatBytes(previewResult.original.size) : '0 B' }} • 
                  {{ previewResult?.original?.filename ? getFileExtension(previewResult.original.filename).toUpperCase() : 'UNKNOWN' }}
                </div>
                <img 
                  v-if="getOriginalImageUrl(previewResult)"
                  :src="getOriginalImageUrl(previewResult)"
                  :alt="previewResult?.original?.filename || 'Original image'"
                  class="preview-image"
                  @error="handleOriginalImageError"
                  @load="handleImageLoad"
                />
                <div v-else class="preview-placeholder">
                  <t-icon name="image" size="48px" />
                  <p>原始图片预览不可用</p>
                </div>
              </div>
              
              <div class="preview-divider">
                <t-icon name="arrow-right" size="24px" />
              </div>
              
              <div class="preview-item">
                <h4>压缩后图片</h4>
                <div class="preview-info">
                  {{ previewResult?.compressed ? formatBytes(previewResult.compressed.size) : '0 B' }} • 
                  {{ previewResult?.compressionRatio && previewResult.compressionRatio > 0 
                     ? `压缩率 ${previewResult.compressionRatio}%` 
                     : '已优化' }}
                </div>
                <img 
                  v-if="getCompressedImageUrl(previewResult)"
                  :src="getCompressedImageUrl(previewResult)"
                  :alt="previewResult?.compressed?.filename || 'Compressed image'"
                  class="preview-image"
                  @error="handleCompressedImageError"
                  @load="handleImageLoad"
                />
                <div v-else class="preview-placeholder">
                  <t-icon name="image" size="48px" />
                  <p>压缩图片预览不可用</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="preview-footer">
            <t-button 
              v-if="previewResult?.compressed"
              theme="primary"
              @click="downloadSingle(previewResult)"
            >
              下载图片
            </t-button>
            <t-button @click="closePreview">关闭</t-button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import type { CompressionResult } from '../types'

// Props
interface Props {
  results: CompressionResult[]
}

const props = defineProps<Props>()

// Emits
defineEmits<{
  'download-all': []
  'clear-results': []
}>()

// 响应式数据
const showPreview = ref(false)
const previewResult = ref<CompressionResult | null>(null)

// 计算属性
const successResults = computed(() => 
  props.results.filter(result => result.success)
)

const failedResults = computed(() => 
  props.results.filter(result => !result.success)
)

const totalOriginalSize = computed(() => 
  props.results.reduce((sum, result) => sum + result.original.size, 0)
)

const totalCompressedSize = computed(() => 
  successResults.value.reduce((sum, result) => 
    sum + (result.compressed?.size || 0), 0
  )
)

const overallCompressionRatio = computed(() => {
  if (totalOriginalSize.value === 0) return 0
  return Math.round(
    ((totalOriginalSize.value - totalCompressedSize.value) / totalOriginalSize.value) * 100
  )
})

// 方法
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const getFileExtension = (filename: string): string => {
  return filename.split('.').pop() || ''
}

const downloadSingle = (result: CompressionResult) => {
  if (result.compressed?.downloadUrl) {
    const link = document.createElement('a')
    link.href = result.compressed.downloadUrl
    link.download = result.compressed.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    MessagePlugin.success(`开始下载 ${result.compressed.filename}`)
  }
}

const previewImage = (result: CompressionResult) => {
  if (!result) return
  previewResult.value = result
  showPreview.value = true
}

const closePreview = () => {
  showPreview.value = false
  previewResult.value = null
}

const getOriginalImageUrl = (result: CompressionResult): string | null => {
  if (!result || !result.original) return null
  // 开发环境优先使用相对路径，生产环境使用完整URL
  return result.original.path || result.original.previewUrl || null
}

const getCompressedImageUrl = (result: CompressionResult): string | null => {
  if (!result || !result.compressed) return null
  // 开发环境优先使用相对路径，生产环境使用完整URL
  return result.compressed.path || result.compressed.downloadUrl || null
}

const handleOriginalImageError = () => {
  MessagePlugin.warning('原始图片预览失败')
}

const handleCompressedImageError = () => {
  MessagePlugin.error('压缩图片预览失败')
}

const handleImageLoad = () => {
  // 图片加载成功，无需特殊处理
}

const handleImageError = () => {
  MessagePlugin.error('图片加载失败')
}

// 键盘事件处理
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && showPreview.value) {
    closePreview()
  }
}

// 生命周期钩子
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* 修复按钮中图标和文字对齐问题 */
.t-button .t-icon {
  vertical-align: middle;
  margin-right: 4px;
}

.result-display {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 24px;
  margin-top: 24px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.result-header h3 {
  margin: 0;
  color: #333;
  font-size: 20px;
}

.result-actions {
  display: flex;
  gap: 12px;
}

.result-summary {
  margin-bottom: 24px;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.summary-card {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.summary-card.highlight {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.card-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.card-icon.success {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.card-icon.error {
  background: rgba(255, 77, 79, 0.1);
  color: #ff4d4f;
}

.card-icon.info {
  background: rgba(24, 144, 255, 0.1);
  color: #1890ff;
}

.summary-card.highlight .card-icon {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.card-content {
  flex: 1;
}

.card-number {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.card-label {
  font-size: 12px;
  opacity: 0.8;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-item {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.result-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.result-item.success {
  border-left: 4px solid #52c41a;
}

.result-item.error {
  border-left: 4px solid #ff4d4f;
}

.result-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 200px;
}

.file-icon {
  font-size: 20px;
}

.success-icon {
  color: #52c41a;
}

.error-icon {
  color: #ff4d4f;
}

.file-details {
  flex: 1;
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
}

.compression-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.size-comparison {
  display: flex;
  align-items: center;
  gap: 12px;
}

.size-item {
  text-align: center;
}

.size-label {
  display: block;
  font-size: 11px;
  color: #666;
  margin-bottom: 2px;
}

.size-value {
  display: block;
  font-weight: 500;
  font-size: 13px;
}

.size-item.original .size-value {
  color: #666;
}

.size-item.compressed .size-value {
  color: #52c41a;
}

.arrow-container {
  color: #999;
  font-size: 14px;
}

.compression-stats {
  display: flex;
  gap: 8px;
}

.stat-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
}

.stat-badge.ratio {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.stat-badge.saved {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.error-info {
  flex: 1;
}

.error-message {
  color: #ff4d4f;
  font-size: 14px;
}

.result-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.preview-container {
  padding: 24px;
  flex: 1;
  overflow-y: auto;
}

.preview-comparison {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.preview-item {
  flex: 1;
  text-align: center;
}

.preview-item h4 {
  margin: 0 0 8px 0;
  color: #333;
}

.preview-info {
  font-size: 12px;
  color: #666;
  margin-bottom: 16px;
}

.preview-image {
  max-width: 100%;
  max-height: 500px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  object-fit: contain;
  background: #f8f9fa;
  transition: all 0.3s ease;
  cursor: pointer;
}

.preview-image:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.preview-image:loading {
  opacity: 0.7;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.preview-placeholder {
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 8px;
}

.preview-divider {
  display: flex;
  align-items: center;
  color: #999;
  margin-top: 40px;
}

.preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
  padding: 20px;
  box-sizing: border-box;
}

.preview-modal-content {
  background: white;
  border-radius: 12px;
  max-width: calc(100vw - 40px);
  max-height: calc(100vh - 40px);
  width: 1200px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  margin: auto;
  transform: translateZ(0);
}

.preview-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e1e8ed;
  background: #fafafa;
}

.preview-modal-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.close-btn {
  padding: 4px;
  border-radius: 6px;
}

.preview-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 16px 24px;
  border-top: 1px solid #e1e8ed;
  background: #fafafa;
}

@media (max-width: 768px) {
  .result-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .result-actions {
    justify-content: center;
  }
  
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .result-item {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .result-content {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .compression-info {
    flex-direction: column;
    gap: 12px;
  }
  
  .size-comparison {
    justify-content: center;
  }
  
  .result-actions {
    justify-content: center;
  }
  
  .preview-modal {
    padding: 10px;
  }
  
  .preview-modal-content {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }
  
  .preview-comparison {
    flex-direction: column;
    gap: 16px;
  }
  
  .preview-divider {
    transform: rotate(90deg);
    margin: 0;
  }
  
  .preview-image {
    max-height: 350px;
  }
  
  .preview-modal-header {
    padding: 16px 20px;
  }
  
  .preview-container {
    padding: 16px 20px;
  }
  
  .preview-footer {
    padding: 12px 20px;
    flex-direction: column;
    gap: 8px;
  }
}
</style>