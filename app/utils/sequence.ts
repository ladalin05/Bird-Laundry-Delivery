/**
 * Format a date string based on a sequence date format
 * @param format - Format string (YYMMDD, YYMM, MMDD, YYYY, None)
 */
export const getFormattedDate = (format?: string) => {
    if (!format || format === 'None') return ''

    const now = new Date()
    const yy = String(now.getFullYear()).slice(-2)
    const yyyy = String(now.getFullYear())
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')

    const map: Record<string, string> = {
        YYMMDD: `${yy}${mm}${dd}`,
        YYMM: `${yy}${mm}`,
        MMDD: `${mm}${dd}`,
        YYYY: yyyy,
    }

    return map[format] || ''
}

/**
 * Generate a sequence code based on sequence parameters
 * @param params - Sequence parameters
 */
export interface SequenceCodeParams {
    prefix?: string
    dateFormat?: string
    separator?: string
    currentValue: number | string
    numLength: number | string
    suffix?: string
}

export const generateSequenceCode = (params: SequenceCodeParams) => {
    const prefixPart = params.prefix || ''
    const datePart = getFormattedDate(params.dateFormat)
    const combinedPrefix = `${prefixPart}${datePart}`

    const separatorPart = params.separator && params.separator !== 'none' ? params.separator : ''

    const num = Number(params.currentValue) || 0
    const len = Number(params.numLength) || 1
    const numberPart = String(num).padStart(len, '0')

    const joined = combinedPrefix ? `${combinedPrefix}${separatorPart}${numberPart}` : numberPart
    return params.suffix ? `${joined}${params.suffix}` : joined
}
