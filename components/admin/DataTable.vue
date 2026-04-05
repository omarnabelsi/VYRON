<template>
  <div class="table-shell">
    <div v-if="loading" class="table-state">Loading data...</div>

    <table v-else-if="rows.length" class="data-table">
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            :style="{ width: column.width || 'auto', textAlign: column.align || 'left' }"
          >
            <button
              v-if="column.sortable"
              type="button"
              class="head-sort"
              @click="emit('sort', column.key)"
            >
              <span>{{ column.label }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M8 15l4 4 4-4" />
                <path d="M16 9l-4-4-4 4" />
              </svg>
            </button>
            <span v-else>{{ column.label }}</span>
          </th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(row, rowIndex) in rows" :key="row[rowKey] || row.id || rowIndex">
          <td
            v-for="column in columns"
            :key="`${column.key}-${rowIndex}`"
            :style="{ textAlign: column.align || 'left' }"
          >
            <slot
              :name="`cell-${column.key}`"
              :row="row"
              :value="row[column.key]"
            >
              {{ row[column.key] }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="table-state">{{ emptyText }}</div>
  </div>
</template>

<script setup>
defineProps({
  columns: {
    type: Array,
    default: () => []
  },
  rows: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  emptyText: {
    type: String,
    default: 'No records found.'
  },
  rowKey: {
    type: String,
    default: 'id'
  }
})

const emit = defineEmits(['sort'])
</script>

<style scoped>
.table-shell {
  width: 100%;
  border: 1px solid rgba(19, 46, 51, 0.14);
  border-radius: 14px;
  overflow: hidden;
  background: #f0efe6;
  box-shadow: 0 8px 18px rgba(19, 46, 51, 0.06);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

thead th {
  background: #132e33;
  color: #f0efe6;
  font-size: 12px;
  font-weight: 600;
  padding: 12px 14px;
}

.head-sort {
  border: none;
  background: transparent;
  color: inherit;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
}

.head-sort svg {
  width: 13px;
  height: 13px;
  opacity: 0.7;
}

tbody td {
  padding: 12px 14px;
  border-bottom: 1px solid rgba(19, 46, 51, 0.08);
  color: #132e33;
  font-size: 13px;
}

tbody tr {
  transition: background 0.2s ease;
}

tbody tr:hover {
  background: rgba(19, 46, 51, 0.04);
}

tbody tr:last-child td {
  border-bottom: none;
}

.table-state {
  min-height: 220px;
  display: grid;
  place-items: center;
  font-size: 14px;
  color: #617170;
}
</style>
