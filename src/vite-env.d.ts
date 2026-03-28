/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_ENABLE_MOCK_DATA: string
  readonly VITE_DEBUG_MODE: string
  readonly VITE_LOG_LEVEL: string
  readonly VITE_SHOW_ERROR_DETAILS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
