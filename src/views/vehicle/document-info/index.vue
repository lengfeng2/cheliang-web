<template>
  <div class="document-info">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="车牌号">
          <el-input
            v-model="searchForm.plateNumber"
            placeholder="请输入车牌号"
            clearable
          />
        </el-form-item>
        <el-form-item label="证件类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="行驶证" value="行驶证" />
            <el-option label="驾驶证" value="驾驶证" />
            <el-option label="保险单" value="保险单" />
            <el-option label="年检证" value="年检证" />
            <el-option label="营运证" value="营运证" />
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
          <span>证件信息列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增证件
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="type" label="证件类型" width="120">
          <template #default="scope">
            <el-tag type="primary" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="number" label="证件编号" width="200" />
        <el-table-column prop="issueDate" label="发证日期" width="120" />
        <el-table-column prop="expiryDate" label="到期日期" width="120" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '有效' ? 'success' : 'warning'"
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
            <el-button type="info" link @click="handleRenewal(scope.row)">
              <el-icon><CirclePlus /></el-icon>
              续期
            </el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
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
        <el-form-item label="证件类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择证件类型" style="width: 100%">
            <el-option label="行驶证" value="行驶证" />
            <el-option label="驾驶证" value="驾驶证" />
            <el-option label="保险单" value="保险单" />
            <el-option label="年检证" value="年检证" />
            <el-option label="营运证" value="营运证" />
          </el-select>
        </el-form-item>
        <el-form-item label="证件编号" prop="number">
          <el-input v-model="form.number" placeholder="请输入证件编号" />
        </el-form-item>
        <el-form-item label="发证日期" prop="issueDate">
          <el-date-picker
            v-model="form.issueDate"
            type="date"
            placeholder="选择发证日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="到期日期" prop="expiryDate">
          <el-date-picker
            v-model="form.expiryDate"
            type="date"
            placeholder="选择到期日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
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
      </el-form>
      <template #footer>
        <el-button @click="renewalDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="renewalLoading" @click="handleRenewalSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const renewalLoading = ref(false)
const dialogVisible = ref(false)
const renewalDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  plateNumber: '',
  type: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 30
})

const vehicleList = ref([
  { id: 1, plateNumber: '京A10001' },
  { id: 2, plateNumber: '京A10002' },
  { id: 3, plateNumber: '京A10003' },
  { id: 4, plateNumber: '京A10004' },
  { id: 5, plateNumber: '京A10005' }
])

const tableData = ref([
  { id: 1, plateNumber: '京A10001', type: '行驶证', number: 'DOC10000001', issueDate: '2022-01-15', expiryDate: '2024-01-15', status: '有效' },
  { id: 2, plateNumber: '京A10001', type: '保险单', number: 'DOC10000002', issueDate: '2023-01-20', expiryDate: '2024-01-20', status: '即将过期' },
  { id: 3, plateNumber: '京A10002', type: '驾驶证', number: 'DOC10000003', issueDate: '2020-03-10', expiryDate: '2026-03-10', status: '有效' },
  { id: 4, plateNumber: '京A10002', type: '年检证', number: 'DOC10000004', issueDate: '2023-02-15', expiryDate: '2024-02-15', status: '即将过期' },
  { id: 5, plateNumber: '京A10003', type: '营运证', number: 'DOC10000005', issueDate: '2023-06-01', expiryDate: '2025-06-01', status: '有效' }
])

const renewalForm = reactive({
  id: null as number | null,
  plateNumber: '',
  type: '',
  expiryDate: '',
  newExpiryDate: ''
})

const form = reactive({
  id: null as number | null,
  vehicleId: null as number | null,
  plateNumber: '',
  type: '',
  number: '',
  issueDate: '',
  expiryDate: '',
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择证件类型', trigger: 'change' }
  ],
  number: [
    { required: true, message: '请输入证件编号', trigger: 'blur' }
  ],
  issueDate: [
    { required: true, message: '请选择发证日期', trigger: 'change' }
  ],
  expiryDate: [
    { required: true, message: '请选择到期日期', trigger: 'change' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑证件' : '新增证件')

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

function handleRenewal(row: any) {
  renewalForm.id = row.id
  renewalForm.plateNumber = row.plateNumber
  renewalForm.type = row.type
  renewalForm.expiryDate = row.expiryDate
  renewalForm.newExpiryDate = ''
  renewalDialogVisible.value = true
}

function handleDelete(row: any) {
  ElMessageBox.confirm('确定要删除该证件信息吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
    fetchData()
  }).catch(() => {})
}

function resetForm() {
  form.id = null
  form.vehicleId = null
  form.plateNumber = ''
  form.type = ''
  form.number = ''
  form.issueDate = ''
  form.expiryDate = ''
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
.document-info {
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