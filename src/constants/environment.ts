interface EnvironmentConfig {
  apiBaseUrl: string
  appEnvironment: string
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const environment: EnvironmentConfig = {
  apiBaseUrl: apiBaseUrl || 'http://localhost:8080/api/v1',
  appEnvironment: import.meta.env.VITE_APP_ENV?.trim() || 'local',
}
