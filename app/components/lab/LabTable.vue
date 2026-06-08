<script setup lang="ts">
import { computed, reactive } from 'vue'

import LabColumnHeader from './LabColumnHeader.vue'
import LabStickyTh from './LabStickyTh.vue'
import LabResultHeader from './LabResultHeader.vue'
import LabResultGroup from './LabResultGroup.vue'
import LabSampleSummaryCells from './LabSampleSummaryCells.vue'
import LabRowToggle from './LabRowToggle.vue'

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

interface ProductType {
    type_id: string
    type_name: string
    samples: Sample[]
}

interface LabReportData {
    report_title: string
    product_types: ProductType[]
}

const props = defineProps<{
    data: LabReportData
}>()

const columnVisibility = reactive({
    recommend: true,
    recommend_chemical: true,
    recommend_micro: true,

    current: true,
    current_chemical: true,
    current_micro: true,

    suggestion: true,
    suggestion_chemical: true,
    suggestion_micro: true,
})

// Row Collapsing State
const collapsedTypes = reactive(new Set<string>())
const collapsedSamples = reactive(new Set<string>())

const toggleTypeCollapse = (typeId: string) => {
    if (collapsedTypes.has(typeId)) {
        collapsedTypes.delete(typeId)
    } else {
        collapsedTypes.add(typeId)
    }
}

// Use composite key for samples to ensure uniqueness across types
const getSampleKey = (typeId: string, sampleId: string) => `${typeId}_${sampleId}`

const toggleSampleCollapse = (typeId: string, sampleId: string) => {
    const key = getSampleKey(typeId, sampleId)
    if (collapsedSamples.has(key)) {
        collapsedSamples.delete(key)
    } else {
        collapsedSamples.add(key)
    }
}



// Helper to get max rows for a parameter
const getParamMaxRows = (param: Parameter) => {
    return Math.max(
        param.recommend?.chemical?.length || 0,
        param.recommend?.micro?.length || 0,
        param.current?.chemical?.length || 0,
        param.current?.micro?.length || 0,
        param.suggestion?.chemical?.length || 0,
        param.suggestion?.micro?.length || 0,
        1 // Ensure at least 1 row even if empty
    )
}



// Helper to get total rows for a sample
const getSampleTotalRows = (typeId: string, sample: Sample) => {
    if (collapsedSamples.has(getSampleKey(typeId, sample.sample_id))) return 1 // Collapsed summary row
    // Add +1 for the Summary/Total row
    return sample.parameters.reduce((acc, param) => acc + getParamMaxRows(param), 0) + 1
}

// Flat structure generator
const tableRows = computed(() => {
    const rows: any[] = []

    if (!props.data || !props.data.product_types) return rows

    let globalStripeIndex = 0

    props.data.product_types.forEach((type) => {
        const isTypeCollapsed = collapsedTypes.has(type.type_id)

        // Calculate total rows for this type
        const typeTotalRows = isTypeCollapsed
            ? 1
            : type.samples.reduce((acc, sample) => acc + getSampleTotalRows(type.type_id, sample), 0)

        let isFirstTypeRow = true

        if (isTypeCollapsed) {
            rows.push({
                type: type,
                isTypeStart: true,
                typeRowSpan: 1,
                isTypeCollapsed: true,
                stripeIndex: globalStripeIndex++,
            })
            return
        }

        type.samples.forEach((sample) => {
            const currentStripeIndex = globalStripeIndex++
            const isSampleCollapsed = collapsedSamples.has(getSampleKey(type.type_id, sample.sample_id))
            const sampleTotalRows = getSampleTotalRows(type.type_id, sample)
            let isFirstSampleRow = true

            if (isSampleCollapsed) {
                rows.push({
                    type: type,
                    sample: sample,
                    isTypeStart: isFirstTypeRow,
                    typeRowSpan: isFirstTypeRow ? typeTotalRows : 0,
                    isSampleStart: true,
                    sampleRowSpan: 1,
                    isSampleCollapsed: true,
                    stripeIndex: currentStripeIndex,
                })
                isFirstTypeRow = false
                return
            }

            sample.parameters.forEach((param) => {
                const paramMaxRows = getParamMaxRows(param)

                for (let i = 0; i < paramMaxRows; i++) {
                    rows.push({
                        type: type,
                        sample: sample,
                        param: param,
                        rowIndex: i,
                        isTypeStart: isFirstTypeRow,
                        typeRowSpan: isFirstTypeRow ? typeTotalRows : 0,
                        isSampleStart: isFirstSampleRow,
                        isSampleRow: true,
                        sampleRowSpan: isFirstSampleRow ? sampleTotalRows : 0,
                        isParamStart: i === 0,
                        paramRowSpan: i === 0 ? paramMaxRows : 0,
                        stripeIndex: currentStripeIndex,
                    })

                    isFirstTypeRow = false
                    isFirstSampleRow = false
                }
            })

            // Add Summary Row for this sample
            rows.push({
                type: type,
                sample: sample,
                isSampleSummary: true,
                isTypeStart: isFirstTypeRow,
                typeRowSpan: isFirstTypeRow ? typeTotalRows : 0,
                isSampleStart: isFirstSampleRow,
                isSampleRow: true,
                sampleRowSpan: isFirstSampleRow ? sampleTotalRows : 0,
                stripeIndex: currentStripeIndex,
            })
            isFirstTypeRow = false
        })
    })
    return rows
})

