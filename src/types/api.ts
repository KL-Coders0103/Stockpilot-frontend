export interface ApiEnvelope<T> {
  success: true
  message: string
  data: T
  meta?: PageMetadata
}

export interface PageMetadata {
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface ApiProblem {
  code: string
  message: string
}
