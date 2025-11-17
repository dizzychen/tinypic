// Vitest setup file
import { vi } from 'vitest'

// Mock File API for testing
global.File = class MockFile {
  name: string
  size: number
  type: string
  lastModified: number
  
  constructor(bits: BlobPart[], name: string, options?: FilePropertyBag) {
    this.name = name
    this.size = bits.reduce((size, bit) => {
      if (typeof bit === 'string') {
        return size + bit.length
      }
      return size + bit.byteLength
    }, 0)
    this.type = options?.type || ''
    this.lastModified = options?.lastModified || Date.now()
  }
} as any

// Mock FormData
global.FormData = class MockFormData {
  private data = new Map<string, any>()
  
  append(key: string, value: any) {
    this.data.set(key, value)
  }
  
  get(key: string) {
    return this.data.get(key)
  }
} as any

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn()
}