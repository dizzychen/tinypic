<template>
  <div class="app">
    <!-- 头部 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <div class="logo">
            <h1>🖼️ TinyPic</h1>
            <p>智能图片压缩工具</p>
          </div>
          <div class="stats" v-if="stats.totalProcessed > 0">
            <div class="stat-item">
              <span class="stat-number">{{ stats.totalProcessed }}</span>
              <span class="stat-label">已处理</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ formatBytes(stats.totalSaved) }}</span>
              <span class="stat-label">已节省</span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容 -->
    <main class="main">
      <div class="container">
        <!-- 上传区域 -->
        <ImageUploader 
          @files-selected="handleFilesSelected"
          @upload-progress="handleUploadProgress"
          @compression-complete="handleCompressionComplete"
          :is-processing="isProcessing"
        />

        <!-- 结果展示 -->
        <ResultDisplay 
          v-if="results.length > 0"
          :results="results"
          @download-all="handleDownloadAll"
          @clear-results="handleClearResults"
        />
        
        <!-- 空状态提示 -->
        <div v-else-if="!isProcessing" class="empty-state">
          <div class="empty-icon">
            <t-icon name="image" size="64px" />
          </div>
          <h3>还没有压缩任何图片</h3>
          <p>选择图片开始压缩，体验智能图片优化</p>
        </div>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <p>&copy; 2024 TinyPic. 保护您的隐私，所有处理均在本地完成。</p>
          <div class="footer-links">
            <a href="#" @click.prevent="showAbout = true">关于</a>
            <a href="#" @click.prevent="showHelp = true">帮助</a>
            <a href="https://github.com" target="_blank">GitHub</a>
          </div>
        </div>
      </div>
    </footer>

    <!-- 关于对话框 -->
    <t-dialog
      v-model:visible="showAbout"
      header="关于 TinyPic"
      width="500px"
    >
      <div class="about-content">
        <h3>🖼️ TinyPic</h3>
        <p>一个现代化的在线图片压缩工具，灵感来自 TinyPNG。</p>
        <br>
        <h4>✨ 特性</h4>
        <ul>
          <li>支持 JPEG、PNG、WebP 格式</li>
          <li>智能压缩算法，保持高质量</li>
          <li>批量处理，提高效率</li>
          <li>拖拽上传，操作简单</li>
          <li>实时预览，所见即所得</li>
        </ul>
        <br>
        <h4>🔒 隐私保护</h4>
        <p>您的图片仅在服务器临时处理，处理完成后自动删除，确保隐私安全。</p>
      </div>
      <template #footer>
        <t-button @click="showAbout = false">关闭</t-button>
      </template>
    </t-dialog>

    <!-- 帮助对话框 -->
    <t-dialog
      v-model:visible="showHelp"
      header="使用帮助"
      width="600px"
    >
      <div class="help-content">
        <h4>📤 如何上传图片？</h4>
        <p>1. 点击上传区域选择文件，或直接拖拽图片到上传区域</p>
        <p>2. 支持同时选择多个文件进行批量处理</p>
        <p>3. 支持的格式：JPEG、PNG、WebP</p>
        <p>4. 单个文件最大 50MB，最多同时处理 10 个文件</p>
        <br>
        
        <h4>⚙️ 压缩设置</h4>
        <p>• <strong>压缩质量</strong>：1-100，数值越高质量越好，文件越大</p>
        <p>• <strong>输出格式</strong>：可选择与原格式相同或转换为其他格式</p>
        <p>• <strong>智能压缩</strong>：自动优化大尺寸图片</p>
        <br>
        
        <h4>💾 下载结果</h4>
        <p>• 单个下载：点击每个结果项的下载按钮</p>
        <p>• 批量下载：点击"下载全部"按钮</p>
        <p>• 压缩后的文件会自动重命名以避免覆盖原文件</p>
      </div>
      <template #footer>
        <t-button @click="showHelp = false">关闭</t-button>
      </template>
    </t-dialog>

    <!-- 全局加载提示 -->
    <t-loading 
      :loading="isProcessing" 
      text="正在压缩图片..."
      size="large"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import ImageUploader from './components/ImageUploader.vue'
import ResultDisplay from './components/ResultDisplay.vue'
import type { CompressionResult, UploadProgress } from './types'

// 响应式数据
const isProcessing = ref(false)
const results = ref<CompressionResult[]>([])
const showAbout = ref(false)
const showHelp = ref(false)

// 统计数据
const stats = reactive({
  totalProcessed: 0,
  totalSaved: 0
})

// 处理文件选择
const handleFilesSelected = (files: File[]) => {
  // 处理文件选择
}

// 处理上传进度
const handleUploadProgress = (progress: UploadProgress) => {
  // 更新上传进度
}

// 处理压缩完成
const handleCompressionComplete = (newResults: CompressionResult[]) => {
  results.value = [...results.value, ...newResults]
  
  // 更新统计数据
  newResults.forEach(result => {
    if (result.success) {
      stats.totalProcessed++
      stats.totalSaved += Math.max(result.savedBytes || 0, 0) // 确保不是负数
    }
  })
  
  const successCount = newResults.filter(r => r.success).length
  const failureCount = newResults.length - successCount
  
  // 计算总节省空间
  const totalSaved = newResults
    .filter(r => r.success && r.savedBytes && r.savedBytes > 0)
    .reduce((sum, r) => sum + (r.savedBytes || 0), 0)
  
  if (successCount > 0 && failureCount === 0) {
    const message = totalSaved > 0 
      ? `成功压缩 ${successCount} 个文件，节省 ${formatBytes(totalSaved)}`
      : `成功处理 ${successCount} 个文件`
    MessagePlugin.success(message)
  } else if (successCount > 0 && failureCount > 0) {
    MessagePlugin.warning(`成功压缩 ${successCount} 个文件，${failureCount} 个失败`)
  } else {
    MessagePlugin.error('压缩失败，请检查文件格式')
  }
}

// 下载全部
const handleDownloadAll = () => {
  const successResults = results.value.filter(r => r.success)
  
  if (successResults.length === 0) {
    MessagePlugin.warning('没有可下载的文件')
    return
  }
  
  // 创建下载链接并触发下载
  successResults.forEach(result => {
    if (result.compressed?.downloadUrl) {
      const link = document.createElement('a')
      link.href = result.compressed.downloadUrl
      link.download = result.compressed.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  })
  
  MessagePlugin.success(`开始下载 ${successResults.length} 个文件`)
}

// 清空结果
const handleClearResults = () => {
  results.value = []
  MessagePlugin.info('已清空结果')
}

// 格式化字节数
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 20px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.logo p {
  color: #666;
  font-size: 14px;
}

.stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 20px;
  font-weight: 600;
  color: #667eea;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.main {
  flex: 1;
  padding: 40px 0;
}

.footer {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding: 20px 0;
  margin-top: auto;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #666;
}

.footer-links {
  display: flex;
  gap: 16px;
}

.footer-links a {
  color: #667eea;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: #764ba2;
}

.about-content,
.help-content {
  line-height: 1.6;
}

.about-content h3,
.help-content h4 {
  color: #333;
  margin-bottom: 8px;
}

.about-content ul {
  padding-left: 20px;
}

.about-content li,
.help-content p {
  margin-bottom: 4px;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.empty-icon {
  color: #d0d7de;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
  
  .stats {
    justify-content: center;
  }
}
</style>