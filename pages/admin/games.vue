<template>
  <section class="games-page">
    <header class="toolbar">
      <div class="left-tools">
        <input
          :value="searchInput"
          class="search-input"
          type="text"
          placeholder="Search games"
          @input="onSearchInput"
        />

        <select class="filter-select" :value="selectedCategory" @change="onCategoryChange">
          <option v-for="category in categories" :key="category" :value="category">
            {{ categoryLabel(category) }}
          </option>
        </select>

        <select class="filter-select" :value="selectedPrice" @change="onPriceChange">
          <option value="all">All prices</option>
          <option value="free">Free only</option>
          <option value="paid">Paid only</option>
          <option value="under20">Under $20</option>
          <option value="20plus">$20 and above</option>
        </select>
      </div>

      <button type="button" class="add-btn" @click="openCreateModal">Add Game</button>
    </header>

    <div class="table-wrap">
      <AdminDataTable
        :columns="columns"
        :rows="games"
        :loading="isLoading"
        empty-text="No games match the current filters."
        @sort="setSort"
      >
        <template #cell-image_url="{ row }">
          <img
            :src="row.image_url"
            :alt="row.title"
            class="thumb"
            loading="lazy"
          />
        </template>

        <template #cell-price="{ value }">
          {{ formatPrice(value) }}
        </template>

        <template #cell-status="{ value }">
          <span class="status" :class="value">{{ value }}</span>
        </template>

        <template #cell-actions="{ row }">
          <div class="actions">
            <button type="button" class="table-btn" @click="openEditModal(row)">Edit</button>
            <button type="button" class="table-btn danger" @click="openDeleteModal(row)">Delete</button>
          </div>
        </template>
      </AdminDataTable>
    </div>

    <footer class="pagination">
      <p>Showing page {{ page }} of {{ totalPages }} ({{ totalCount }} games)</p>
      <div class="page-actions">
        <button type="button" :disabled="page <= 1" @click="setPage(page - 1)">Previous</button>
        <button type="button" :disabled="page >= totalPages" @click="setPage(page + 1)">Next</button>
      </div>
    </footer>

    <AdminModal
      :show="showGameModal"
      :title="editingGame ? 'Edit game' : 'Add game'"
      description="Fill all fields before saving this game."
      hide-actions
      @close="closeGameModal"
    >
      <form class="form" @submit.prevent="saveGame">
        <label>
          Title
          <input v-model="gameForm.title" type="text" required />
        </label>

        <label>
          Game Image
          <input
            ref="imageFileInput"
            type="file"
            accept="image/*"
            @change="onImageSelected"
          />
          <small class="field-hint">Choose an image from your PC or phone.</small>
          <span v-if="imageError" class="field-error">{{ imageError }}</span>
          <div v-if="gameForm.image_url" class="image-preview-wrap">
            <img :src="gameForm.image_url" alt="Selected game image" class="image-preview" />
          </div>
        </label>

        <label>
          Price
          <input v-model.number="gameForm.price" type="number" min="0" step="0.01" required />
        </label>

        <label>
          Category
          <input v-model="gameForm.category" type="text" required />
        </label>

        <label>
          Status
          <select v-model="gameForm.status">
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <label>
          Description
          <textarea v-model="gameForm.description" rows="4" required></textarea>
        </label>

        <div class="form-actions">
          <button type="button" class="ghost-btn" @click="closeGameModal">Cancel</button>
          <button type="submit" class="solid-btn" :disabled="modalLoading">
            {{ modalLoading ? 'Saving...' : editingGame ? 'Update Game' : 'Create Game' }}
          </button>
        </div>
      </form>
    </AdminModal>

    <AdminModal
      :show="showDeleteModal"
      title="Delete game"
      description="This action cannot be undone."
      confirm-text="Delete"
      :loading="modalLoading"
      @close="closeDeleteModal"
      @confirm="confirmDelete"
    >
      <p>Are you sure you want to delete <strong>{{ deletingGame?.title }}</strong>?</p>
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
  games,
  totalCount,
  isLoading,
  page,
  searchInput,
  selectedCategory,
  selectedPrice,
  categories,
  totalPages,
  fetchGames,
  createGame,
  updateGame,
  deleteGame,
  setSearch,
  setCategory,
  setPrice,
  setSort,
  setPage
} = useGames()

