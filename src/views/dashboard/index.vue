<template>
  <div class="dashboard">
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
          <div class="stats-footer" v-if="item.trend">
            <el-icon :color="item.trend > 0 ? '#67C23A' : '#F56C6C'">
              <component :is="item.trend > 0 ? 'TrendCharts' : 'TrendCharts'" />
            </el-icon>
            <span :class="item.trend > 0 ? 'text-success' : 'text-danger'">
              {{ Math.abs(item.trend) }}%
            </span>
            <span class="text-muted">较上周</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="content-row">
      <el-col :span="16">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>月度费用统计</span>
              <el-radio-group v-model="chartType" size="small">
                <el-radio-button value="line">折线图</el-radio-button>
                <el-radio-button value="bar">柱状图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div class="chart-container" ref="chartRef"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="reminder-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>到期提醒</span>
              <el-badge :value="reminderCount" class="reminder-badge">
                <el-icon><Bell /></el-icon>
              </el-badge>
            </div>
          </template>
          <div class="reminder-list">
            <div
              v-for="item in reminders"
              :key="item.id"
              class="reminder-item"
              :class="item.status === '已过期' ? 'expired' : item.status === '即将过期' ? 'warning' : ''"
            >
              <div class="reminder-info">
                <div class="reminder-vehicle">{{ item.plateNumber }}</div>
                <div class="reminder-type">{{ item.type }}</div>
              </div>
              <div class="reminder-status">
                <el-tag :type="item.status === '已过期' ? 'danger' : item.status === '即将过期' ? 'warning' : 'success'" size="small">
                  {{ item.status }}
                </el-tag>
                <div class="reminder-days" :class="item.daysLeft < 0 ? 'text-danger' : item.daysLeft < 30 ? 'text-warning' : 'text-success'">
                  {{ item.daysLeft < 0 ? `已过期${Math.abs(item.daysLeft)}天` : item.daysLeft < 30 ? `剩余${item.daysLeft}天` : '正常' }}
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="content-row">
      <el-col :span="12">
        <el-card class="recent-card" shadow="hover">
          <template #header>
            <span>最近出车记录</span>
          </template>
          <el-table :data="recentTrips" stripe>
            <el-table-column prop="plateNumber" label="车牌号" width="120" />
            <el-table-column prop="driverName" label="司机" width="100" />
            <el-table-column prop="purpose" label="出车目的" />
            <el-table-column prop="startTime" label="出车时间" width="160" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已完成' ? 'success' : 'primary'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="recent-card" shadow="hover">
          <template #header>
            <span>最近违章记录</span>
          </template>
          <el-table :data="recentViolations" stripe>
            <el-table-column prop="plateNumber" label="车牌号" width="120" />
            <el-table-column prop="driverName" label="司机" width="100" />
            <el-table-column prop="type" label="违章类型" />
            <el-table-column prop="fine" label="罚款" width="80">
              <template #default="scope">
                ¥{{ scope.row.fine }}
              </template>
            </el-table-column>
            <el-table-column prop="points" label="扣分" width="80">
              <template #default="scope">
                {{ scope.row.points }}分
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已处理' ? 'success' : 'warning'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import * as PIXI from 'pixi.js'

const chartRef = ref<HTMLElement>()
const chartType = ref('line')

const stats = ref([
  { title: '车辆总数', value: '30', icon: 'Van', bgColor: 'rgba(64, 158, 255, 0.1)', color: '#409EFF', trend: 12 },
  { title: '司机总数', value: '20', icon: 'User', bgColor: 'rgba(103, 194, 58, 0.1)', color: '#67C23A', trend: 5 },
  { title: '本月出车次数', value: '156', icon: 'Document', bgColor: 'rgba(230, 162, 60, 0.1)', color: '#E6A23C', trend: -3 },
  { title: '本月费用', value: '¥25,800', icon: 'Money', bgColor: 'rgba(245, 108, 108, 0.1)', color: '#F56C6C', trend: 8 }
])

const reminders = ref([
  { id: 1, plateNumber: '京A10001', type: '年检', expiryDate: '2024-05-15', daysLeft: 20, status: '即将过期' },
  { id: 2, plateNumber: '京A10002', type: '保险', expiryDate: '2024-04-30', daysLeft: 5, status: '即将过期' },
  { id: 3, plateNumber: '京A10004', type: '保险', expiryDate: '2024-04-20', daysLeft: -5, status: '已过期' }
])

const reminderCount = computed(() => {
  return reminders.value.filter(r => r.status !== '正常').length
})

const recentTrips = ref([
  { plateNumber: '京A10001', driverName: '张三', purpose: '商务出行', startTime: '2024-04-25 09:00', status: '进行中' },
  { plateNumber: '京A10002', driverName: '李四', purpose: '货物运输', startTime: '2024-04-24 14:30', status: '已完成' },
  { plateNumber: '京A10003', driverName: '王五', purpose: '客户拜访', startTime: '2024-04-23 10:00', status: '已完成' }
])

const recentViolations = ref([
  { plateNumber: '京A10005', driverName: '赵六', type: '超速行驶', fine: '200', points: '3', status: '未处理' },
  { plateNumber: '京A10006', driverName: '钱七', type: '违章停车', fine: '100', points: '0', status: '已处理' }
])

