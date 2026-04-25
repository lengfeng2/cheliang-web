<template>
  <div class="vehicle-base-info">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="车牌号/品牌/型号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="正常" value="正常" />
            <el-option label="维修中" value="维修中" />
            <el-option label="停用" value="停用" />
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
          <span>车辆基础信息列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增车辆
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="model" label="型号" width="100" />
        <el-table-column prop="type" label="车辆类型" width="100">
          <template #default="scope">
            <el-tag type="primary" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDate" label="购买日期" width="120" />
        <el-table-column prop="mileage" label="里程数(km)" width="120" />
        <el-table-column prop="fuelType" label="燃料类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.fuelType === '新能源' ? 'success' : 'warning'" size="small">
              {{ scope.row.fuelType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '正常' ? 'success' : scope.row.status === '维修中' ? 'warning' : 'danger'"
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
              查看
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
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="车牌号" prop="plateNumber">
              <el-input v-model="form.plateNumber" placeholder="请输入车牌号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-input v-model="form.brand" placeholder="请输入品牌" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="型号" prop="model">
              <el-input v-model="form.model" placeholder="请输入型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择车辆类型" style="width: 100%">
                <el-option label="轿车" value="轿车" />
                <el-option label="SUV" value="SUV" />
                <el-option label="MPV" value="MPV" />
                <el-option label="货车" value="货车" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="购买日期" prop="purchaseDate">
              <el-date-picker
                v-model="form.purchaseDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="里程数(km)" prop="mileage">
              <el-input-number v-model="form.mileage" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="燃料类型" prop="fuelType">
              <el-select v-model="form.fuelType" placeholder="请选择燃料类型" style="width: 100%">
                <el-option label="汽油" value="汽油" />
                <el-option label="柴油" value="柴油" />
                <el-option label="新能源" value="新能源" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="正常" value="正常" />
                <el-option label="维修中" value="维修中" />
                <el-option label="停用" value="停用" />
              </el-select>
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
      v-model="viewDialogVisible"
      title="车辆详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="车牌号">{{ currentVehicle.plateNumber }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ currentVehicle.brand }}</el-descriptions-item>
        <el-descriptions-item label="型号">{{ currentVehicle.model }}</el-descriptions-item>
        <el-descriptions-item label="车辆类型">{{ currentVehicle.type }}</el-descriptions-item>
        <el-descriptions-item label="购买日期">{{ currentVehicle.purchaseDate }}</el-descriptions-item>
        <el-descriptions-item label="里程数(km)">{{ currentVehicle.mileage }}</el-descriptions-item>
        <el-descriptions-item label="燃料类型">{{ currentVehicle.fuelType }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="currentVehicle.status === '正常' ? 'success' : currentVehicle.status === '维修中' ? 'warning' : 'danger'"
            size="small"
          >
            {{ currentVehicle.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentVehicle.createTime }}</el-descriptions-item>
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
  keyword: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 30
})

const tableData = ref([
  { id: 1, plateNumber: '京A10001', brand: '奔驰', model: 'S级', type: '轿车', purchaseDate: '2022-01-15', mileage: '15000', fuelType: '汽油', status: '正常', createTime: '2024-01-01' },
  { id: 2, plateNumber: '京A10002', brand: '宝马', model: '5系', type: '轿车', purchaseDate: '2022-03-20', mileage: '18000', fuelType: '汽油', status: '正常', createTime: '2024-01-02' },
  { id: 3, plateNumber: '京A10003', brand: '奥迪', model: 'A6', type: '轿车', purchaseDate: '2023-02-10', mileage: '8000', fuelType: '新能源', status: '维修中', createTime: '2024-01-03' },
  { id: 4, plateNumber: '京A10004', brand: '大众', model: '迈腾', type: '轿车', purchaseDate: '2021-06-15', mileage: '35000', fuelType: '汽油', status: '正常', createTime: '2024-01-04' },
  { id: 5, plateNumber: '京A10005', brand: '丰田', model: '凯美瑞', type: '轿车', purchaseDate: '2023-08-20', mileage: '5000', fuelType: '汽油', status: '停用', createTime: '2024-01-05' }
])

const currentVehicle = ref({
  plateNumber: '',
  brand: '',
  model: '',
  type: '',
  purchaseDate: '',
  mileage: '',
  fuelType: '',
  status: '',
  createTime: ''
})

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  brand: '',
  model: '',
  type: '',
  purchaseDate: '',
  mileage: 0,
  fuelType: '',
  status: '正常',
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请输入车牌号', trigger: 'blur' }
  ],
  brand: [
    { required: true, message: '请输入品牌', trigger: 'blur' }
  ],
  model: [
    { required: true, message: '请输入型号', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择车辆类型', trigger: 'change' }
  ],
  fuelType: [
    { required: true, message: '请选择燃料类型', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑车辆' : '新增车辆')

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
  searchForm.keyword = ''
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
  Object.assign(currentVehicle.value, row)
  viewDialogVisible.value = true
}

function handleDelete(row: any) {
  ElMessageBox.confirm('确定要删除该车辆信息吗？', '提示', {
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
  form.plateNumber = ''
  form.brand = ''
  form.model = ''
  form.type = ''
  form.purchaseDate = ''
  form.mileage = 0
  form.fuelType = ''
  form.status = '正常'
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
.vehicle-base-info {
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