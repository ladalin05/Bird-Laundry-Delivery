<template>
    <!-- <div v-if="label" class="text-sm font-semibold text-slate-900 px-1">{{ label }}</div> -->
    <div class="space-y-4">

        <div class="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            <!-- Header Row -->
            <div class="grid grid-cols-[200px_repeat(5,1fr)] bg-slate-50 border-b border-slate-200">
                <div class="px-4 py-3 font-semibold text-[11px] uppercase tracking-wider text-slate-500">Resource</div>
                <div v-for="action in actions" :key="action"
                    class="px-4 py-3 font-semibold text-[11px] uppercase tracking-wider text-slate-500 text-center">
                    {{ action }}
                </div>
            </div>

            <!-- Permission Rows by Module -->
            <div v-for="(permissions, module) in groupedPermissions" :key="module"
                class="group border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                <div class="grid grid-cols-[200px_repeat(5,1fr)] items-center">
                    <!-- Resource Name & Select All -->
                    <div class="px-4 py-3 flex items-center justify-between border-r border-slate-100 bg-slate-50/30">
                        <span class="text-sm font-semibold text-slate-700">{{ formatModuleName(String(module)) }}</span>
                        <Checkbox :checked="isAllModuleSelected(String(module))"
                            @update:checked="toggleAllInModule(String(module))"
                            class="h-5 w-5 rounded-md border-slate-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-all duration-200 scale-100 hover:scale-110"
                            title="Select All" />
                    </div>

                    <!-- Actions -->
                    <div v-for="action in actions" :key="action" class="px-4 py-3 flex items-center justify-center">
                        <Checkbox v-if="hasPermissionType(String(module), action.toLowerCase())"
                            :checked="isPermissionChecked(String(module), action.toLowerCase())"
                            @update:checked="togglePermission(String(module), action.toLowerCase())"
                            class="h-5 w-5 rounded-md border-slate-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-all duration-200 scale-100 hover:scale-110" />
                        <div v-else class="h-5 w-5 rounded-md border border-slate-100 bg-slate-50/50 cursor-not-allowed"
                            title="Not available" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import type { Permission, PermissionsByModule } from '@/types'

const props = defineProps<{
    allPermissions: Permission[]
    selectedPermissionIds: string[]
    label?: string
    readonly?: boolean
}>()

const emit = defineEmits<{
    'update:selectedPermissionIds': [ids: string[]]
}>()

const actions = ['View', 'Create', 'Update', 'Delete', 'Status']

const formatModuleName = (name: string) => {
    return name
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
}

// Derive module from slug prefix (e.g. 'user.view' -> 'user')
const getModule = (permission: Permission): string => {
    return permission.slug.split('.')[0] || 'other'
}

// Group permissions by module
const groupedPermissions = computed((): PermissionsByModule => {
    const grouped: PermissionsByModule = {}
    props.allPermissions.forEach(permission => {
        const moduleKey = getModule(permission)
        if (!grouped[moduleKey]) {
            grouped[moduleKey] = []
        }
        grouped[moduleKey]!.push(permission)
    })
    return grouped
})

// Local state for selected IDs
const selectedIds = ref<string[]>([...props.selectedPermissionIds])

// Watch for external changes
watch(() => props.selectedPermissionIds, (newIds) => {
    selectedIds.value = [...newIds]
}, { deep: true })

// Helper to get permission by module and action
const getPermission = (module: string, action: string): Permission | undefined => {
    const permissions = groupedPermissions.value[module] || []
    return permissions.find(p => p.slug === `${module}.${action}` || p.slug.endsWith(`.${action}`))
}

// Check if permission type exists for module
const hasPermissionType = (module: string, action: string): boolean => {
    return !!getPermission(module, action)
}

// Check if permission is selected
const isPermissionChecked = (module: string, action: string): boolean => {
    const permission = getPermission(module, action)
    return permission ? selectedIds.value.includes(permission.id) : false
}

// Toggle individual permission
const togglePermission = (module: string, action: string) => {
    if (props.readonly) return

    const permission = getPermission(module, action)
    if (!permission) return

    const index = selectedIds.value.indexOf(permission.id)
    if (index > -1) {
        selectedIds.value.splice(index, 1)
    } else {
        selectedIds.value.push(permission.id)
    }

    emit('update:selectedPermissionIds', selectedIds.value)
}

// Select all permissions in a module
const selectAllInModule = (module: string) => {
    if (props.readonly) return

    const permissions = groupedPermissions.value[module] || []
    const modulePermissionIds = permissions.map(p => p.id)

    // Add all module permissions that aren't already selected
    modulePermissionIds.forEach(id => {
        if (!selectedIds.value.includes(id)) {
            selectedIds.value.push(id)
        }
    })

    emit('update:selectedPermissionIds', selectedIds.value)
}

// Deselect all permissions in a module
const deselectAllInModule = (module: string) => {
    if (props.readonly) return

    const permissions = groupedPermissions.value[module] || []
    const modulePermissionIds = permissions.map(p => p.id)

    selectedIds.value = selectedIds.value.filter(id => !modulePermissionIds.includes(id))

    emit('update:selectedPermissionIds', selectedIds.value)
}

// Check if all permissions in a module are selected
const isAllModuleSelected = (module: string): boolean => {
    const permissions = groupedPermissions.value[module] || []
    if (permissions.length === 0) return false

    return permissions.every(p => selectedIds.value.includes(p.id))
}

// Toggle all permissions in a module
const toggleAllInModule = (module: string) => {
    if (props.readonly) return

    if (isAllModuleSelected(module)) {
        deselectAllInModule(module)
    } else {
        selectAllInModule(module)
    }
}
</script>