const columns = [
  { key: 'image_url', label: 'Image', sortable: false, width: '92px' },
  { key: 'title', label: 'Title', sortable: true },
  { key: 'price', label: 'Price', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Actions', sortable: false, align: 'right' }
]

const showGameModal = ref(false)
const showDeleteModal = ref(false)
const editingGame = ref(null)
const deletingGame = ref(null)
const modalLoading = ref(false)
const showToast = ref(false)
const toastType = ref('success')
const toastMessage = ref('')
const imageError = ref('')
const imageFileInput = ref(null)

const emptyGameForm = () => ({
  title: '',
  image_url: '',
  price: 0,
  description: '',
  category: '',
  status: 'active'
})

const gameForm = reactive(emptyGameForm())

const resetGameForm = () => {
  Object.assign(gameForm, emptyGameForm())
  imageError.value = ''

  if (imageFileInput.value) {
    imageFileInput.value.value = ''
  }
}

const onSearchInput = (event) => setSearch(event.target.value)
const onCategoryChange = (event) => setCategory(event.target.value)
const onPriceChange = (event) => setPrice(event.target.value)

const formatPrice = (value) => {
  const amount = Number(value || 0)
  if (amount === 0) return 'Free'
  return `$${amount.toFixed(2)}`
}

const categoryLabel = (value) => {
  if (value === 'all') return 'All categories'
  return value
}

const openCreateModal = () => {
  editingGame.value = null
  resetGameForm()
  showGameModal.value = true
}

const openEditModal = (row) => {
  editingGame.value = row
  Object.assign(gameForm, {
    title: row.title,
    image_url: row.image_url,
    price: Number(row.price || 0),
    description: row.description,
    category: row.category,
    status: row.status || 'active'
  })
  showGameModal.value = true
}

const closeGameModal = () => {
  showGameModal.value = false
  editingGame.value = null
  resetGameForm()
}

const onImageSelected = (event) => {
  imageError.value = ''

  const file = event.target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    imageError.value = 'Please choose a valid image file.'
    return
  }

  const maxSize = 4 * 1024 * 1024
  if (file.size > maxSize) {
    imageError.value = 'Image must be 4MB or smaller.'
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    gameForm.image_url = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

const openDeleteModal = (row) => {
  deletingGame.value = row
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deletingGame.value = null
}

const saveGame = async () => {
  imageError.value = ''

  if (!gameForm.image_url) {
    imageError.value = 'Please choose a game image before saving.'
    return
  }

  modalLoading.value = true

  const payload = {
    title: gameForm.title,
    image_url: gameForm.image_url,
    price: Number(gameForm.price || 0),
    description: gameForm.description,
    category: gameForm.category,
    status: gameForm.status
  }

  const result = editingGame.value
    ? await updateGame(editingGame.value.id, payload)
    : await createGame(payload)

  modalLoading.value = false

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error || 'Unable to save game.'
    showToast.value = true
    return
  }

  toastType.value = 'success'
  toastMessage.value = editingGame.value ? 'Game updated successfully.' : 'Game created successfully.'
  showToast.value = true
  closeGameModal()
}

const confirmDelete = async () => {
  if (!deletingGame.value) return

  modalLoading.value = true
  const result = await deleteGame(deletingGame.value.id)
  modalLoading.value = false

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error || 'Unable to delete game.'
    showToast.value = true
    return
  }

  toastType.value = 'success'
  toastMessage.value = 'Game deleted successfully.'
  showToast.value = true
  closeDeleteModal()
}

onMounted(async () => {
  await fetchGames()
})

useHead({ title: 'Games Management - Admin - VYRON' })
</script>

<style scoped>
.games-page {
  display: grid;
  gap: 14px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.left-tools {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.search-input,
.filter-select {
  min-height: 40px;
  border: 1px solid rgba(19, 46, 51, 0.2);
  border-radius: 10px;
  background: #f0efe6;
  padding: 0 12px;
  color: #132e33;
}

.search-input {
  min-width: 240px;
}

.add-btn {
  min-height: 40px;
  border: none;
  border-radius: 10px;
  padding: 0 14px;
  background: #e06d3a;
  color: #f0efe6;
  font-weight: 600;
  cursor: pointer;
}

.table-wrap {
  overflow-x: auto;
}

.thumb {
  width: 54px;
  height: 34px;
  object-fit: cover;
  border-radius: 8px;
}

.field-hint {
  color: #617170;
  font-size: 12px;
}

.field-error {
  color: #b65229;
  font-size: 12px;
}

.image-preview-wrap {
  margin-top: 6px;
  border-radius: 10px;
  border: 1px solid rgba(19, 46, 51, 0.16);
  padding: 6px;
  max-width: 220px;
}

.image-preview {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.status {
  display: inline-block;
  min-width: 72px;
  text-align: center;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 11px;
  text-transform: capitalize;
  border: 1px solid transparent;
}

.status.active {
  border-color: rgba(31, 141, 100, 0.28);
  color: #1f8d64;
}

.status.draft {
  border-color: rgba(47, 94, 102, 0.28);
  color: #2f5e66;
}

.status.archived {
  border-color: rgba(19, 46, 51, 0.22);
  color: #617170;
}

.actions {
  display: inline-flex;
  gap: 8px;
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

.form {
  display: grid;
  gap: 10px;
}

.form label {
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: #132e33;
}

.form input,
.form select,
.form textarea {
  width: 100%;
  border: 1px solid rgba(19, 46, 51, 0.22);
  border-radius: 10px;
  min-height: 38px;
  padding: 8px 10px;
  font: inherit;
  color: #132e33;
  background: #f0efe6;
}

.form-actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ghost-btn,
.solid-btn {
  min-height: 38px;
  border-radius: 10px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.ghost-btn {
  border: 1px solid rgba(19, 46, 51, 0.24);
  background: transparent;
  color: #132e33;
}

.solid-btn {
  border: none;
  background: #e06d3a;
  color: #f0efe6;
}

.solid-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
