/**
 * Base API Response Structure
 * All API responses follow this format:
 * - errorCode: Error code string (empty on success)
 * - message: Response message
 * - data: Response payload
 */
export interface ApiResponse<T = unknown> {
    errorCode: string
    message: string
    data: T
}

/**
 * Paginated Response
 */
export interface PaginatedData<T = unknown> {
    items: T[]
    total: number
    page: number
    pageSize: number
    totalPages: number
}

export interface PaginatedResponse<T = unknown> {
    errorCode: string
    message: string
    data: PaginatedData<T>
}

/**
 * API Error Type
 */
export interface ApiError {
    errorCode: string
    message: string
    statusCode: number
    data?: any
}

/**
 * Common Entity Status
 */
export type EntityStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED'

/**
 * Sequence Group
 */
export interface SequenceGroup {
    id: string
    name: string
    description: string
}

/**
 * Sequence Number Entity
 */
export interface SequenceNumber {
    id: string
    sequenceGroupId: string
    billerId: string
    entity: string
    name: string
    description: string
    prefix: string
    dateFormat: string
    start: number
    currentValue: number
    padding: number
    status: EntityStatus
    isDefault: boolean
    sequenceGroup?: SequenceGroup
}

/**
 * Exchange Rate Entity (Backend Schema)
 */
export interface ExchangeRate {
    id: string
    source: string
    baseCcy: string
    quoteCcy: string
    rate: number
    effectiveDate: string
    createdAt: string
    updatedAt: string
}

/**
 * Exchange Rate List Response
 */
export interface ListExchangeRateResponse {
    errorCode: string
    message: string
    data: {
        records: ExchangeRate[]
        metadata: {
            limit: number
            offset: number
            total: number
        }
    }
}

/**
 * Create Exchange Rate Input
 */
export interface CreateExchangeRateInput {
    baseCcy: string
    quoteCcy: string
    rate: number
    effectiveDate: string
}

/**
 * Payment Term Entity
 */
export interface PaymentTerm {
    id: string
    name: string
    value: number
    term: string
    description?: string
    status: EntityStatus
}

/**
 * Sale Person Entity
 */
export interface SalePerson {
    id: string
    displayName: string
    displayNameKhmer?: string
    phone?: string
    email?: string
    description?: string
    note?: string
    avatar?: string
    status: EntityStatus
}
