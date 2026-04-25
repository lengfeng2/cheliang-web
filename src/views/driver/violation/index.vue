<template>
  <div class="violation-management">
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
            <el-option label="未处理" value="未处理" />
            <el-option label="已处理" value="已处理" />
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
          <span>违章记录列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增记录
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="driverName" label="司机" width="100" />
        <el-table-column prop="type" label="违章类型" width="180">
          <template #default="scope">
            <el-tag type="danger" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="违章地点" min-width="200" />
        <el-table-column prop="date" label="违章时间" width="180" />
        <el-table-column prop="fine" label="罚款(元)" width="100">
          <template #default="scope">
            <span style="color: #F56C6C; font-weight: bold">¥{{ scope.row.fine }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="扣分" width="80">
          <template #default="scope">
            <el-tag type="warning" size="small">{{ scope.row.points }}分</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '已处理' ? 'success' : 'warning'"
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
            <template v-if="scope.row.status === '未处理'">
              <el-button type="success" link @click="handleProcess(scope.row)">
                <el-icon><CircleCheck /></el-icon>
                处理
              </el-button>
            </template>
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
            <el-form-item label="司机" prop="driverName">
              <el-select v-model="form.driverName" placeholder="请选择司机" style="width: 100%" filterable>
                <el-option
                  v-for="driver in driverList"
                  :key="driver.id"
                  :label="driver.name"
                  :value="driver.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="违章类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择违章类型" style="width: 100%">
            <el-option label="超速行驶" value="超速行驶" />
            <el-option label="违章停车" value="违章停车" />
            <el-option label="闯红灯" value="闯红灯" />
            <el-option label="违规变道" value="违规变道" />
            <el-option label="不按规定让行" value="不按规定让行" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="违章地点" prop="location">
          <el-input v-model="form.location" placeholder="请输入违章地点" />
        </el-form-item>
        <el-form-item label="违章时间" prop="date">
          <el-date-picker
            v-model="form.date"
            type="datetime"
            placeholder="选择违章时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="罚款(元)" prop="fine">
              <el-input-number v-model="form.fine" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="扣分" prop="points">
              <el-input-number v-model="form.points" :min="0" :max="12" style="width: 100%" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  plateNumber: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 15
})

const vehicleList = ref([
  { id: 1, plateNumber: '京A10001' },
  { id: 2, plateNumber: '京A10002' },
  { id: 3, plateNumber: '京A10003' },
  { id: 4, plateNumber: '京A10004' },
  { id: 5, plateNumber: '京A10005' }
])

const driverList = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const tableData = ref([
  { id: 1, plateNumber: '京A10001', driverName: '张三', type: '超速行驶', location: '北京市朝阳区建国路', date: '2024-04-20 14:30:00', fine: '200', points: '3', status: '未处理' },
  { id: 2, plateNumber: '京A10002', driverName: '李四', type: '违章停车', location: '北京市海淀区中关村大街', date: '2024-04-18 10:00:00', fine: '100', points: '0', status: '已处理' },
  { id: 3, plateNumber: '京A10003', driverName: '王五', type: '闯红灯', location: '北京市西城区西单北大街', date: '2024-04-15 08:30:00', fine: '200', points: '6', status: '未处理' },
  { id: 4, plateNumber: '京A10004', driverName: '赵六', type: '违规变道', location: '北京市东城区王府井大街', date: '2024-04-10 16:00:00', fine: '100', points: '3', status: '已处理' },
  { id: 5, plateNumber: '京A10005', driverName: '钱七', type: '不按规定让行', location: '北京市朝阳区三里屯路', date: '2024-04-05 12:00:00', fine: '100', points: '3', status: '未处理' }
])

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  driverName: '',
  type: '',
  location: '',
  date: '',
  fine: 0,
  points: 0,
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  driverName: [
    { required: true, message: '请选择司机', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择违章类型', trigger: 'change' }
  ],
  location: [
    { required: true, message: '请输入违章地点', trigger: 'blur' }
  ],
  date: [
    { required: true, message: '请选择违章时间', trigger: 'change' }
  ],
  fine: [
    { required: true, message: '请输入罚款金额', trigger: 'blur' }
  ],
  points: [
    { required: true, message: '请输入扣分数', trigger: 'blur' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑记录' : '新增记录')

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

function handleProcess(row: any) {
  ElMessageBox.confirm('确定要标记该违章为已处理吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('已处理')
    fetchData()
  }).catch(() => {})
}

function handleDelete(row: any) {
  ElMessageBox.confirm('确定要删除该违章记录吗？', '提示', {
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
  form.driverName = ''
  form.type = ''
  form.location = ''
  form.date = ''
  form.fine = 0
  form.points = 0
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
.violation-management {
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