# Permission System Usage Guide

## Overview

The application now has a global permission system that allows you to show/hide components based on user permissions.

## Available Methods

### 1. **v-can Directive** (Recommended for Templates)

Use the `v-can` directive directly in your templates to conditionally render elements.

```vue
<template>
  <!-- Single permission -->
  <button v-can="'unit.create'">Add Unit</button>
  
  <!-- Multiple permissions (shows if user has ANY of them) -->
  <div v-can="['unit.update', 'unit.delete']">
    <button>Edit</button>
    <button>Delete</button>
  </div>
  
  <!-- On PageHeaderList -->
  <PageHeaderList 
    title="Units" 
    :label="'Add Unit'" 
    @add="openModal" 
    v-can="'unit.create'" />
</template>
```

### 2. **useCan Composable** (For Script Logic)

Use the `useCan()` composable in your script section for programmatic permission checks.

```vue
<script setup lang="ts">
const { can, canAny, canAll } = useCan()

// Check single permission
if (can('unit.create')) {
  // Do something
}

// Check if user has ANY of the permissions
if (canAny(['unit.update', 'unit.delete'])) {
  // User can either update OR delete
}

// Check if user has ALL permissions
if (canAll(['unit.view', 'unit.create'])) {
  // User can both view AND create
}
</script>
```

### 3. **authStore.can()** (Direct Store Access)

Access the auth store directly for permission checks.

```vue
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// In handlers
const openCreateModal = () => {
  if (!authStore.can('unit.create')) return
  // Open modal
}
</script>
```

## Common Permission Patterns

### Nationality Module Permissions

- `nationality.view` - View nationality list and details
- `nationality.create` - Create new nationalities
- `nationality.update` - Edit existing nationalities
- `nationality.delete` - Delete nationalities

### Unit Module Permissions

- `unit.view` - View unit list and details
- `unit.create` - Create new units
- `unit.update` - Edit existing units
- `unit.delete` - Delete units

### User Module Permissions

- `user.view` - View user list and details
- `user.create` - Create new users
- `user.update` - Edit existing users
- `user.delete` - Delete users

### Setting Module Permissions

- `setting.view` - View settings
- `setting.create` - Create new settings
- `setting.update` - Update settings

## Complete Page Example

```vue
<template>
  <Shell>
    <template #header-list>
      <!-- Add button only shows if user has create permission -->
      <PageHeaderList 
        :title="$t('sidebar.nationalities')" 
        description="Manage nationalities"
        :label="'Add Nationality'" 
        @add="openCreateModal" 
        v-can="'nationality.create'" />
    </template>

    <!-- Table with action buttons -->
    <GlobalTable 
      :data="nationalityStore.allNationalities" 
      :columns="columns" 
      :loading="nationalityStore.loading"
      enable-search 
      :on-edit="openEditModal" 
      :on-delete="handleDelete" 
      :on-activate="handleActivate"
      :on-deactivate="handleDeactivate" />
  </Shell>
</template>

<script setup lang="ts">
import { useNationalityStore } from '@/stores/nationality'
const { can } = useCan()

const nationalityStore = useNationalityStore()

// Handlers check permissions before executing
const openCreateModal = () => {
  if (!can('nationality.create')) return
  // Open modal logic
}

const openEditModal = (nationality: Nationality) => {
  if (!can('nationality.update')) return
  // Open edit modal
}

const handleDelete = async (nationality: Nationality) => {
  if (!can('nationality.delete')) return
  // Delete logic
}

const handleActivate = async (nationality: Nationality) => {
  if (!can('nationality.update')) return
  // Activate logic
}

const handleDeactivate = async (nationality: Nationality) => {
  if (!can('nationality.update')) return
  // Deactivate logic
}
</script>
```

## Sidebar Menu Permissions

The sidebar automatically filters menu items based on permissions:

```typescript
// In Sidebar.vue
const allMenuItems: MenuItem[] = [
  { name: 'sidebar.dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'sidebar.units', icon: Cuboid, path: '/units', permission: 'unit.view' },
  { name: 'sidebar.nationalities', icon: Globe, path: '/nationalities', permission: 'nationality.view' },
  { name: 'sidebar.users', icon: Users, path: '/users', permission: 'user.view' },
  { name: 'sidebar.settings', icon: Settings, path: '/settings', permission: 'setting.view' },
]

// Automatically filtered
const mainMenuItems = computed(() => {
  return allMenuItems.filter(item => {
    if (!item.permission) return true
    return authStore.can(item.permission)
  })
})
```

## Backend Permission Enforcement

Backend routes are protected with middleware:

```javascript
// In routes/user.js
app.get("/nationality", m.db, m.authUser, m.can("nationality.view"), nationality.get_list);
app.post("/nationality", m.db, m.authUser, m.can("nationality.create"), nationality.post);
app.put("/nationality", m.db, m.authUser, m.can("nationality.update"), nationality.update);
app.delete("/nationality/:hash", m.db, m.authUser, m.can("nationality.delete"), nationality.delete);
```

## Best Practices

1. **Always check permissions in handlers** - Even if the button is hidden, users might call the function directly
2. **Use v-can for UI elements** - Cleaner than ternary operators in templates
3. **Use useCan() for complex logic** - When you need to check permissions in computed properties or methods
4. **Backend is the source of truth** - Frontend checks are for UX, backend enforces security
5. **Consistent naming** - Use `module.action` format (e.g., `unit.create`, `nationality.delete`)

## How It Works

1. **Login** - User logs in, receives token
2. **Fetch Access** - Frontend calls `/api/v1/user/access` to get role and permissions
3. **Store Permissions** - Permissions stored in auth store
4. **Check Permissions** - Components use `v-can`, `useCan()`, or `authStore.can()` to check
5. **Render** - Elements show/hide based on permission check results
