<template>
  <div class="reminder-management">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6" v-for="item in stats" :key="item.title">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-info">
              <div class="stats-value" :style="{ color: item.color }">{{ item.value }}</div>
              <div class="stats-title">{{ item.title }}</div>
            </div>
            <div class="stats-icon" :style="{ background: item.bgColor }">
              <el-icon size="32" :color="item.color"><component :is="item.icon" /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="车牌号">
          <el-input
            v-model="searchForm.plateNumber"
            placeholder="请输入车牌号"
            clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="已过期" value="已过期" />
            <el-option label="即将过期" value="即将过期" />
            <el-option label="正常" value="正常" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <span>到期提醒列表</span>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="scope">
            <el-tag type="primary" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expiryDate" label="到期日期" width="150" />
        <el-table-column prop="daysLeft" label="剩余天数" width="150">
          <template #default="scope">
            <div :class="getDaysLeftClass(scope.row.daysLeft)">
              <el-icon v-if="scope.row.daysLeft < 0"><Warning /></el-icon>
              <el-icon v-else-if="scope.row.daysLeft < 30"><Bell /></el-icon>
              <el-icon v-else><CircleCheck /></el-icon>
              <span style="margin-left: 5px">
                {{ scope.row.daysLeft < 0 ? `已过期${Math.abs(scope.row.daysLeft)}天` : `剩余${scope.row.daysLeft}天` }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag
              :type="getTagType(scope.row.status)"
              size="small"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button type="primary" link @click="handleRenewal(scope.row)">
              <el-icon><CirclePlus /></el-icon>
              续期
            </el-button>
            <el-button type="info" link @click="handleView(scope.row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="renewalDialogVisible"
      title="证件续期"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border style="margin-bottom: 20px">
        <el-descriptions-item label="车牌号">{{ renewalForm.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="证件类型">{{ renewalForm.type }}</el-descriptions-item>
        <el-descriptions-item label="原到期日期">{{ renewalForm.expiryDate }}</el-descriptions-item>
      </el-descriptions>
      <el-form label-width="100px">
        <el-form-item label="新到期日期">
          <el-date-picker
            v-model="renewalForm.newExpiryDate"
            type="date"
            placeholder="选择新到期日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="renewalForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renewalDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="renewalLoading" @click="handleRenewalSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="viewDialogVisible"
      title="提醒详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="车牌号">{{ currentReminder.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag type="primary" size="small">{{ currentReminder.type }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="到期日期">{{ currentReminder.expiryDate }}</el-descriptions-item>
        <el-descriptions-item label="剩余天数">
          <span :class="getDaysLeftClass(currentReminder.daysLeft)">
            {{ currentReminder.daysLeft < 0 ? `已过期${Math.abs(currentReminder.daysLeft)}天` : `剩余${currentReminder.daysLeft}天` }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="getTagType(currentReminder.status)"
            size="small"
          >
            {{ currentReminder.status }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const renewalLoading = ref(false)
const renewalDialogVisible = ref(false)
const viewDialogVisible = ref(false)

const stats = ref([
  { title: '证件总数', value: '5', icon: 'Document', bgColor: 'rgba(64, 158, 255, 0.1)', color: '#409EFF' },
  { title: '已过期', value: '1', icon: 'Warning', bgColor: 'rgba(245, 108, 108, 0.1)', color: '#F56C6C' },
  { title: '即将过期', value: '2', icon: 'Bell', bgColor: 'rgba(230, 162, 60, 0.1)', color: '#E6A23C' },
  { title: '正常', value: '2', icon: 'CircleCheck', bgColor: 'rgba(103, 194, 58, 0.1)', color: '#67C23A' }
])

const searchForm = reactive({
  plateNumber: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 5
})

const tableData = ref([
  { id: 1, plateNumber: '京A10001', type: '年检', expiryDate: '2024-05-15', daysLeft: 20, status: '即将过期' },
  { id: 2, plateNumber: '京A10002', type: '保险', expiryDate: '2024-04-30', daysLeft: 5, status: '即将过期' },
  { id: 3, plateNumber: '京A10003', type: '行驶证', expiryDate: '2024-06-20', daysLeft: 56, status: '正常' },
  { id: 4, plateNumber: '京A10004', type: '保险', expiryDate: '2024-04-20', daysLeft: -5, status: '已过期' },
  { id: 5, plateNumber: '京A10005', type: '年检', expiryDate: '2024-07-10', daysLeft: 76, status: '正常' }
])

const renewalForm = reactive({
  id: null as number | null,
  plateNumber: '',
  type: '',
  expiryDate: '',
  newExpiryDate: '',
  remark: ''
})

const currentReminder = ref({
  plateNumber: '',
  type: '',
  expiryDate: '',
  daysLeft: 0,
  status: ''
})

function getDaysLeftClass(daysLeft: number) {
  if (daysLeft < 0) return 'text-danger'
  if (daysLeft < 30) return 'text-warning'
  return 'text-success'
}

function getTagType(status: string) {
  const typeMap: Record<string, string> = {
    '已过期': 'danger',
    '即将过期': 'warning',
    '正常': 'success'
  }
  return typeMap[status] || 'info'
}

async function fetchData() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}

function handleSearch() {
  pagination.page = 1
  fetchData()
}

function handleReset() {
  searchForm.plateNumber = ''
  searchForm.status = ''
  handleSearch()
}

function handleSizeChange(size: number) {
  pagination.pageSize = size
  fetchData()
}

function handleCurrentChange(page: number) {
  pagination.page = page
  fetchData()
}

function handleRenewal(row: any) {
  renewalForm.id = row.id
  renewalForm.plateNumber = row.plateNumber
  renewalForm.type = row.type
  renewalForm.expiryDate = row.expiryDate
  renewalForm.newExpiryDate = ''
  renewalForm.remark = ''
  renewalDialogVisible.value = true
}

function handleView(row: any) {
  Object.assign(currentReminder.value, row)
  viewDialogVisible.value = true
}

function handleRenewalSubmit() {
  if (!renewalForm.newExpiryDate) {
    ElMessage.warning('请选择新到期日期')
    return
  }
  
  renewalLoading.value = true
  setTimeout(() => {
    renewalLoading.value = false
    ElMessage.success('续期成功')
    renewalDialogVisible.value = false
    fetchData()
  }, 500)
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.reminder-management {
  .stats-row {
    margin-bottom: 20px;
  }
  
  .stats-card {
    .stats-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .stats-info {
      .stats-value {
        font-size: 32px;
        font-weight: bold;
      }
      
      .stats-title {
        font-size: 14px;
        color: #909399;
        margin-top: 5px;
      }
    }
    
    .stats-icon {
      width: 60px;
      height: 60px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .table-card {
    .pagination-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
  
  .text-danger {
    color: #F56C6C;
    font-weight: bold;
  }
  
  .text-warning {
    color: #E6A23C;
    font-weight: bold;
  }
  
  .text-success {
    color: #67C23A;
    font-weight: bold;
  }
}
</style>