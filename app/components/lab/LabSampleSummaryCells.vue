<script setup lang="ts">
import LabSummarySubGroup from './LabSummarySubGroup.vue'

interface SubAnalysis {
    param: string
    result: string
    price: number
}

interface AnalysisSection {
    chemical: SubAnalysis[]
    micro: SubAnalysis[]
}

interface Parameter {
    id: string
    label: string
    recommend: AnalysisSection
    current: AnalysisSection
    suggestion: AnalysisSection
}

interface Sample {
    sample_id: string
    sample_number: string
    sample_name: string
    total_price: number
    parameters: Parameter[]
}

defineProps<{
    sample: Sample
    columnVisibility: {
        recommend: boolean
        recommend_chemical: boolean
        recommend_micro: boolean
        current: boolean
        current_chemical: boolean
        current_micro: boolean
        suggestion: boolean
        suggestion_chemical: boolean
        suggestion_micro: boolean
    }
    collapsedColumns: Set<string>
}>()

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price)
}

// Internal helper to calculate sub-total
const getSampleSubTotal = (sample: Sample, section: 'recommend' | 'current' | 'suggestion', sub: 'chemical' | 'micro') => {
    let total = 0
    sample.parameters.forEach(p => {
        const s = p[section] as AnalysisSection | undefined
        if (s && s[sub]) {
            s[sub]?.forEach(item => total += item.price || 0)
        }
    })
    return total
}
</script>

<template>
    <!-- Recommend -->
    <template v-if="columnVisibility.recommend">
        <td v-if="collapsedColumns.has('recommend')" class="p-2 border-r border-b text-center h-full font-bold text-xs">
            Total: {{ formatPrice(getSampleSubTotal(sample, 'recommend', 'chemical') +
                getSampleSubTotal(sample, 'recommend', 'micro')) }}
        </td>
        <template v-else>
            <LabSummarySubGroup :visible="columnVisibility.recommend_chemical"
                :collapsed="collapsedColumns.has('recommend_chemical')"
                :price="getSampleSubTotal(sample, 'recommend', 'chemical')" />
            <LabSummarySubGroup :visible="columnVisibility.recommend_micro"
                :collapsed="collapsedColumns.has('recommend_micro')"
                :price="getSampleSubTotal(sample, 'recommend', 'micro')" />
        </template>
    </template>

    <!-- Current -->
    <template v-if="columnVisibility.current">
        <td v-if="collapsedColumns.has('current')" class="p-2 border-r border-b text-center h-full font-bold text-xs">
            Total: {{ formatPrice(getSampleSubTotal(sample, 'current', 'chemical') +
                getSampleSubTotal(sample, 'current', 'micro')) }}
        </td>
        <template v-else>
            <LabSummarySubGroup :visible="columnVisibility.current_chemical"
                :collapsed="collapsedColumns.has('current_chemical')"
                :price="getSampleSubTotal(sample, 'current', 'chemical')" />
            <LabSummarySubGroup :visible="columnVisibility.current_micro"
                :collapsed="collapsedColumns.has('current_micro')"
                :price="getSampleSubTotal(sample, 'current', 'micro')" />
        </template>
    </template>

    <!-- Suggestion -->
    <template v-if="columnVisibility.suggestion">
        <td v-if="collapsedColumns.has('suggestion')"
            class="p-2 border-r border-b text-center h-full font-bold text-xs">
            Total: {{ formatPrice(getSampleSubTotal(sample, 'suggestion', 'chemical') +
                getSampleSubTotal(sample, 'suggestion', 'micro')) }}
        </td>
        <template v-else>
            <LabSummarySubGroup :visible="columnVisibility.suggestion_chemical"
                :collapsed="collapsedColumns.has('suggestion_chemical')"
                :price="getSampleSubTotal(sample, 'suggestion', 'chemical')" />
            <LabSummarySubGroup :visible="columnVisibility.suggestion_micro"
                :collapsed="collapsedColumns.has('suggestion_micro')"
                :price="getSampleSubTotal(sample, 'suggestion', 'micro')" />
        </template>
    </template>
</template>