// Column Collapsing State
const collapsedColumns = reactive(new Set<string>())
const toggleCol = (key: string) => {
    if (collapsedColumns.has(key)) collapsedColumns.delete(key)
    else collapsedColumns.add(key)
}

// Dynamic Colspan Helpers
const getSubGroupSpan = (groupPrefix: string, sub: 'chemical' | 'micro') => {
    // If global visibility is off, span is 0
    // But we removed UI for that, it defaults to true.
    // Check if sub-group is collapsed
    if (collapsedColumns.has(`${groupPrefix}_${sub}`)) return 1
    return 3
}

const getSubGroupLabel = (subGroupKey: string, fullLabel: string) => {
    if (collapsedColumns.has(subGroupKey)) {
        return subGroupKey.includes('chemical') ? 'Chem' : 'Micro';
    }
    return fullLabel;
}

const recommendColSpan = computed(() => {
    if (!columnVisibility.recommend) return 0
    if (collapsedColumns.has('recommend')) return 1

    let span = 0
    if (columnVisibility.recommend_chemical) span += getSubGroupSpan('recommend', 'chemical')
    if (columnVisibility.recommend_micro) span += getSubGroupSpan('recommend', 'micro')
    return span
})

const currentColSpan = computed(() => {
    if (!columnVisibility.current) return 0
    if (collapsedColumns.has('current')) return 1

    let span = 0
    if (columnVisibility.current_chemical) span += getSubGroupSpan('current', 'chemical')
    if (columnVisibility.current_micro) span += getSubGroupSpan('current', 'micro')
    return span
})

const suggestionColSpan = computed(() => {
    if (!columnVisibility.suggestion) return 0
    if (collapsedColumns.has('suggestion')) return 1

    let span = 0
    if (columnVisibility.suggestion_chemical) span += getSubGroupSpan('suggestion', 'chemical')
    if (columnVisibility.suggestion_micro) span += getSubGroupSpan('suggestion', 'micro')
    return span
})
</script>