let app: PIXI.Application | null = null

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
  const fuelData = [5000, 5200, 5400, 5600, 5800, 6000, 5800, 6200, 6400, 6600, 6800, 7000]
  const maintenanceData = [2000, 2100, 2200, 2300, 2400, 2500, 2400, 2600, 2700, 2800, 2900, 3000]
  
  const padding = { left: 60, right: 40, top: 40, bottom: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  
  const maxValue = Math.max(...fuelData, ...maintenanceData) * 1.2
  
  const graphics = new PIXI.Graphics()
  app.stage.addChild(graphics)
  
  graphics.lineStyle(1, 0xe0e0e0, 1)
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i
    graphics.moveTo(padding.left, y)
    graphics.lineTo(width - padding.right, y)
    
    const label = new PIXI.Text(Math.round(maxValue - (maxValue / 5) * i).toString(), {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x909399
    })
    label.x = padding.left - label.width - 10
    label.y = y - label.height / 2
    app.stage.addChild(label)
  }
  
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
  
  if (chartType.value === 'line') {
    drawLineChart(fuelData, 0x409EFF, padding, chartWidth, chartHeight, maxValue, graphics)
    drawLineChart(maintenanceData, 0x67C23A, padding, chartWidth, chartHeight, maxValue, graphics)
  } else {
    drawBarChart(fuelData, 0x409EFF, padding, chartWidth, chartHeight, maxValue, graphics, 0)
    drawBarChart(maintenanceData, 0x67C23A, padding, chartWidth, chartHeight, maxValue, graphics, 1)
  }
  
  const legendContainer = new PIXI.Container()
  
  const fuelLegend = createLegend('油费', 0x409EFF)
  legendContainer.addChild(fuelLegend)
  
  const maintenanceLegend = createLegend('维修费', 0x67C23A)
  maintenanceLegend.x = fuelLegend.width + 30
  legendContainer.addChild(maintenanceLegend)
  
  legendContainer.x = padding.left
  legendContainer.y = 15
  app.stage.addChild(legendContainer)
}

function createLegend(label: string, color: number) {
  const container = new PIXI.Container()
  
  const rect = new PIXI.Graphics()
  rect.beginFill(color)
  rect.drawRect(0, 0, 16, 12)
  rect.endFill()
  container.addChild(rect)
  
  const text = new PIXI.Text(label, {
    fontFamily: 'Arial',
    fontSize: 12,
    fill: 0x606266
  })
  text.x = 22
  text.y = 0
  container.addChild(text)
  
  return container
}

function drawLineChart(
  data: number[],
  color: number,
  padding: { left: number; right: number; top: number; bottom: number },
  chartWidth: number,
  chartHeight: number,
  maxValue: number,
  graphics: PIXI.Graphics
) {
  const points = data.map((value, i) => ({
    x: padding.left + (chartWidth / (data.length - 1)) * i,
    y: padding.top + chartHeight - (value / maxValue) * chartHeight
  }))
  
  graphics.lineStyle(3, color, 1)
  graphics.beginFill(color, 0.1)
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
}

function drawBarChart(
  data: number[],
  color: number,
  padding: { left: number; right: number; top: number; bottom: number },
  chartWidth: number,
  chartHeight: number,
  maxValue: number,
  graphics: PIXI.Graphics,
  offset: number
) {
  const barWidth = (chartWidth / (data.length - 1)) * 0.35
  const barOffset = offset === 0 ? -barWidth / 2 - 2 : barWidth / 2 + 2
  
  data.forEach((value, i) => {
    const x = padding.left + (chartWidth / (data.length - 1)) * i + barOffset
    const barHeight = (value / maxValue) * chartHeight
    const y = padding.top + chartHeight - barHeight
    
    graphics.beginFill(color, 0.8)
    graphics.drawRect(x, y, barWidth, barHeight)
    graphics.endFill()
  })
}

onMounted(() => {
  nextTick(() => {
    createChart()
  })
})
</script>

<style scoped lang="scss">
.dashboard {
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
    
    .stats-footer {
      margin-top: 15px;
      padding-top: 15px;
      border-top: 1px solid #EBEEF5;
      display: flex;
      align-items: center;
      font-size: 12px;
      
      .text-success {
        color: #67C23A;
        margin-right: 5px;
      }
      
      .text-danger {
        color: #F56C6C;
        margin-right: 5px;
      }
      
      .text-muted {
        color: #909399;
      }
    }
  }
  
  .content-row {
    margin-bottom: 20px;
  }
  
  .chart-card, .reminder-card, .recent-card {
    height: 100%;
    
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
  
  .reminder-card {
    .reminder-badge {
      margin-left: 10px;
    }
    
    .reminder-list {
      max-height: 350px;
      overflow-y: auto;
    }
    
    .reminder-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #EBEEF5;
      
      &:last-child {
        border-bottom: none;
      }
      
      &.expired {
        background-color: rgba(245, 108, 108, 0.05);
        padding-left: 8px;
        padding-right: 8px;
        margin-left: -8px;
        margin-right: -8px;
      }
      
      &.warning {
        background-color: rgba(230, 162, 60, 0.05);
        padding-left: 8px;
        padding-right: 8px;
        margin-left: -8px;
        margin-right: -8px;
      }
      
      .reminder-info {
        .reminder-vehicle {
          font-weight: 600;
          color: #303133;
        }
        
        .reminder-type {
          font-size: 12px;
          color: #909399;
          margin-top: 3px;
        }
      }
      
      .reminder-status {
        text-align: right;
        
        .reminder-days {
          font-size: 12px;
          margin-top: 5px;
          
          &.text-danger {
            color: #F56C6C;
          }
          
          &.text-warning {
            color: #E6A23C;
          }
          
          &.text-success {
            color: #67C23A;
          }
        }
      }
    }
  }
  
  .recent-card {
    .el-table {
      margin-top: 10px;
    }
  }
}
</style>