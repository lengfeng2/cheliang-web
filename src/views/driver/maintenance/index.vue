<template>
  <div class="maintenance-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="车牌号">
          <el-input
            v-model="searchForm.plateNumber"
            placeholder="请输入车牌号"
            clearable
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="常规保养" value="常规保养" />
            <el-option label="故障维修" value="故障维修" />
            <el-option label="事故修复" value="事故修复" />
            <el-option label="配件更换" value="配件更换" />
          </el-select>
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
          <span>维修保养记录列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增记录
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)" size="small">
              {{ scope.row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="cost" label="费用(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C; font-weight: bold">¥{{ scope.row.cost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="workshop" label="维修厂" width="150" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '已完成' ? 'success' : 'warning'"
              size="small"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="250">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="info" link @click="handleView(scope.row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <template v-if="scope.row.status === '进行中'">
              <el-button type="success" link @click="handleComplete(scope.row)">
                <el-icon><CircleCheck /></el-icon>
                完成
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
                  v-for="vehicle in vehicleList"
                  :key="vehicle.id"
                  :label="vehicle.plateNumber"
                  :value="vehicle.plateNumber"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="常规保养" value="常规保养" />
                <el-option label="故障维修" value="故障维修" />
                <el-option label="事故修复" value="事故修复" />
                <el-option label="配件更换" value="配件更换" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入维修/保养描述"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="费用(元)" prop="cost">
              <el-input-number v-model="form.cost" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="日期" prop="date">
              <el-date-picker
                v-model="form.date"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="维修厂" prop="workshop">
          <el-input v-model="form.workshop" placeholder="请输入维修厂名称" />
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
      title="维修保养详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="车牌号">{{ currentRecord.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="getTypeTagType(currentRecord.type)" size="small">
            {{ currentRecord.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentRecord.description }}</el-descriptions-item>
        <el-descriptions-item label="费用">
          <span style="color: #F56C6C; font-weight: bold">¥{{ currentRecord.cost }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="日期">{{ currentRecord.date }}</el-descriptions-item>
        <el-descriptions-item label="维修厂">{{ currentRecord.workshop }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="currentRecord.status === '已完成' ? 'success' : 'warning'"
            size="small"
          >
            {{ currentRecord.status }}
          </el-tag>
        </el-descriptions-item>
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
  plateNumber: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 20
})

const vehicleList = ref([
  { id: 1, plateNumber: '京A10001' },
  { id: 2, plateNumber: '京A10002' },
  { id: 3, plateNumber: '京A10003' },
  { id: 4, plateNumber: '京A10004' },
  { id: 5, plateNumber: '京A10005' }
])

const tableData = ref([
  { id: 1, plateNumber: '京A10001', type: '常规保养', description: '更换机油机滤，检查车辆各项性能', cost: '1200', date: '2024-04-10', workshop: '奔驰4S店', status: '已完成' },
  { id: 2, plateNumber: '京A10002', type: '故障维修', description: '刹车系统检修，更换刹车片', cost: '2500', date: '2024-04-15', workshop: '宝马4S店', status: '进行中' },
  { id: 3, plateNumber: '京A10003', type: '事故修复', description: '车身喷漆修复，前保险杠更换', cost: '8000', date: '2024-04-05', workshop: '维修厂A', status: '已完成' },
  { id: 4, plateNumber: '京A10004', type: '配件更换', description: '更换四条轮胎', cost: '4000', date: '2024-04-01', workshop: '快修店', status: '已完成' }
])

const currentRecord = ref({
  plateNumber: '',
  type: '',
  description: '',
  cost: '',
  date: '',
  workshop: '',
  status: ''
})

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  type: '',
  description: '',
  cost: 0,
  date: '',
  workshop: '',
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入描述', trigger: 'blur' }
  ],
  cost: [
    { required: true, message: '请输入费用', trigger: 'blur' }
  ],
  date: [
    { required: true, message: '请选择日期', trigger: 'change' }
  ],
  workshop: [
    { required: true, message: '请输入维修厂', trigger: 'blur' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑记录' : '新增记录')

function getTypeTagType(type: string) {
  const typeMap: Record<string, string> = {
    '常规保养': 'success',
    '故障维修': 'warning',
    '事故修复': 'danger',
    '配件更换': 'primary'
  }
  return typeMap[type] || 'info'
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
  searchForm.type = ''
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
  Object.assign(currentRecord.value, row)
  viewDialogVisible.value = true
}

function handleComplete(row: any) {
  ElMessageBox.confirm('确定要完成该次维修/保养吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('已完成')
    fetchData()
  }).catch(() => {})
}

function resetForm() {
  form.id = null
  form.plateNumber = ''
  form.type = ''
  form.description = ''
  form.cost = 0
  form.date = ''
  form.workshop = ''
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
.maintenance-management {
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