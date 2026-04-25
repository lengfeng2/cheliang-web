<template>
  <div class="vehicle-status">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6" v-for="item in stats" :key="item.title">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-info">
              <div class="stats-value">{{ item.value }}</div>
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
            <el-option label="正常" value="正常" />
            <el-option label="维修中" value="维修中" />
            <el-option label="停用" value="停用" />
            <el-option label="出车中" value="出车中" />
            <el-option label="待检" value="待检" />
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
        <span>车辆状态列表</span>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="model" label="型号" width="100" />
        <el-table-column prop="driverName" label="当前司机" width="100" />
        <el-table-column prop="location" label="当前位置" width="200" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
              size="small"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="状态更新时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button type="primary" link @click="handleChangeStatus(scope.row)">
              <el-icon><Edit /></el-icon>
              变更状态
            </el-button>
            <el-button type="info" link @click="handleViewHistory(scope.row)">
              <el-icon><View /></el-icon>
              历史记录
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
      v-model="statusDialogVisible"
      title="变更车辆状态"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border style="margin-bottom: 20px">
        <el-descriptions-item label="车牌号">{{ statusForm.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(statusForm.currentStatus)" size="small">
            {{ statusForm.currentStatus }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <el-form
        ref="statusFormRef"
        :model="statusForm"
        :rules="statusRules"
        label-width="100px"
      >
        <el-form-item label="新状态" prop="newStatus">
          <el-select v-model="statusForm.newStatus" placeholder="请选择新状态" style="width: 100%">
            <el-option label="正常" value="正常" />
            <el-option label="维修中" value="维修中" />
            <el-option label="停用" value="停用" />
            <el-option label="出车中" value="出车中" />
            <el-option label="待检" value="待检" />
          </el-select>
        </el-form-item>
        <el-form-item label="变更原因" prop="reason">
          <el-input
            v-model="statusForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入变更原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="statusLoading" @click="handleStatusSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="historyDialogVisible"
      title="状态历史记录"
      width="700px"
    >
      <el-table :data="historyList" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="oldStatus" label="原状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.oldStatus)" size="small">
              {{ scope.row.oldStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="newStatus" label="新状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.newStatus)" size="small">
              {{ scope.row.newStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="变更原因" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="变更时间" width="180" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const loading = ref(false)
const statusLoading = ref(false)
const statusDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const statusFormRef = ref<FormInstance>()

const stats = ref([
  { title: '车辆总数', value: '30', icon: 'Van', bgColor: 'rgba(64, 158, 255, 0.1)', color: '#409EFF' },
  { title: '正常', value: '22', icon: 'CircleCheck', bgColor: 'rgba(103, 194, 58, 0.1)', color: '#67C23A' },
  { title: '维修中', value: '3', icon: 'Tools', bgColor: 'rgba(230, 162, 60, 0.1)', color: '#E6A23C' },
  { title: '出车中', value: '5', icon: 'Van', bgColor: 'rgba(144, 147, 153, 0.1)', color: '#909399' }
])

const searchForm = reactive({
  plateNumber: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 30
})

const tableData = ref([
  { id: 1, plateNumber: '京A10001', brand: '奔驰', model: 'S级', driverName: '张三', location: '公司停车场', status: '正常', updateTime: '2024-04-25 09:00:00' },
  { id: 2, plateNumber: '京A10002', brand: '宝马', model: '5系', driverName: '李四', location: '北京市朝阳区建国路88号', status: '出车中', updateTime: '2024-04-25 08:30:00' },
  { id: 3, plateNumber: '京A10003', brand: '奥迪', model: 'A6', driverName: '王五', location: '维修厂A', status: '维修中', updateTime: '2024-04-24 14:00:00' },
  { id: 4, plateNumber: '京A10004', brand: '大众', model: '迈腾', driverName: '赵六', location: '公司停车场', status: '停用', updateTime: '2024-04-20 10:00:00' },
  { id: 5, plateNumber: '京A10005', brand: '丰田', model: '凯美瑞', driverName: '钱七', location: '检测站', status: '待检', updateTime: '2024-04-25 07:00:00' }
])

const historyList = ref([
  { id: 1, oldStatus: '正常', newStatus: '出车中', reason: '商务出行', operator: 'admin', createTime: '2024-04-25 08:30:00' },
  { id: 2, oldStatus: '出车中', newStatus: '正常', reason: '车辆返回', operator: 'user', createTime: '2024-04-24 18:00:00' },
  { id: 3, oldStatus: '正常', newStatus: '出车中', reason: '货物运输', operator: 'user', createTime: '2024-04-24 14:00:00' }
])

const statusForm = reactive({
  id: null as number | null,
  plateNumber: '',
  currentStatus: '',
  newStatus: '',
  reason: ''
})

const statusRules: FormRules = {
  newStatus: [
    { required: true, message: '请选择新状态', trigger: 'change' }
  ],
  reason: [
    { required: true, message: '请输入变更原因', trigger: 'blur' }
  ]
}

function getStatusType(status: string) {
  const typeMap: Record<string, string> = {
    '正常': 'success',
    '维修中': 'warning',
    '停用': 'danger',
    '出车中': 'primary',
    '待检': 'info'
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

function handleChangeStatus(row: any) {
  statusForm.id = row.id
  statusForm.plateNumber = row.plateNumber
  statusForm.currentStatus = row.status
  statusForm.newStatus = ''
  statusForm.reason = ''
  statusDialogVisible.value = true
}

function handleViewHistory(row: any) {
  historyDialogVisible.value = true
}

async function handleStatusSubmit() {
  if (!statusFormRef.value) return
  
  await statusFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      statusLoading.value = true
      setTimeout(() => {
        statusLoading.value = false
        ElMessage.success('状态变更成功')
        statusDialogVisible.value = false
        fetchData()
      }, 500)
    }
  })
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.vehicle-status {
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
        color: #303133;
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
}
</style>