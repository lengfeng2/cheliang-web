<template>
  <div class="trip-register-management">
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
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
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
          <span>出车登记列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增出车
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="driverName" label="司机" width="100" />
        <el-table-column prop="purpose" label="出车目的" width="150">
          <template #default="scope">
            <el-tag type="primary" size="small">{{ scope.row.purpose }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startMileage" label="起始里程(km)" width="130" />
        <el-table-column prop="endMileage" label="结束里程(km)" width="130">
          <template #default="scope">
            {{ scope.row.endMileage || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="出车时间" width="180" />
        <el-table-column prop="endTime" label="返回时间" width="180">
          <template #default="scope">
            {{ scope.row.endTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '已完成' ? 'success' : 'primary'"
              size="small"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="250">
          <template #default="scope">
            <template v-if="scope.row.status === '进行中'">
              <el-button type="success" link @click="handleEnd(scope.row)">
                <el-icon><CircleCheck /></el-icon>
                结束出车
              </el-button>
              <el-button type="primary" link @click="handleEdit(scope.row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
            </template>
            <template v-else>
              <el-button type="info" link @click="handleView(scope.row)">
                <el-icon><View /></el-icon>
                详情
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
            <el-form-item label="车牌号" prop="plateNumber">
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
            <el-form-item label="司机" prop="driverName">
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
            <el-option label="商务洽谈" value="商务洽谈" />
            <el-option label="客户拜访" value="客户拜访" />
            <el-option label="货物运输" value="货物运输" />
            <el-option label="员工接送" value="员工接送" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起始里程(km)" prop="startMileage">
              <el-input-number v-model="form.startMileage" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出车时间" prop="startTime">
              <el-date-picker
                v-model="form.startTime"
                type="datetime"
                placeholder="选择出车时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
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
      v-model="endDialogVisible"
      title="结束出车"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border style="margin-bottom: 20px">
        <el-descriptions-item label="车牌号">{{ endForm.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="司机">{{ endForm.driverName }}</el-descriptions-item>
        <el-descriptions-item label="出车目的">{{ endForm.purpose }}</el-descriptions-item>
        <el-descriptions-item label="起始里程">{{ endForm.startMileage }} km</el-descriptions-item>
        <el-descriptions-item label="出车时间">{{ endForm.startTime }}</el-descriptions-item>
      </el-descriptions>
      <el-form label-width="120px">
        <el-form-item label="结束里程(km)">
          <el-input-number v-model="endForm.endMileage" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="返回时间">
          <el-date-picker
            v-model="endForm.endTime"
            type="datetime"
            placeholder="选择返回时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="endForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="endDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="endLoading" @click="handleEndSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="viewDialogVisible"
      title="出车详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="车牌号">{{ currentTrip.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="司机">{{ currentTrip.driverName }}</el-descriptions-item>
        <el-descriptions-item label="出车目的">
          <el-tag type="primary" size="small">{{ currentTrip.purpose }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="currentTrip.status === '已完成' ? 'success' : 'primary'"
            size="small"
          >
            {{ currentTrip.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="起始里程(km)">{{ currentTrip.startMileage }}</el-descriptions-item>
        <el-descriptions-item label="结束里程(km)">{{ currentTrip.endMileage || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出车时间">{{ currentTrip.startTime }}</el-descriptions-item>
        <el-descriptions-item label="返回时间">{{ currentTrip.endTime || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const endLoading = ref(false)
const dialogVisible = ref(false)
const endDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  plateNumber: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 20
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
  { id: 1, plateNumber: '京A10001', driverName: '张三', purpose: '商务洽谈', startMileage: '15000', endMileage: null, startTime: '2024-04-25 09:00:00', endTime: null, status: '进行中' },
  { id: 2, plateNumber: '京A10002', driverName: '李四', purpose: '货物运输', startMileage: '18000', endMileage: '18500', startTime: '2024-04-24 14:30:00', endTime: '2024-04-24 20:00:00', status: '已完成' },
  { id: 3, plateNumber: '京A10003', driverName: '王五', purpose: '客户拜访', startMileage: '8500', endMileage: '8800', startTime: '2024-04-23 10:00:00', endTime: '2024-04-23 15:00:00', status: '已完成' },
  { id: 4, plateNumber: '京A10004', driverName: '赵六', purpose: '员工接送', startMileage: '35000', endMileage: '35200', startTime: '2024-04-22 08:00:00', endTime: '2024-04-22 09:30:00', status: '已完成' }
])

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  driverName: '',
  purpose: '',
  startMileage: 0,
  startTime: '',
  remark: ''
})

const endForm = reactive({
  id: null as number | null,
  plateNumber: '',
  driverName: '',
  purpose: '',
  startMileage: '',
  startTime: '',
  endMileage: 0,
  endTime: '',
  remark: ''
})

const currentTrip = ref({
  plateNumber: '',
  driverName: '',
  purpose: '',
  startMileage: '',
  endMileage: '',
  startTime: '',
  endTime: '',
  status: ''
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
  startMileage: [
    { required: true, message: '请输入起始里程', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择出车时间', trigger: 'change' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑出车' : '新增出车')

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

function handleEnd(row: any) {
  endForm.id = row.id
  endForm.plateNumber = row.plateNumber
  endForm.driverName = row.driverName
  endForm.purpose = row.purpose
  endForm.startMileage = row.startMileage
  endForm.startTime = row.startTime
  endForm.endMileage = parseInt(row.startMileage) + 200
  endForm.endTime = ''
  endForm.remark = ''
  endDialogVisible.value = true
}

function handleView(row: any) {
  Object.assign(currentTrip.value, row)
  viewDialogVisible.value = true
}

function resetForm() {
  form.id = null
  form.plateNumber = ''
  form.driverName = ''
  form.purpose = ''
  form.startMileage = 0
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

function handleEndSubmit() {
  if (!endForm.endMileage) {
    ElMessage.warning('请输入结束里程')
    return
  }
  if (!endForm.endTime) {
    ElMessage.warning('请选择返回时间')
    return
  }
  
  endLoading.value = true
  setTimeout(() => {
    endLoading.value = false
    ElMessage.success('出车已结束')
    endDialogVisible.value = false
    fetchData()
  }, 500)
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.trip-register-management {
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