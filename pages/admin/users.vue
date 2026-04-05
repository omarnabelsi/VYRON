<template>
  <section class="users-page">
    <header class="toolbar">
      <input
        :value="searchInput"
        type="text"
        class="search-input"
        placeholder="Search by username or email"
        @input="onSearchInput"
      />
    </header>

    <div class="table-wrap">
      <AdminDataTable
        :columns="columns"
        :rows="users"
        :loading="isLoading"
        empty-text="No users found."
        @sort="setSort"
      >
        <template #cell-username="{ row }">
          <div class="user-cell">
            <div class="avatar">{{ userInitials(row) }}</div>
            <div>
              <p class="username">{{ row.username || 'No username' }}</p>
              <p class="email">{{ row.email }}</p>
            </div>
          </div>
        </template>

        <template #cell-role="{ row }">
          <span class="role-pill" :class="row.role">{{ row.role }}</span>
        </template>

        <template #cell-created_at="{ value }">
          {{ formatDate(value) }}
        </template>

        <template #cell-actions="{ row }">
          <div class="actions">
            <button type="button" class="table-btn" @click="openProfile(row)">View</button>
            <button type="button" class="table-btn" @click="handleRoleToggle(row)">
              {{ row.role === 'admin' ? 'Make User' : 'Make Admin' }}
            </button>
            <button type="button" class="table-btn danger" @click="handleDisableToggle(row)">
              {{ row.disabled ? 'Enable' : 'Disable' }}
            </button>
          </div>
        </template>
      </AdminDataTable>
    </div>

    <footer class="pagination">
      <p>Showing page {{ page }} of {{ totalPages }} ({{ totalCount }} users)</p>
      <div class="page-actions">
        <button type="button" :disabled="page <= 1" @click="setPage(page - 1)">Previous</button>
        <button type="button" :disabled="page >= totalPages" @click="setPage(page + 1)">Next</button>
      </div>
    </footer>

    <AdminModal
      :show="showProfileModal"
      title="User profile"
      description="Account summary and ownership details"
      hide-actions
      @close="showProfileModal = false"
    >
      <div v-if="selectedUser" class="profile-panel">
        <p><strong>Name:</strong> {{ selectedUser.username || 'No username' }}</p>
        <p><strong>Email:</strong> {{ selectedUser.email }}</p>
        <p><strong>Role:</strong> {{ selectedUser.role }}</p>
        <p><strong>Games owned:</strong> {{ selectedUser.games_owned }}</p>
        <p><strong>Created:</strong> {{ formatDate(selectedUser.created_at) }}</p>
        <p><strong>Status:</strong> {{ selectedUser.disabled ? 'Disabled' : 'Active' }}</p>
      </div>
    </AdminModal>

    <Toast
      v-if="showToast"
      :message="toastMessage"
      :type="toastType"
      @close="showToast = false"
    />
  </section>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'admin-client'
})

const {
  users,
  totalCount,
  isLoading,
  page,
  searchInput,
  totalPages,
  fetchUsers,
  toggleRole,
  toggleDisabled,
  setSearch,
  setSort,
  setPage
} = useUsers()

const columns = [
  { key: 'username', label: 'User', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'games_owned', label: 'Games Owned', sortable: true },
  { key: 'created_at', label: 'Created', sortable: true },
  { key: 'actions', label: 'Actions', sortable: false, align: 'right' }
]

const selectedUser = ref(null)
const showProfileModal = ref(false)
const showToast = ref(false)
const toastType = ref('success')
const toastMessage = ref('')

const onSearchInput = (event) => setSearch(event.target.value)

const userInitials = (row) => {
  const value = row.username || row.email || 'U'
  return value.slice(0, 2).toUpperCase()
}

const formatDate = (value) => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const openProfile = (row) => {
  selectedUser.value = row
  showProfileModal.value = true
}

const handleRoleToggle = async (row) => {
  const result = await toggleRole(row)

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error || 'Unable to change role.'
    showToast.value = true
    return
  }

  toastType.value = 'success'
  toastMessage.value = 'User role updated.'
  showToast.value = true
}

const handleDisableToggle = async (row) => {
  const result = await toggleDisabled(row)

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error || 'Unable to change user status.'
    showToast.value = true
    return
  }

  toastType.value = 'success'
  toastMessage.value = row.disabled ? 'User enabled.' : 'User disabled.'
  showToast.value = true
}

onMounted(async () => {
  await fetchUsers()
})

useHead({ title: 'Users Management - Admin - VYRON' })
</script>

<style scoped>
.users-page {
  display: grid;
  gap: 14px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-input {
  min-height: 40px;
  min-width: min(360px, 100%);
  border: 1px solid rgba(19, 46, 51, 0.2);
  border-radius: 10px;
  background: #f0efe6;
  padding: 0 12px;
  color: #132e33;
}

.table-wrap {
  overflow-x: auto;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #132e33;
  color: #f0efe6;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
}

.username {
  color: #132e33;
  font-weight: 600;
  font-size: 13px;
}

.email {
  color: #617170;
  font-size: 12px;
}

.role-pill {
  display: inline-block;
  min-width: 72px;
  text-align: center;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 11px;
  text-transform: capitalize;
  border: 1px solid transparent;
}

.role-pill.admin {
  border-color: rgba(224, 109, 58, 0.34);
  color: #b65229;
}

.role-pill.user {
  border-color: rgba(19, 46, 51, 0.24);
  color: #617170;
}

.actions {
  display: inline-flex;
  gap: 8px;
  flex-wrap: wrap;
}

.table-btn {
  min-height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(19, 46, 51, 0.24);
  background: transparent;
  color: #132e33;
  padding: 0 10px;
  cursor: pointer;
  font-size: 12px;
}

.table-btn.danger {
  color: #b65229;
  border-color: rgba(182, 82, 41, 0.3);
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  color: #617170;
  font-size: 13px;
}

.page-actions {
  display: flex;
  gap: 8px;
}

.page-actions button {
  min-height: 34px;
  border-radius: 8px;
  border: 1px solid rgba(19, 46, 51, 0.24);
  padding: 0 12px;
  background: #f0efe6;
  color: #132e33;
  cursor: pointer;
}

.page-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.profile-panel {
  display: grid;
  gap: 8px;
  font-size: 14px;
  color: #132e33;
}
</style>
