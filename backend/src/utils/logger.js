import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 增强的日志工具
 */
class Logger {
  constructor() {
    this.colors = {
      reset: '\x1b[0m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      magenta: '\x1b[35m',
      cyan: '\x1b[36m',
      white: '\x1b[37m'
    };
    
    this.logDir = join(__dirname, '../../logs');
    this.initLogDir();
    
    // 日志级别
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
    
    this.currentLevel = process.env.LOG_LEVEL || 'info';
  }

  async initLogDir() {
    try {
      await fs.mkdir(this.logDir, { recursive: true });
    } catch (error) {
      console.error('创建日志目录失败:', error);
    }
  }

  formatMessage(level, message, data = null, context = {}) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    
    // 添加上下文信息
    let contextStr = '';
    if (context.requestId) {
      contextStr += ` [${context.requestId}]`;
    }
    if (context.userId) {
      contextStr += ` [User:${context.userId}]`;
    }
    if (context.ip) {
      contextStr += ` [IP:${context.ip}]`;
    }
    
    let logMessage = `${prefix}${contextStr} ${message}`;
    
    if (data) {
      if (typeof data === 'object') {
        try {
          logMessage += `\n${JSON.stringify(data, null, 2)}`;
        } catch (e) {
          logMessage += `\n[Object: ${data.toString()}]`;
        }
      } else {
        logMessage += ` ${data}`;
      }
    }
    
    return logMessage;
  }

  shouldLog(level) {
    return this.levels[level] <= this.levels[this.currentLevel];
  }

  async writeToFile(level, message) {
    try {
      const date = new Date().toISOString().split('T')[0];
      const logFile = join(this.logDir, `${date}.log`);
      const errorLogFile = join(this.logDir, `${date}-error.log`);
      
      // 写入通用日志
      await fs.appendFile(logFile, message + '\n');
      
      // 错误日志单独记录
      if (level === 'error') {
        await fs.appendFile(errorLogFile, message + '\n');
      }
    } catch (error) {
      console.error('写入日志文件失败:', error);
    }
  }

  info(message, data = null, context = {}) {
    if (!this.shouldLog('info')) return;
    
    const logMessage = this.formatMessage('info', message, data, context);
    console.log(`${this.colors.blue}${logMessage}${this.colors.reset}`);
    this.writeToFile('info', logMessage);
  }

  warn(message, data = null, context = {}) {
    if (!this.shouldLog('warn')) return;
    
    const logMessage = this.formatMessage('warn', message, data, context);
    console.warn(`${this.colors.yellow}${logMessage}${this.colors.reset}`);
    this.writeToFile('warn', logMessage);
  }

  error(message, data = null, context = {}) {
    if (!this.shouldLog('error')) return;
    
    const logMessage = this.formatMessage('error', message, data, context);
    console.error(`${this.colors.red}${logMessage}${this.colors.reset}`);
    this.writeToFile('error', logMessage);
  }

  success(message, data = null, context = {}) {
    const logMessage = this.formatMessage('success', message, data, context);
    console.log(`${this.colors.green}${logMessage}${this.colors.reset}`);
    this.writeToFile('info', logMessage);
  }

  debug(message, data = null, context = {}) {
    if (!this.shouldLog('debug')) return;
    
    const logMessage = this.formatMessage('debug', message, data, context);
    console.log(`${this.colors.magenta}${logMessage}${this.colors.reset}`);
    
    if (process.env.NODE_ENV === 'development') {
      this.writeToFile('debug', logMessage);
    }
  }

  // 性能日志
  performance(operation, duration, data = null, context = {}) {
    const message = `Performance: ${operation} completed in ${duration}ms`;
    this.info(message, data, context);
  }

  // 用户操作日志
  userAction(action, userId, data = null, context = {}) {
    const message = `User Action: ${action}`;
    this.info(message, data, { ...context, userId });
  }

  // API请求日志
  apiRequest(method, path, statusCode, duration, context = {}) {
    const message = `API: ${method} ${path} - ${statusCode} (${duration}ms)`;
    const level = statusCode >= 400 ? 'warn' : 'info';
    this[level](message, null, context);
  }

  // 安全相关日志
  security(event, data = null, context = {}) {
    const message = `Security: ${event}`;
    this.warn(message, data, context);
  }
}

export const logger = new Logger();