/// <reference types="vite/client" />

interface ElectronAPI {
  getWidgetMode: () => Promise<boolean>
  getLocked: () => Promise<boolean>
  setWidgetMode: (enabled: boolean) => Promise<boolean>
  setLocked: (locked: boolean) => Promise<boolean>
  setIgnoreMouse: (ignore: boolean) => Promise<void>
  moveWindow: (dx: number, dy: number) => Promise<void>
  getAutoLaunch: () => Promise<boolean>
  setAutoLaunch: (enabled: boolean) => Promise<boolean>
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
