<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useTestParameterStore } from '@/stores/test-parameter'
import { useTestTypeStore } from '@/stores/test-type'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

interface ParameterConfig {
    recommended: {
        chemical: number[]
        microbiology: number[]
    }
    current: {
        chemical: number[]
        microbiology: number[]
    }
    suggestion: {
        chemical: number[]
        microbiology: number[]
    }
}

interface Props {
    modelValue?: ParameterConfig
    label?: string
    disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    modelValue: () => ({
        recommended: { chemical: [], microbiology: [] },
        current: { chemical: [], microbiology: [] },
        suggestion: { chemical: [], microbiology: [] }
    }),
    disabled: false
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: ParameterConfig): void
}>()

const testParameterStore = useTestParameterStore()
const testTypeStore = useTestTypeStore()

// Active tab: 'recommended' | 'current' | 'suggestion'
const activeTab = ref<'recommended' | 'current' | 'suggestion'>('recommended')

// Local state
const config = ref<ParameterConfig>(JSON.parse(JSON.stringify(props.modelValue)))

// Get test type name to determine if it's chemical or microbiology
const getTestTypeCategory = (typeId: number): 'chemical' | 'microbiology' | null => {
    const type = testTypeStore.allTestTypes.find(t => t.id === typeId)
    if (!type) return null

    // Determine category based on test type name
    const name = type.name.toLowerCase()
    if (name.includes('គីមី') || name.includes('chemical')) return 'chemical'
    if (name.includes('មីក្រូ') || name.includes('micro') || name.includes('bio')) return 'microbiology'

    return 'chemical' // default to chemical
}

// Group parameters by category (chemical/microbiology)
const groupedParameters = computed(() => {
    const groups: { chemical: any[], microbiology: any[] } = {
        chemical: [],
        microbiology: []
    }

    testParameterStore.allTestParameters.forEach(param => {
        const category = getTestTypeCategory(param.type_id)
        if (category === 'chemical') {
            groups.chemical.push(param)
        } else if (category === 'microbiology') {
            groups.microbiology.push(param)
        }
    })

    return groups
})

// Check if parameter is selected in current tab
const isSelected = (parameterId: number, category: 'chemical' | 'microbiology') => {
    return config.value[activeTab.value][category].includes(parameterId)
}

// Toggle parameter selection
const toggleParameter = (parameterId: number, category: 'chemical' | 'microbiology') => {
    if (props.disabled) return

    const currentList = config.value[activeTab.value][category]
    const index = currentList.indexOf(parameterId)

    if (index > -1) {
        currentList.splice(index, 1)
    } else {
        currentList.push(parameterId)
    }

    emit('update:modelValue', JSON.parse(JSON.stringify(config.value)))
}

// Calculate total selected parameters across all tabs
const totalSelected = computed(() => {
    let total = 0
    Object.values(config.value).forEach(tabConfig => {
        total += tabConfig.chemical.length + tabConfig.microbiology.length
    })
    return total
})

// Calculate selected count for current tab
const currentTabSelected = computed(() => {
    const tabConfig = config.value[activeTab.value]
    return tabConfig.chemical.length + tabConfig.microbiology.length
})

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
    config.value = JSON.parse(JSON.stringify(newVal))
}, { deep: true })

onMounted(() => {
    testTypeStore.fetchTestTypes()
    testParameterStore.fetchTestParameters()
})
</script>