<template>
    <div class="flex flex-col gap-4">


        <div class="rounded-md border bg-white grid max-w-full">
            <!-- Added max-h-[75vh] and overflow-auto for bi-directional scrolling -->
            <div class="overflow-auto max-h-[75vh] relative w-full isolate">
                <table class="w-full text-xs text-left border-separate border-spacing-0">
                    <thead class="bg-gray-100">
                        <!-- Level 1 Header (Height 40px) -->
                        <!-- Level 1 Header (Height 40px) -->
                        <tr class="h-10 bg-gray-100">
                            <LabStickyTh :rowspan="3" width="w-[40px]" left="0">
                                No.
                            </LabStickyTh>
                            <LabStickyTh :rowspan="3" min-width="min-w-[150px]" width="w-[150px]" left="38px">
                                Product Type
                            </LabStickyTh>
                            <LabStickyTh :rowspan="3" width="w-[40px]" left="188px">
                                No.
                            </LabStickyTh>
                            <LabStickyTh :rowspan="3" min-width="min-w-[150px]" width="w-[150px]" left="225px">
                                Sample
                            </LabStickyTh>

                            <!-- Main Groups -->
                            <th v-if="columnVisibility.recommend && recommendColSpan > 0" :colspan="recommendColSpan"
                                :rowspan="collapsedColumns.has('recommend') ? 3 : 1"
                                class="px-2 text-center font-bold border-r border-b sticky top-0 bg-gray-100 z-40 align-top">
                                <LabColumnHeader :label="collapsedColumns.has('recommend') ? 'R' : 'Recommend'"
                                    :is-collapsed="collapsedColumns.has('recommend')"
                                    @toggle="toggleCol('recommend')" />
                            </th>
                            <th v-if="columnVisibility.current && currentColSpan > 0" :colspan="currentColSpan"
                                :rowspan="collapsedColumns.has('current') ? 3 : 1"
                                class="px-2 text-center font-bold border-r border-b sticky top-0 bg-gray-100 z-40 align-top">
                                <LabColumnHeader :label="collapsedColumns.has('current') ? 'C' : 'Current'"
                                    :is-collapsed="collapsedColumns.has('current')" @toggle="toggleCol('current')" />
                            </th>
                            <th v-if="columnVisibility.suggestion && suggestionColSpan > 0" :colspan="suggestionColSpan"
                                :rowspan="collapsedColumns.has('suggestion') ? 3 : 1"
                                class="px-2 text-center font-bold border-r border-b sticky top-0 bg-gray-100 z-40 align-top">
                                <LabColumnHeader :label="collapsedColumns.has('suggestion') ? 'S' : 'Suggestion (ISC)'"
                                    :is-collapsed="collapsedColumns.has('suggestion')"
                                    @toggle="toggleCol('suggestion')" />
                            </th>

                            <th rowspan="3"
                                class="px-2 text-center font-bold border-r align-middle w-24 border-b sticky top-0 bg-gray-100 z-40">
                                Comment</th>
                        </tr>

                        <tr class="h-8">
                            <template v-if="!collapsedColumns.has('recommend')">
                                <th v-if="columnVisibility.recommend && columnVisibility.recommend_chemical"
                                    :colspan="getSubGroupSpan('recommend', 'chemical')"
                                    :rowspan="collapsedColumns.has('recommend_chemical') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('recommend_chemical', 'គីមីសាស្ត្រ (Chemical)')"
                                        :is-collapsed="collapsedColumns.has('recommend_chemical')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('recommend_chemical')" />
                                </th>
                                <th v-if="columnVisibility.recommend && columnVisibility.recommend_micro"
                                    :colspan="getSubGroupSpan('recommend', 'micro')"
                                    :rowspan="collapsedColumns.has('recommend_micro') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('recommend_micro', 'មីក្រូជីវសាស្ត្រ (Micro)')"
                                        :is-collapsed="collapsedColumns.has('recommend_micro')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('recommend_micro')" />
                                </th>
                            </template>

                            <template v-if="!collapsedColumns.has('current')">
                                <th v-if="columnVisibility.current && columnVisibility.current_chemical"
                                    :colspan="getSubGroupSpan('current', 'chemical')"
                                    :rowspan="collapsedColumns.has('current_chemical') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('current_chemical', 'គីមីសាស្ត្រ (Chemical)')"
                                        :is-collapsed="collapsedColumns.has('current_chemical')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('current_chemical')" />
                                </th>
                                <th v-if="columnVisibility.current && columnVisibility.current_micro"
                                    :colspan="getSubGroupSpan('current', 'micro')"
                                    :rowspan="collapsedColumns.has('current_micro') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('current_micro', 'មីក្រូជីវសាស្ត្រ (Micro)')"
                                        :is-collapsed="collapsedColumns.has('current_micro')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('current_micro')" />
                                </th>
                            </template>

                            <template v-if="!collapsedColumns.has('suggestion')">
                                <th v-if="columnVisibility.suggestion && columnVisibility.suggestion_chemical"
                                    :colspan="getSubGroupSpan('suggestion', 'chemical')"
                                    :rowspan="collapsedColumns.has('suggestion_chemical') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('suggestion_chemical', 'គីមីសាស្ត្រ (Chemical)')"
                                        :is-collapsed="collapsedColumns.has('suggestion_chemical')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('suggestion_chemical')" />
                                </th>
                                <th v-if="columnVisibility.suggestion && columnVisibility.suggestion_micro"
                                    :colspan="getSubGroupSpan('suggestion', 'micro')"
                                    :rowspan="collapsedColumns.has('suggestion_micro') ? 2 : 1"
                                    class="px-2 py-1 text-center font-medium border-r border-b sticky top-10 bg-gray-100 z-40 align-top">
                                    <LabColumnHeader
                                        :label="getSubGroupLabel('suggestion_micro', 'មីក្រូជីវសាស្ត្រ (Micro)')"
                                        :is-collapsed="collapsedColumns.has('suggestion_micro')" icon-size="w-3 h-3"
                                        @toggle="toggleCol('suggestion_micro')" />
                                </th>
                            </template>
                        </tr>

                        <!-- Level 3 Header (Columns: Param, Result, Price) - Height 32px, Top 40+32=72px -->
                        <tr class="h-8">
                            <!-- Recommend - Chemical -->
                            <template
                                v-if="columnVisibility.recommend && columnVisibility.recommend_chemical && !collapsedColumns.has('recommend') && !collapsedColumns.has('recommend_chemical')">
                                <LabResultHeader />
                            </template>
                            <!-- Recommend - Micro -->
                            <template
                                v-if="columnVisibility.recommend && columnVisibility.recommend_micro && !collapsedColumns.has('recommend') && !collapsedColumns.has('recommend_micro')">
                                <LabResultHeader />
                            </template>

                            <!-- Current - Chemical -->
                            <template
                                v-if="columnVisibility.current && columnVisibility.current_chemical && !collapsedColumns.has('current') && !collapsedColumns.has('current_chemical')">
                                <LabResultHeader />
                            </template>
                            <!-- Current - Micro -->
                            <template
                                v-if="columnVisibility.current && columnVisibility.current_micro && !collapsedColumns.has('current') && !collapsedColumns.has('current_micro')">
                                <LabResultHeader />
                            </template>

                            <!-- Suggestion - Chemical -->
                            <template
                                v-if="columnVisibility.suggestion && columnVisibility.suggestion_chemical && !collapsedColumns.has('suggestion') && !collapsedColumns.has('suggestion_chemical')">
                                <LabResultHeader />
                            </template>
                            <!-- Suggestion - Micro -->
                            <template
                                v-if="columnVisibility.suggestion && columnVisibility.suggestion_micro && !collapsedColumns.has('suggestion') && !collapsedColumns.has('suggestion_micro')">
                                <LabResultHeader />
                            </template>
                        </tr>
                    </thead>
                    <tbody class="">
                        <tr v-for="(row, index) in tableRows"
                            :key="row.param?.id ? row.param.id + '-' + row.rowIndex : (row.sample?.sample_id || row.type.type_id) + '-summary'"
                            class="transition-colors hover:bg-muted/50"
                            :style="{ backgroundColor: row.stripeIndex % 2 !== 0 ? 'color-mix(in srgb, var(--misti-cyan), white 96%)' : 'white' }">

                            <!-- Product Type Cells (Sticky Left) -->
                            <td v-if="row.isTypeStart" :rowspan="row.typeRowSpan"
                                class="p-2 align-top text-center border-r border-b font-medium sticky left-0 z-30 w-[40px] bg-white">
                                {{ index + 1 }}
                            </td>
                            <td v-if="row.isTypeStart" :rowspan="row.typeRowSpan"
                                class="p-2 align-top border-r border-b font-medium whitespace-normal sticky left-[38px] z-30 min-w-[150px] w-[150px] bg-white">
                                <LabRowToggle :label="row.type.type_name"
                                    :is-collapsed="collapsedTypes.has(row.type.type_id)"
                                    @toggle="toggleTypeCollapse(row.type.type_id)" />
                            </td>

                            <!-- Sample Cells (Sticky Left) -->
                            <!-- If Type is collapsed, we render empty or distinct cells? 
                                 Wait, strict cells are needed to maintain table structure if we want columns to align. 
                                 If type collapsed, we just show empty cells for the rest of the row.
                            -->
                            <template v-if="!row.isTypeCollapsed">
                                <td v-if="row.isSampleStart" :rowspan="row.sampleRowSpan"
                                    class="p-2 align-top text-center border-r border-b sticky left-[188px] z-30 w-[40px]"
                                    :style="{ backgroundColor: row.stripeIndex % 2 !== 0 ? 'color-mix(in srgb, var(--misti-cyan), white 96%)' : 'white' }">
                                    {{ row.sample.sample_number }}
                                </td>
                                <td v-if="row.isSampleStart" :rowspan="row.sampleRowSpan"
                                    class="p-2 align-top border-r whitespace-normal border-b sticky left-[225px] z-30 min-w-[150px] w-[150px]"
                                    :style="{ backgroundColor: row.stripeIndex % 2 !== 0 ? 'color-mix(in srgb, var(--misti-cyan), white 96%)' : 'white' }">
                                    <LabRowToggle :label="row.sample.sample_name"
                                        :is-collapsed="collapsedSamples.has(getSampleKey(row.type.type_id, row.sample.sample_id))"
                                        @toggle="toggleSampleCollapse(row.type.type_id, row.sample.sample_id)" />
                                </td>
                            </template>
                            <template v-else>
                                <!-- Empty Placeholder Cells for Type Collapse -->
                                <td class="p-2 border-r border-b bg-white sticky left-[188px] z-30 w-[40px]"></td>
                                <td
                                    class="p-2 border-r border-b bg-white sticky left-[225px] z-30 min-w-[150px] w-[150px]">
                                    <span class="text-muted-foreground italic text-[10px]">(Collapsed)</span>
                                </td>
                            </template>

                            <!-- Data Cells -->
                            <template v-if="!row.isTypeCollapsed && !row.isSampleCollapsed">
                                <!-- Summary Row -->
                                <!-- Summary Row -->
                                <template v-if="row.isSampleSummary">
                                    <LabSampleSummaryCells :sample="row.sample" :column-visibility="columnVisibility"
                                        :collapsed-columns="collapsedColumns" />
                                </template>
                                <template v-else>
                                    <!-- Recommend (Scrollable) -->
                                    <template v-if="columnVisibility.recommend">
                                        <td v-if="collapsedColumns.has('recommend')"
                                            class="p-2 border-r border-b text-center h-full">
                                            <div class="h-6 w-1 mx-auto bg-gray-300 rounded-full"></div>
                                        </td>
                                        <template v-else>
                                            <template v-if="columnVisibility.recommend_chemical">
                                                <LabResultGroup :item="row.param.recommend?.chemical?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('recommend_chemical')" />
                                            </template>
                                            <template v-if="columnVisibility.recommend_micro">
                                                <LabResultGroup :item="row.param.recommend?.micro?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('recommend_micro')" />
                                            </template>
                                        </template>
                                    </template>

                                    <!-- Current -->
                                    <template v-if="columnVisibility.current">
                                        <td v-if="collapsedColumns.has('current')"
                                            class="p-2 border-r border-b text-center h-full">
                                            <div class="h-6 w-1 mx-auto bg-gray-300 rounded-full"></div>
                                        </td>
                                        <template v-else>
                                            <template v-if="columnVisibility.current_chemical">
                                                <LabResultGroup :item="row.param.current?.chemical?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('current_chemical')" />
                                            </template>
                                            <template v-if="columnVisibility.current_micro">
                                                <LabResultGroup :item="row.param.current?.micro?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('current_micro')" />
                                            </template>
                                        </template>
                                    </template>

                                    <!-- Suggestion -->
                                    <template v-if="columnVisibility.suggestion">
                                        <td v-if="collapsedColumns.has('suggestion')"
                                            class="p-2 border-r border-b text-center h-full">
                                            <div class="h-6 w-1 mx-auto bg-gray-300 rounded-full"></div>
                                        </td>
                                        <template v-else>
                                            <template v-if="columnVisibility.suggestion_chemical">
                                                <LabResultGroup :item="row.param.suggestion?.chemical?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('suggestion_chemical')" />
                                            </template>
                                            <template v-if="columnVisibility.suggestion_micro">
                                                <LabResultGroup :item="row.param.suggestion?.micro?.[row.rowIndex]"
                                                    :collapsed="collapsedColumns.has('suggestion_micro')" />
                                            </template>
                                        </template>
                                    </template>
                                </template>
                            </template>

                            <!-- Collapsed Placeholder Cells (When Type OR Cat is collapsed) -->
                            <!-- We need to render the correct number of TD elements to maintain grid structure 
                                 or use colspan to fill the rest. Colspan is cleaner.
                            -->
                            <!-- Sample Collapsed: Show Column Totals -->
                            <template v-else-if="!row.isTypeCollapsed">
                                <LabSampleSummaryCells :sample="row.sample" :column-visibility="columnVisibility"
                                    :collapsed-columns="collapsedColumns" />
                            </template>

                            <!-- Type Collapsed -->
                            <td v-else :colspan="recommendColSpan + currentColSpan + suggestionColSpan"
                                class="p-2 text-center text-muted-foreground border-b italic">
                                Type Collapsed
                            </td>


                            <td v-if="row.isSampleStart" :rowspan="row.sampleRowSpan"
                                class="p-2 text-center text-muted-foreground border-r border-b"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>
