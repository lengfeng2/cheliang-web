<template>
  <div class="expense-report">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6" v-for="item in stats" :key="item.title">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-info">
              <div class="stats-value" style="color: #F56C6C">{{ item.value }}</div>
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
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>费用统计图表</span>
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
        <span>费用明细列表</span>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe show-summary :summary-method="getSummaries">
        <el-table-column prop="month" label="月份" width="120" />
        <el-table-column prop="fuelCost" label="油费(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.fuelCost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="maintenanceCost" label="维修费(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.maintenanceCost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="insuranceCost" label="保险费(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.insuranceCost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="otherCost" label="其他费用(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.otherCost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalCost" label="总费用(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C; font-weight: bold">¥{{ scope.row.totalCost }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <el-button type="primary" link @click="handleView(scope.row)">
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
      v-model="detailDialogVisible"
      title="费用详情"
      width="700px"
    >
      <el-descriptions :column="2" border style="margin-bottom: 20px">
        <el-descriptions-item label="月份">{{ currentReport.month }}</el-descriptions-item>
        <el-descriptions-item label="油费">¥{{ currentReport.fuelCost }}</el-descriptions-item>
        <el-descriptions-item label="维修费">¥{{ currentReport.maintenanceCost }}</el-descriptions-item>
        <el-descriptions-item label="保险费">¥{{ currentReport.insuranceCost }}</el-descriptions-item>
        <el-descriptions-item label="其他费用">¥{{ currentReport.otherCost }}</el-descriptions-item>
        <el-descriptions-item label="总费用">
          <span style="color: #F56C6C; font-weight: bold">¥{{ currentReport.totalCost }}</span>
        </el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">费用明细</el-divider>
      <el-table :data="detailList" stripe>
        <el-table-column prop="type" label="费用类型" width="150">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)" size="small">
              {{ scope.row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="amount" label="金额(元)" width="120">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="日期" width="120" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, type TableColumnCtx } from 'element-plus'
import * as PIXI from 'pixi.js'

const loading = ref(false)
const chartRef = ref<HTMLElement>()
const chartType = ref('line')
const detailDialogVisible = ref(false)

const stats = ref([
  { title: '油费总计', value: '¥78,000', icon: 'Promotion', bgColor: 'rgba(64, 158, 255, 0.1)', color: '#409EFF' },
  { title: '维修费总计', value: '¥31,800', icon: 'Tools', bgColor: 'rgba(103, 194, 58, 0.1)', color: '#67C23A' },
  { title: '保险费总计', value: '¥15,900', icon: 'Document', bgColor: 'rgba(230, 162, 60, 0.1)', color: '#E6A23C' },
  { title: '总费用', value: '¥131,100', icon: 'Money', bgColor: 'rgba(245, 108, 108, 0.1)', color: '#F56C6C' }
])

const searchForm = reactive({
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 12
})

const tableData = ref([
  { id: 1, month: '2024-01', fuelCost: '5000', maintenanceCost: '2000', insuranceCost: '1000', otherCost: '500', totalCost: '8500' },
  { id: 2, month: '2024-02', fuelCost: '5200', maintenanceCost: '2100', insuranceCost: '1050', otherCost: '530', totalCost: '8880' },
  { id: 3, month: '2024-03', fuelCost: '5400', maintenanceCost: '2200', insuranceCost: '1100', otherCost: '560', totalCost: '9260' },
  { id: 4, month: '2024-04', fuelCost: '5600', maintenanceCost: '2300', insuranceCost: '1150', otherCost: '590', totalCost: '9640' },
  { id: 5, month: '2024-05', fuelCost: '5800', maintenanceCost: '2400', insuranceCost: '1200', otherCost: '620', totalCost: '10020' },
  { id: 6, month: '2024-06', fuelCost: '6000', maintenanceCost: '2500', insuranceCost: '1250', otherCost: '650', totalCost: '10400' }
])

const currentReport = ref({
  month: '',
  fuelCost: '',
  maintenanceCost: '',
  insuranceCost: '',
  otherCost: '',
  totalCost: ''
})

const detailList = ref([
  { type: '油费', description: '京A10001 加油 50L', amount: '400', date: '2024-01-05' },
  { type: '油费', description: '京A10002 加油 45L', amount: '360', date: '2024-01-10' },
  { type: '维修费', description: '京A10003 常规保养', amount: '1200', date: '2024-01-15' },
  { type: '保险费', description: '京A10001 交强险', amount: '950', date: '2024-01-01' },
  { type: '其他费用', description: '京A10002 洗车美容', amount: '500', date: '2024-01-20' }
])

function getTypeTagType(type: string) {
  const typeMap: Record<string, string> = {
    '油费': 'primary',
    '维修费': 'warning',
    '保险费': 'success',
    '其他费用': 'info'
  }
  return typeMap[type] || 'info'
}

function getSummaries(param: { columns: TableColumnCtx[]; data: any[] }) {
  const { columns, data } = param
  const sums: string[] = []
  
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    
    const prop = column.property
    if (prop && ['fuelCost', 'maintenanceCost', 'insuranceCost', 'otherCost', 'totalCost'].includes(prop)) {
      const values = data.map(item => Number(item[prop]))
      const total = values.reduce((prev, curr) => {
        const value = Number.isNaN(curr) ? 0 : curr
        return prev + value
      }, 0)
      sums[index] = `¥${total.toLocaleString()}`
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

let app: PIXI.Application | null = null

function createChart() {
  if (!chartRef.value) return
  
  if (app) {
    app.destroy(true)
  }
  
  const width = chartRef.value.clientWidth
  const height = 350
  
  app = new PIXI.Application({
    width,
    height,
    background: 0xffffff,
    antialias: true
  })
  
  chartRef.value.innerHTML = ''
  chartRef.value.appendChild(app.view as any)
  
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const fuelData = [5000, 5200, 5400, 5600, 5800, 6000, 5800, 6200, 6400, 6600, 6800, 7000]
  const maintenanceData = [2000, 2100, 2200, 2300, 2400, 2500, 2400, 2600, 2700, 2800, 2900, 3000]
  const insuranceData = [1000, 1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450, 1500, 1550]
  
  const padding = { left: 70, right: 40, top: 50, bottom: 60 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  
  const maxValue = Math.max(...fuelData, ...maintenanceData, ...insuranceData) * 1.2
  const minValue = 0
  
  const graphics = new PIXI.Graphics()
  app.stage.addChild(graphics)
  
  graphics.lineStyle(1, 0xe0e0e0, 1)
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i
    graphics.moveTo(padding.left, y)
    graphics.lineTo(width - padding.right, y)
    
    const value = maxValue - ((maxValue - minValue) / 5) * i
    const label = new PIXI.Text(value.toLocaleString(), {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x909399
    })
    label.x = padding.left - label.width - 10
    label.y = y - label.height / 2
    app.stage.addChild(label)
  }
  
  const yAxisLabel = new PIXI.Text('费用(元)', {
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
  
  const colors = [0x409EFF, 0xE6A23C, 0x67C23A]
  const dataSets = [fuelData, maintenanceData, insuranceData]
  const labels = ['油费', '维修费', '保险费']
  
  if (chartType.value === 'line') {
    dataSets.forEach((data, dataIndex) => {
      const color = colors[dataIndex]
      const points = data.map((value, i) => ({
        x: padding.left + (chartWidth / (data.length - 1)) * i,
        y: padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight
      }))
      
      graphics.lineStyle(3, color, 1)
      graphics.beginFill(color, 0.05)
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
        graphics.beginFill(color)
        graphics.drawCircle(point.x, point.y, 5)
        graphics.endFill()
      })
    })
  } else {
    const barWidth = (chartWidth / months.length) * 0.7
    const barGap = barWidth / dataSets.length
    
    dataSets.forEach((data, dataIndex) => {
      const color = colors[dataIndex]
      data.forEach((value, i) => {
        const x = padding.left + (chartWidth / (data.length - 1)) * i - barWidth / 2 + barGap * dataIndex
        const barHeight = ((value - minValue) / (maxValue - minValue)) * chartHeight
        const y = padding.top + chartHeight - barHeight
        
        graphics.beginFill(color, 0.8)
        graphics.drawRect(x, y, barGap - 4, barHeight)
        graphics.endFill()
      })
    })
  }
  
  const legendContainer = new PIXI.Container()
  let legendX = 0
  
  labels.forEach((label, i) => {
    const color = colors[i]
    
    const rect = new PIXI.Graphics()
    rect.beginFill(color)
    rect.drawRect(legendX, 0, 16, 12)
    rect.endFill()
    legendContainer.addChild(rect)
    
    const text = new PIXI.Text(label, {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x606266
    })
    text.x = legendX + 22
    text.y = 0
    legendContainer.addChild(text)
    
    legendX += 80
  })
  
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

function handleExport() {
  ElMessage.success('导出成功')
}

function handleView(row: any) {
  Object.assign(currentReport.value, row)
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchData()
  nextTick(() => {
    createChart()
  })
})
</script>

<style scoped lang="scss">
.expense-report {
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
      height: 350px;
    }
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