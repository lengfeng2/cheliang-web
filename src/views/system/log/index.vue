<template>
  <div class="log-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
          />
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select v-model="searchForm.module" placeholder="请选择模块" clearable>
            <el-option label="系统管理" value="系统管理" />
            <el-option label="车辆管理" value="车辆管理" />
            <el-option label="司机管理" value="司机管理" />
            <el-option label="报表管理" value="报表管理" />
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
        <div class="card-header">
          <span>操作日志列表</span>
          <el-button type="danger" @click="handleClear">
            <el-icon><Delete /></el-icon>
            清空日志
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="action" label="操作内容" width="200" />
        <el-table-column prop="module" label="操作模块" width="120">
          <template #default="scope">
            <el-tag type="primary" size="small">
              {{ scope.row.module }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP地址" width="150" />
        <el-table-column prop="createTime" label="操作时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 1 ? '成功' : '失败' }}
            </el-tag>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)

const searchForm = reactive({
  username: '',
  module: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 50
})

const tableData = ref([
  { id: 1, username: 'admin', action: '登录系统', module: '系统管理', ip: '192.168.1.101', createTime: '2024-04-25 09:00:00', status: 1 },
  { id: 2, username: 'admin', action: '查看用户列表', module: '系统管理', ip: '192.168.1.101', createTime: '2024-04-25 09:05:00', status: 1 },
  { id: 3, username: 'admin', action: '修改车辆信息', module: '车辆管理', ip: '192.168.1.101', createTime: '2024-04-25 09:10:00', status: 1 },
  { id: 4, username: 'user', action: '登录系统', module: '系统管理', ip: '192.168.1.102', createTime: '2024-04-25 09:30:00', status: 1 },
  { id: 5, username: 'user', action: '添加司机记录', module: '司机管理', ip: '192.168.1.102', createTime: '2024-04-25 09:35:00', status: 1 },
  { id: 6, username: 'user', action: '导出报表', module: '报表管理', ip: '192.168.1.102', createTime: '2024-04-25 10:00:00', status: 1 },
  { id: 7, username: 'test', action: '登录系统', module: '系统管理', ip: '192.168.1.103', createTime: '2024-04-25 10:30:00', status: 0 },
  { id: 8, username: 'admin', action: '查看操作日志', module: '系统管理', ip: '192.168.1.101', createTime: '2024-04-25 11:00:00', status: 1 }
])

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
  searchForm.username = ''
  searchForm.module = ''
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

function handleClear() {
  ElMessageBox.confirm('确定要清空所有操作日志吗？此操作不可恢复！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('日志已清空')
    fetchData()
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.log-management {
  .search-card {
    margin-bottom: 20px;
  }
  
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .pagination-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}
</style>