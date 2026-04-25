<template>
  <div class="fuel-mileage-management">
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
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="选择结束日期"
            value-format="YYYY-MM-DD"
          />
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

    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>油耗统计图表</span>
          <el-radio-group v-model="chartType" size="small">
            <el-radio-button value="line">折线图</el-radio-button>
            <el-radio-button value="bar">柱状图</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div class="chart-container" ref="chartRef"></div>
    </el-card>

    <el-card class="table-card" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>油耗里程记录列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增记录
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="plateNumber" label="车牌号" width="120" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="mileage" label="里程数(km)" width="120" />
        <el-table-column prop="fuelAmount" label="加油量(L)" width="120" />
        <el-table-column prop="fuelCost" label="油费(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C; font-weight: bold">¥{{ scope.row.fuelCost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="fuelConsumption" label="百公里油耗(L)" width="140">
          <template #default="scope">
            <el-tag :type="getFuelConsumptionTagType(scope.row.fuelConsumption)" size="small">
              {{ scope.row.fuelConsumption }} L
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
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
        label-width="120px"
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
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="里程数(km)" prop="mileage">
              <el-input-number v-model="form.mileage" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加油量(L)" prop="fuelAmount">
              <el-input-number v-model="form.fuelAmount" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="油费(元)" prop="fuelCost">
              <el-input-number v-model="form.fuelCost" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="百公里油耗(L)" prop="fuelConsumption">
              <el-input-number v-model="form.fuelConsumption" :min="0" :precision="2" style="width: 100%" />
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
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import * as PIXI from 'pixi.js'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const chartRef = ref<HTMLElement>()
const chartType = ref('line')

const stats = ref([
  { title: '总里程', value: '12,500 km', icon: 'Van', bgColor: 'rgba(64, 158, 255, 0.1)', color: '#409EFF' },
  { title: '总油耗', value: '1,250 L', icon: 'Promotion', bgColor: 'rgba(103, 194, 58, 0.1)', color: '#67C23A' },
  { title: '总油费', value: '¥10,000', icon: 'Money', bgColor: 'rgba(245, 108, 108, 0.1)', color: '#F56C6C' },
  { title: '平均油耗', value: '10 L/100km', icon: 'DataAnalysis', bgColor: 'rgba(230, 162, 60, 0.1)', color: '#E6A23C' }
])

const searchForm = reactive({
  plateNumber: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 50
})

const vehicleList = ref([
  { id: 1, plateNumber: '京A10001' },
  { id: 2, plateNumber: '京A10002' },
  { id: 3, plateNumber: '京A10003' },
  { id: 4, plateNumber: '京A10004' },
  { id: 5, plateNumber: '京A10005' }
])

const tableData = ref([
  { id: 1, plateNumber: '京A10001', date: '2024-04-25', mileage: '15000', fuelAmount: '50', fuelCost: '400', fuelConsumption: '8.5' },
  { id: 2, plateNumber: '京A10001', date: '2024-04-20', mileage: '14500', fuelAmount: '45', fuelCost: '360', fuelConsumption: '9.0' },
  { id: 3, plateNumber: '京A10002', date: '2024-04-18', mileage: '18000', fuelAmount: '55', fuelCost: '440', fuelConsumption: '10.5' },
  { id: 4, plateNumber: '京A10003', date: '2024-04-15', mileage: '8500', fuelAmount: '40', fuelCost: '320', fuelConsumption: '7.5' },
  { id: 5, plateNumber: '京A10001', date: '2024-04-10', mileage: '14000', fuelAmount: '48', fuelCost: '384', fuelConsumption: '9.6' }
])

const form = reactive({
  id: null as number | null,
  plateNumber: '',
  date: '',
  mileage: 0,
  fuelAmount: 0,
  fuelCost: 0,
  fuelConsumption: 0,
  remark: ''
})

const rules: FormRules = {
  plateNumber: [
    { required: true, message: '请选择车辆', trigger: 'change' }
  ],
  date: [
    { required: true, message: '请选择日期', trigger: 'change' }
  ],
  mileage: [
    { required: true, message: '请输入里程数', trigger: 'blur' }
  ],
  fuelAmount: [
    { required: true, message: '请输入加油量', trigger: 'blur' }
  ],
  fuelCost: [
    { required: true, message: '请输入油费', trigger: 'blur' }
  ],
  fuelConsumption: [
    { required: true, message: '请输入百公里油耗', trigger: 'blur' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑记录' : '新增记录')

let app: PIXI.Application | null = null

function getFuelConsumptionTagType(fuelConsumption: string) {
  const value = parseFloat(fuelConsumption)
  if (value <= 8) return 'success'
  if (value <= 10) return 'warning'
  return 'danger'
}

function createChart() {
  if (!chartRef.value) return
  
  if (app) {
    app.destroy(true)
  }
  
  const width = chartRef.value.clientWidth
  const height = 300
  
  app = new PIXI.Application({
    width,
    height,
    background: 0xffffff,
    antialias: true
  })
  
  chartRef.value.innerHTML = ''
  chartRef.value.appendChild(app.view as any)
  
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const fuelData = [8.5, 9.0, 8.8, 10.5, 9.5, 8.0, 7.5, 9.2, 8.8, 9.5, 10.0, 8.5]
  
  const padding = { left: 60, right: 40, top: 40, bottom: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  
  const maxValue = Math.max(...fuelData) * 1.2
  const minValue = Math.min(...fuelData) * 0.8
  
  const graphics = new PIXI.Graphics()
  app.stage.addChild(graphics)
  
  graphics.lineStyle(1, 0xe0e0e0, 1)
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i
    graphics.moveTo(padding.left, y)
    graphics.lineTo(width - padding.right, y)
    
    const value = maxValue - ((maxValue - minValue) / 5) * i
    const label = new PIXI.Text(value.toFixed(1), {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x909399
    })
    label.x = padding.left - label.width - 10
    label.y = y - label.height / 2
    app.stage.addChild(label)
  }
  
  const yAxisLabel = new PIXI.Text('百公里油耗(L)', {
    fontFamily: 'Arial',
    fontSize: 12,
    fill: 0x909399
  })
  yAxisLabel.x = 10
  yAxisLabel.y = (height - yAxisLabel.height) / 2
  yAxisLabel.rotation = -Math.PI / 2
  app.stage.addChild(yAxisLabel)
  
  months.forEach((month, i) => {
    const x = padding.left + (chartWidth / (months.length - 1)) * i
    const label = new PIXI.Text(month, {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x909399
    })
    label.x = x - label.width / 2
    label.y = height - padding.bottom + 15
    app.stage.addChild(label)
  })
  
  const points = fuelData.map((value, i) => ({
    x: padding.left + (chartWidth / (fuelData.length - 1)) * i,
    y: padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight
  }))
  
  if (chartType.value === 'line') {
    graphics.lineStyle(3, 0x409EFF, 1)
    graphics.beginFill(0x409EFF, 0.1)
    graphics.moveTo(points[0].x, padding.top + chartHeight)
    points.forEach((point, i) => {
      if (i === 0) {
        graphics.lineTo(point.x, point.y)
      } else {
        graphics.lineTo(point.x, point.y)
      }
    })
    graphics.lineTo(points[points.length - 1].x, padding.top + chartHeight)
    graphics.closePath()
    graphics.endFill()
    
    points.forEach(point => {
      graphics.beginFill(0x409EFF)
      graphics.drawCircle(point.x, point.y, 5)
      graphics.endFill()
    })
  } else {
    const barWidth = (chartWidth / fuelData.length) * 0.6
    points.forEach(point => {
      const barHeight = padding.top + chartHeight - point.y
      graphics.beginFill(0x409EFF, 0.8)
      graphics.drawRect(point.x - barWidth / 2, point.y, barWidth, barHeight)
      graphics.endFill()
    })
  }
  
  const legendContainer = new PIXI.Container()
  const rect = new PIXI.Graphics()
  rect.beginFill(0x409EFF)
  rect.drawRect(0, 0, 16, 12)
  rect.endFill()
  legendContainer.addChild(rect)
  
  const text = new PIXI.Text('百公里油耗', {
    fontFamily: 'Arial',
    fontSize: 12,
    fill: 0x606266
  })
  text.x = 22
  text.y = 0
  legendContainer.addChild(text)
  
  legendContainer.x = padding.left
  legendContainer.y = 15
  app.stage.addChild(legendContainer)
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
  searchForm.startDate = ''
  searchForm.endDate = ''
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

function handleDelete(row: any) {
  ElMessageBox.confirm('确定要删除该记录吗？', '提示', {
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
  form.date = ''
  form.mileage = 0
  form.fuelAmount = 0
  form.fuelCost = 0
  form.fuelConsumption = 0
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
  nextTick(() => {
    createChart()
  })
})
</script>

<style scoped lang="scss">
.fuel-mileage-management {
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
        font-size: 24px;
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
  
  .chart-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .chart-container {
      width: 100%;
      height: 300px;
    }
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