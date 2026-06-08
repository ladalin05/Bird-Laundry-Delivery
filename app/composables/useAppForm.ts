import { ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'

export interface UseAppFormOptions<T> {
    initialValues: T
    onSubmit: (values: T) => Promise<void>
    onSuccess?: () => void
    validate?: (values: T) => Record<string, string>
}

export function useAppForm<T extends Record<string, any>>(options: UseAppFormOptions<T>) {
    const { t } = useI18n()
    const form = ref({ ...options.initialValues }) as Ref<T>
    const errors = ref<Record<string, string>>({})
    const isSubmitted = ref(false)
    const saving = ref(false)
    const apiError = ref('')

    const resetForm = (newValues?: T) => {
        form.value = { ...(newValues || options.initialValues) }
        errors.value = {}
        isSubmitted.value = false
        apiError.value = ''
    }

    const validateForm = () => {
        if (options.validate) {
            errors.value = options.validate(form.value)
            return Object.keys(errors.value).length === 0
        }
        return true
    }

    const handleSubmit = async () => {
        isSubmitted.value = true
        if (!validateForm()) return

        saving.value = true
        apiError.value = ''
        // Clear previous field errors before submission
        errors.value = {}

        try {
            await options.onSubmit(form.value)
            if (options.onSuccess) {
                options.onSuccess()
            }
        } catch (error: any) {
            if (error.data && typeof error.data === 'object') {
                let hasMappedError = false
                Object.entries(error.data).forEach(([key, messageCode]) => {
                    if (key in form.value) {
                        errors.value[key] = t(messageCode as string)
                        hasMappedError = true
                    }
                })
                if (!hasMappedError) {
                    apiError.value = error.message || t('common.error_occurred')
                }
            } else {
                apiError.value = error.message || t('common.error_occurred')
            }
        } finally {
            saving.value = false
        }
    }

    return {
        form,
        errors,
        isSubmitted,
        saving,
        apiError,
        handleSubmit,
        resetForm,
        validateForm
    }
}
