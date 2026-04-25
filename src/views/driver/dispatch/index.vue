<template>
  <div class="dispatch-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已取消" value="已取消" />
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
          <span>车辆调度列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增调度
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="driverName" label="司机" width="100" />
        <el-table-column prop="purpose" label="出车目的" width="150" />
        <el-table-column prop="startLocation" label="出发地点" width="150" />
        <el-table-column prop="endLocation" label="目的地点" width="150" />
        <el-table-column prop="startTime" label="出发时间" width="160" />
        <el-table-column prop="endTime" label="返回时间" width="160">
          <template #default="scope">
            {{ scope.row.endTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '进行中' ? 'primary' : scope.row.status === '已完成' ? 'success' : 'danger'"
              size="small"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="250">
          <template #default="scope">
            <template v-if="scope.row.status === '进行中'">
              <el-button type="success" link @click="handleComplete(scope.row)">
                <el-icon><CircleCheck /></el-icon>
                完成
              </el-button>
              <el-button type="warning" link @click="handleEdit(scope.row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="danger" link @click="handleCancel(scope.row)">
                <el-icon><Close /></el-icon>
                取消
              </el-button>
            </template>
            <template v-else>
              <el-button type="info" link @click="handleView(scope.row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
            </template>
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
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择车辆" prop="plateNumber">
              <el-select v-model="form.plateNumber" placeholder="请选择车辆" style="width: 100%" filterable>
                <el-option
                  v-for="vehicle in availableVehicles"
                  :key="vehicle.id"
                  :label="`${vehicle.plateNumber} (${vehicle.status})`"
                  :value="vehicle.plateNumber"
                  :disabled="vehicle.status !== '正常'"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="选择司机" prop="driverName">
              <el-select v-model="form.driverName" placeholder="请选择司机" style="width: 100%" filterable>
                <el-option
                  v-for="driver in availableDrivers"
                  :key="driver.id"
                  :label="`${driver.name} (${driver.phone})`"
                  :value="driver.name"
                  :disabled="driver.status !== '在职'"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="出车目的" prop="purpose">
          <el-select v-model="form.purpose" placeholder="请选择出车目的" style="width: 100%">
            <el-option label="商务出行" value="商务出行" />
            <el-option label="货物运输" value="货物运输" />
            <el-option label="员工接送" value="员工接送" />
            <el-option label="客户拜访" value="客户拜访" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出发地点" prop="startLocation">
              <el-input v-model="form.startLocation" placeholder="请输入出发地点" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目的地点" prop="endLocation">
              <el-input v-model="form.endLocation" placeholder="请输入目的地点" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="预计出发时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            placeholder="选择预计出发时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="viewDialogVisible"
      title="调度详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="车牌号">{{ currentDispatch.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="司机">{{ currentDispatch.driverName }}</el-descriptions-item>
        <el-descriptions-item label="出车目的">{{ currentDispatch.purpose }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="currentDispatch.status === '进行中' ? 'primary' : currentDispatch.status === '已完成' ? 'success' : 'danger'"
            size="small"
          >
            {{ currentDispatch.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="出发地点">{{ currentDispatch.startLocation }}</el-descriptions-item>
        <el-descriptions-item label="目的地点">{{ currentDispatch.endLocation }}</el-descriptions-item>
        <el-descriptions-item label="出发时间">{{ currentDispatch.startTime }}</el-descriptions-item>
        <el-descriptions-item label="返回时间">{{ currentDispatch.endTime || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 25
})

const availableVehicles = ref([
  { id: 1, plateNumber: '京A10001', status: '正常' },
  { id: 2, plateNumber: '京A10002', status: '正常' },
  { id: 3, plateNumber: '京A10003', status: '维修中' },
  { id: 4, plateNumber: '京A10004', status: '正常' },
  { id: 5, plateNumber: '京A10005', status: '停用' }
])

const availableDrivers = ref([
  { id: 1, name: '张三', phone: '13800138001', status: '在职' },
  { id: 2, name: '李四', phone: '13800138002', status: '在职' },
  { id: 3, name: '王五', phone: '13800138003', status: '休假' },
  { id: 4, name: '赵六', phone: '13800138004', status: '在职' }
])

const tableData = ref([
  { id: 1, plateNumber: '京A10001', driverName: '张三', purpose: '商务出行', startLocation: '公司总部', endLocation: '上海', startTime: '2024-04-25 09:00:00', endTime: null, status: '进行中' },
  { id: 2, plateNumber: '京A10002', driverName: '李四', purpose: '货物运输', startLocation: '仓库A', endLocation: '广州', startTime: '2024-04-24 14:30:00', endTime: '2024-04-24 20:00:00', status: '已完成' },
  { id: 3, plateNumber: '京A10003', driverName: '王五', purpose: '客户拜访', startLocation: '公司总部', endLocation: '客户点B', startTime: '2024-04-23 10:00:00', endTime: '2024-04-23 15:00:00', status: '已完成' },
  { id: 4, plateNumber: '京A10004', driverName: '赵六', purpose: '员工接送', startLocation: '机场', endLocation: '公司总部', startTime: '2024-04-22 08:00:00', endTime: '2024-04-22 09:30:00', status: '已完成' }
])

const currentDispatch = ref({
  plateNumber: '',
  driverName: '',
  purpose: '',
  startLocation: '',
  endLocation: '',
  startTime: '',
  endTime: '',
  status: ''
})

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  driverName: '',
  purpose: '',
  startLocation: '',
  endLocation: '',
  startTime: '',
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  driverName: [
    { required: true, message: '请选择司机', trigger: 'change' }
  ],
  purpose: [
    { required: true, message: '请选择出车目的', trigger: 'change' }
  ],
  startLocation: [
    { required: true, message: '请输入出发地点', trigger: 'blur' }
  ],
  endLocation: [
    { required: true, message: '请输入目的地点', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择预计出发时间', trigger: 'change' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑调度' : '新增调度')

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

function handleAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row: any) {
  isEdit.value = true
  resetForm()
  Object.assign(form, row)
  dialogVisible.value = true
}

function handleView(row: any) {
  Object.assign(currentDispatch.value, row)
  viewDialogVisible.value = true
}

function handleComplete(row: any) {
  ElMessageBox.confirm('确定要完成该次调度吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('调度已完成')
    fetchData()
  }).catch(() => {})
}

function handleCancel(row: any) {
  ElMessageBox.confirm('确定要取消该次调度吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('调度已取消')
    fetchData()
  }).catch(() => {})
}

function resetForm() {
  form.id = null
  form.plateNumber = ''
  form.driverName = ''
  form.purpose = ''
  form.startLocation = ''
  form.endLocation = ''
  form.startTime = ''
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
        dialogVisible.value = false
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
.dispatch-management {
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