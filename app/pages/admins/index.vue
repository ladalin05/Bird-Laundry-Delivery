<template>
    <Shell>
        <template #header-list>
            <PageHeaderList :title="$t('sidebar.users')" :description="t('user.manage_description')"
                :label="authStore.can('user.create') ? t('user.add_user') : undefined"
                :loading="userStore.loading" @add="openCreateModal" />
        </template>

        <GlobalTable :data="userStore.users" :columns="columns" :loading="userStore.loading" enable-search
            :on-edit="openEditModal" :on-delete="handleDelete" :on-activate="handleActivate"
            :on-deactivate="handleDeactivate" :row-count="userStore.totalCount" :page-index="pagination.pageIndex"
            :page-size="pagination.pageSize" :manual-pagination="true" @pagination-change="handlePaginationChange"
            @search="handleSearch" />

        <!-- User Form Modal -->
        <FormModal v-model:open="showModal" :title="isEditing ? t('user.edit_user') : t('user.create_user')"
            :description="isEditing ? t('user.edit_description') : t('user.create_description')"
            :mode="isEditing ? 'edit' : 'create'" :loading="userStore.loading" @save="handleSave">

            <GridCol2>
                <FormField :label="t('common.name')" :form="form" name="name" :placeholder="t('user.placeholder_name')"
                    required :error="errors.name" />
                <FormField :label="t('common.email')" :form="form" name="email" placeholder="admin@example.com"
                    required :error="errors.email" />
                <!-- Role Selection -->
                <FormSelect v-model="form.role_id" :label="t('user.role')" :placeholder="t('user.select_role')"
                    :options="userStore.roles.map(r => ({ label: r.name, value: r.id }))" :error="errors.role_id" />

                <!-- Status Selection -->
                <FormStatusSelect v-model="form.status" :label="t('common.status')" />
                <FormField v-if="!isEditing" :label="t('user.password')" :form="form" name="password" type="password" placeholder="••••••••"
                    required :error="errors.password" />
            </GridCol2>
        </FormModal>
    </Shell>
</template>

<script setup lang="ts">
import { ref, onMounted, h, computed, watch } from 'vue'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import PageHeaderList from '@/components/layout/PageHeaderList.vue'
import GridCol2 from '@/components/layout/GridCol2.vue'
import FormModal from '@/components/form/FormModal.vue'
import FormField from '@/components/form/FormField.vue'
import FormSelect from '@/components/form/FormSelect.vue'
import FormStatusSelect from '@/components/form/FormStatusSelect.vue'
import { showSuccessToast } from '@/utils/toast'
import { confirmAction } from '@/utils/alert'
import type { UserAccount, UserCreatePayload, UserUpdatePayload } from '@/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { useI18n } from 'vue-i18n'
import { userSchema } from '@/schemas/user'

const { t } = useI18n()

const userStore = useUserStore()
const authStore = useAuthStore()

definePageMeta({
    permission: 'user.view'
})

// State
const showModal = ref(false)
const selectedUser = ref<UserAccount | null>(null)
const pagination = ref({
    pageIndex: 0,
    pageSize: 20
})
const searchQuery = ref('')

const form = ref({
    name: '',
    email: '',
    password: '',
    role_id: '' as string,
    status: 1
})

const errors = ref<Record<string, string>>({})
const isSubmitted = ref(false)

// Validation Logic
const validateForm = () => {
    if (!isSubmitted.value) return true
    errors.value = {}
    const result = userSchema.safeParse(form.value)
    if (!result.success) {
        result.error.issues.forEach(issue => {
            const path = issue.path[0] as string
            if (!errors.value[path]) {
                errors.value[path] = t(issue.message)
            }
        })
        return false
    }
    return true
}

watch(form, validateForm, { deep: true })

// Computed
const isEditing = computed(() => !!selectedUser.value)

// Watch for modal open to reset/populate form
watch(showModal, (newVal) => {
    if (newVal) {
        errors.value = {}
        isSubmitted.value = false
        if (selectedUser.value) {
            form.value = {
                name: selectedUser.value.name,
                email: selectedUser.value.email || '',
                password: '',
                role_id: selectedUser.value.role_id || '',
                status: selectedUser.value.status ?? 1
            }
        } else {
            form.value = {
                name: '',
                email: '',
                password: '',
                role_id: userStore.roles[0]?.id || '',
                status: 1
            }
        }
    }
})

// Define Columns
const columns: ColumnDef<UserAccount>[] = [

    {
        accessorKey: 'email',
        header: t('common.email'),
        cell: ({ row }) => h('div', row.getValue('email')),
    },
    {
        accessorKey: 'name',
        header: t('common.name'),
        cell: ({ row }) => h('div', row.getValue('name')),
    },
    {
        accessorKey: 'role',
        header: t('user.role'),
        cell: ({ row }) => h('div', row.original.roles?.name || '-'),
    }
]

// Handlers
const handlePaginationChange = (p: { pageIndex: number, pageSize: number }) => {
    pagination.value = p
    fetchData()
}

const handleSearch = (s: string) => {
    searchQuery.value = s
    pagination.value.pageIndex = 0
    fetchData()
}

const fetchData = () => {
    userStore.fetchUsers({
        page: pagination.value.pageIndex + 1,
        limit: pagination.value.pageSize,
        search: searchQuery.value
    })
}

const openCreateModal = () => {
    if (!authStore.can('user.create')) return
    selectedUser.value = null
    showModal.value = true
}

const openEditModal = (user: UserAccount) => {
    if (!authStore.can('user.update')) return
    selectedUser.value = user
    showModal.value = true
}

const handleSave = async () => {
    isSubmitted.value = true
    if (!validateForm()) return

    try {
        if (isEditing.value && selectedUser.value) {
            const payload: UserUpdatePayload = {
                id: selectedUser.value.id,
                ...form.value
            }
            await userStore.updateUser(payload)
            showSuccessToast(t('common.toast.updated', { entity: t('sidebar.users') }))
        } else {
            const payload: UserCreatePayload = {
                ...form.value
            }
            await userStore.createUser(payload)
            showSuccessToast(t('common.toast.created', { entity: t('sidebar.users') }))
        }
        showModal.value = false
    } catch (err) {
        console.error(err)
    }
}

const handleDelete = async (user: UserAccount) => {
    if (!authStore.can('user.delete')) return

    const confirmed = await confirmAction({
        title: t('common.confirm_delete'),
        description: t('common.confirm_delete_desc', { name: user.name }),
        confirmText: t('common.delete'),
        variant: 'destructive'
    })

    if (confirmed) {
        try {
            await userStore.deleteUser(user.id)
            showSuccessToast(t('common.toast.deleted', { entity: t('common.user') }))
        } catch (err) {
            console.error(err)
        }
    }
}

const handleActivate = async (user: UserAccount) => {
    if (!authStore.can('user.update')) return
    try {
        await userStore.updateUser({ ...user, status: 1 } as any)
        showSuccessToast(t('common.toast.updated', { entity: t('common.user') }))
    } catch (error) {
        console.error('Activate user error:', error)
    }
}

const handleDeactivate = async (user: UserAccount) => {
    if (!authStore.can('user.update')) return
    try {
        await userStore.updateUser({ ...user, status: 0 } as any)
        showSuccessToast(t('common.toast.updated', { entity: t('common.user') }))
    } catch (error) {
        console.error('Deactivate user error:', error)
    }
}

onMounted(() => {
    userStore.fetchUsers()
    userStore.fetchRoles()
})
</script>