<template>
    <div class="space-y-4">
        <!-- Header with label and total count -->
        <div v-if="label" class="flex items-center justify-between">
            <Label class="text-sm font-medium">{{ label }}</Label>
            <Badge variant="secondary">{{ totalSelected }} total selected</Badge>
        </div>

        <!-- Tabs -->
        <div class="flex gap-2 border-b border-slate-200">
            <button @click="activeTab = 'recommended'" :class="[
                'px-4 py-2 text-sm font-medium transition-colors relative',
                activeTab === 'recommended'
                    ? 'text-primary border-b-2 border-primary -mb-px'
                    : 'text-muted-foreground hover:text-foreground'
            ]">
                {{ t('stinlProduct.recommended') }}
                <Badge v-if="config.recommended.chemical.length + config.recommended.microbiology.length > 0"
                    variant="secondary" class="ml-2 text-xs">
                    {{ config.recommended.chemical.length + config.recommended.microbiology.length }}
                </Badge>
            </button>
            <button @click="activeTab = 'current'" :class="[
                'px-4 py-2 text-sm font-medium transition-colors relative',
                activeTab === 'current'
                    ? 'text-primary border-b-2 border-primary -mb-px'
                    : 'text-muted-foreground hover:text-foreground'
            ]">
                {{ t('stinlProduct.current') }}
                <Badge v-if="config.current.chemical.length + config.current.microbiology.length > 0"
                    variant="secondary" class="ml-2 text-xs">
                    {{ config.current.chemical.length + config.current.microbiology.length }}
                </Badge>
            </button>
            <button @click="activeTab = 'suggestion'" :class="[
                'px-4 py-2 text-sm font-medium transition-colors relative',
                activeTab === 'suggestion'
                    ? 'text-primary border-b-2 border-primary -mb-px'
                    : 'text-muted-foreground hover:text-foreground'
            ]">
                {{ t('stinlProduct.suggestion') }}
                <Badge v-if="config.suggestion.chemical.length + config.suggestion.microbiology.length > 0"
                    variant="secondary" class="ml-2 text-xs">
                    {{ config.suggestion.chemical.length + config.suggestion.microbiology.length }}
                </Badge>
            </button>
        </div>

        <!-- Tab Content -->
        <div class="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
            <!-- Chemical Parameters -->
            <Card v-if="groupedParameters.chemical.length > 0" class="border-slate-200">
                <CardHeader class="pb-3">
                    <CardTitle class="text-base">{{ t('stinlProduct.chemical') }}</CardTitle>
                    <CardDescription>{{ groupedParameters.chemical.length }} parameters available</CardDescription>
                </CardHeader>
                <CardContent class="space-y-3">
                    <div v-for="param in groupedParameters.chemical" :key="param.id"
                        class="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                        :class="{ 'bg-misti-cyan/10': isSelected(param.id, 'chemical') }">
                        <Checkbox :id="`${activeTab}-chemical-${param.id}`" :checked="isSelected(param.id, 'chemical')"
                            :disabled="disabled" @update:checked="() => toggleParameter(param.id, 'chemical')"
                            class="mt-1" />
                        <div class="flex-1 space-y-1">
                            <Label :for="`${activeTab}-chemical-${param.id}`"
                                class="text-sm font-medium cursor-pointer leading-none">
                                {{ param.name_en }}
                            </Label>
                            <p class="text-xs text-muted-foreground">{{ param.name }}</p>
                            <div class="flex gap-3 text-xs text-muted-foreground mt-1">
                                <span>💰 {{ param.price?.toLocaleString() || 0 }} ៛</span>
                                <span>⏱️ {{ param.process_time }} days</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <!-- Microbiology Parameters -->
            <Card v-if="groupedParameters.microbiology.length > 0" class="border-slate-200">
                <CardHeader class="pb-3">
                    <CardTitle class="text-base">{{ t('stinlProduct.microbiology') }}</CardTitle>
                    <CardDescription>{{ groupedParameters.microbiology.length }} parameters available</CardDescription>
                </CardHeader>
                <CardContent class="space-y-3">
                    <div v-for="param in groupedParameters.microbiology" :key="param.id"
                        class="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                        :class="{ 'bg-misti-cyan/10': isSelected(param.id, 'microbiology') }">
                        <Checkbox :id="`${activeTab}-micro-${param.id}`" :checked="isSelected(param.id, 'microbiology')"
                            :disabled="disabled" @update:checked="() => toggleParameter(param.id, 'microbiology')"
                            class="mt-1" />
                        <div class="flex-1 space-y-1">
                            <Label :for="`${activeTab}-micro-${param.id}`"
                                class="text-sm font-medium cursor-pointer leading-none">
                                {{ param.name_en }}
                            </Label>
                            <p class="text-xs text-muted-foreground">{{ param.name }}</p>
                            <div class="flex gap-3 text-xs text-muted-foreground mt-1">
                                <span>💰 {{ param.price?.toLocaleString() || 0 }} ៛</span>
                                <span>⏱️ {{ param.process_time }} days</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <!-- Empty state -->
            <div v-if="groupedParameters.chemical.length === 0 && groupedParameters.microbiology.length === 0"
                class="col-span-2 text-center py-8 text-muted-foreground">
                {{ t('stinlProduct.no_parameters_available') }}
            </div>
        </div>

        <!-- Summary -->
        <div v-if="currentTabSelected > 0" class="text-sm pt-2 text-muted-foreground">
            {{ t('stinlProduct.selected_parameters') }} ({{ activeTab }}):
            <span class="font-medium text-foreground">{{ currentTabSelected }}</span>
        </div>
    </div>
</template>
