<template>
  <div class="import-export">
    <el-card class="card">
      <template #header>
        <span>数据导入</span>
      </template>
      
      <el-steps :active="importStep" align-center style="margin-bottom: 30px">
        <el-step title="选择文件" />
        <el-step title="预览数据" />
        <el-step title="导入完成" />
      </el-steps>
      
      <div v-if="importStep === 0" class="import-step-0">
        <el-upload
          class="upload-demo"
          drag
          :auto-upload="false"
          :on-change="handleFileChange"
          :limit="1"
          :file-list="fileList"
          accept=".xlsx,.xls,.csv"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              只能上传 xlsx/xls/csv 文件，且不超过 10MB
            </div>
          </template>
        </el-upload>
        
        <div class="upload-actions" style="margin-top: 20px; text-align: center">
          <el-button type="primary" :disabled="fileList.length === 0" @click="handlePreview">
            <el-icon><View /></el-icon>
            预览数据
          </el-button>
          <el-button @click="handleClearFile">
            <el-icon><Delete /></el-icon>
            清空
          </el-button>
        </div>
      </div>
      
      <div v-if="importStep === 1" class="import-step-1">
        <el-alert title="数据预览，请确认数据无误后点击导入" type="info" style="margin-bottom: 20px" show-icon />
        
        <el-table :data="previewData" border style="margin-bottom: 20px">
          <el-table-column prop="plateNumber" label="车牌号" width="120" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="model" label="型号" width="100" />
          <el-table-column prop="type" label="车辆类型" width="100" />
          <el-table-column prop="purchaseDate" label="购买日期" width="120" />
          <el-table-column prop="mileage" label="里程数(km)" width="120" />
          <el-table-column prop="fuelType" label="燃料类型" width="100" />
          <el-table-column prop="driverName" label="司机" width="100" />
        </el-table>
        
        <div class="preview-actions" style="text-align: center">
          <el-button type="primary" :loading="importLoading" @click="handleImport">
            <el-icon><Upload /></el-icon>
            确认导入
          </el-button>
          <el-button @click="handleBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
        </div>
      </div>
      
      <div v-if="importStep === 2" class="import-step-2">
        <el-result
          icon="success"
          title="导入成功"
          :sub-title="`成功导入 ${importResult.success} 条数据，失败 ${importResult.fail} 条`"
        >
          <template #extra>
            <el-button type="primary" @click="handleResetImport">
              <el-icon><Plus /></el-icon>
              继续导入
            </el-button>
            <el-button @click="handleDownloadTemplate">
              <el-icon><Download /></el-icon>
              下载模板
            </el-button>
          </template>
        </el-result>
      </div>
    </el-card>

    <el-card class="card" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>数据导出</span>
        </div>
      </template>
      
      <el-form :model="exportForm" label-width="120px" style="max-width: 600px">
        <el-form-item label="导出数据类型">
          <el-checkbox-group v-model="exportForm.types">
            <el-checkbox label="vehicle">车辆信息</el-checkbox>
            <el-checkbox label="driver">司机信息</el-checkbox>
            <el-checkbox label="dispatch">调度记录</el-checkbox>
            <el-checkbox label="maintenance">维修保养记录</el-checkbox>
            <el-checkbox label="violation">违章记录</el-checkbox>
            <el-checkbox label="expense">费用报表</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="exportForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportForm.format">
            <el-radio value="xlsx">Excel (.xlsx)</el-radio>
            <el-radio value="csv">CSV (.csv)</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="exportLoading" @click="handleExport">
            <el-icon><Download /></el-icon>
            开始导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="card" style="margin-top: 20px">
      <template #header>
        <span>导出历史记录</span>
      </template>
      
      <el-table :data="exportHistory" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="type" label="数据类型" width="150">
          <template #default="scope">
            <el-tag type="primary" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="format" label="格式" width="100">
          <template #default="scope">
            <el-tag type="info" size="small">{{ scope.row.format }}</el-tag>
          </template>
        </el-table-column>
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
        <el-table-column prop="createTime" label="导出时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" link v-if="scope.row.status === '已完成'" @click="handleDownload(scope.row)">
              <el-icon><Download /></el-icon>
              下载
            </el-button>
            <span v-else>处理中...</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, type UploadFile, type UploadFiles } from 'element-plus'

const importStep = ref(0)
const importLoading = ref(false)
const exportLoading = ref(false)
const fileList = ref<UploadFile[]>([])

const importResult = reactive({
  success: 0,
  fail: 0
})

const previewData = ref([
  { plateNumber: '京A20001', brand: '奔驰', model: 'E级', type: '轿车', purchaseDate: '2023-01-15', mileage: '10000', fuelType: '汽油', driverName: '张三' },
  { plateNumber: '京A20002', brand: '宝马', model: '3系', type: '轿车', purchaseDate: '2023-03-20', mileage: '8000', fuelType: '汽油', driverName: '李四' },
  { plateNumber: '京A20003', brand: '奥迪', model: 'A4', type: '轿车', purchaseDate: '2023-05-10', mileage: '5000', fuelType: '新能源', driverName: '王五' }
])

const exportForm = reactive({
  types: ['vehicle'] as string[],
  dateRange: [] as string[],
  format: 'xlsx'
})

const exportHistory = ref([
  { id: 1, type: '车辆信息', format: 'xlsx', status: '已完成', createTime: '2024-04-25 10:00:00' },
  { id: 2, type: '司机信息', format: 'csv', status: '已完成', createTime: '2024-04-24 14:30:00' },
  { id: 3, type: '费用报表', format: 'xlsx', status: '处理中', createTime: '2024-04-25 15:00:00' }
])

function handleFileChange(file: UploadFile, files: UploadFiles) {
  fileList.value = files
  ElMessage.success(`已选择文件: ${file.name}`)
}

function handleClearFile() {
  fileList.value = []
}

function handlePreview() {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }
  importStep.value = 1
}

function handleBack() {
  importStep.value = 0
}

function handleImport() {
  importLoading.value = true
  setTimeout(() => {
    importLoading.value = false
    importResult.success = 3
    importResult.fail = 0
    importStep.value = 2
    ElMessage.success('导入成功')
  }, 1500)
}

function handleResetImport() {
  importStep.value = 0
  fileList.value = []
  importResult.success = 0
  importResult.fail = 0
}

function handleDownloadTemplate() {
  ElMessage.success('模板下载中...')
}

function handleExport() {
  if (exportForm.types.length === 0) {
    ElMessage.warning('请选择导出数据类型')
    return
  }
  
  exportLoading.value = true
  setTimeout(() => {
    exportLoading.value = false
    ElMessage.success('导出成功')
    
    const typeMap: Record<string, string> = {
      vehicle: '车辆信息',
      driver: '司机信息',
      dispatch: '调度记录',
      maintenance: '维修保养记录',
      violation: '违章记录',
      expense: '费用报表'
    }
    
    const typeName = exportForm.types.map(t => typeMap[t]).join('、')
    
    exportHistory.value.unshift({
      id: exportHistory.value.length + 1,
      type: typeName,
      format: exportForm.format,
      status: '已完成',
      createTime: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\//g, '-')
    })
  }, 2000)
}

function handleDownload(row: any) {
  ElMessage.success(`正在下载: ${row.type}`)
}
</script>

<style scoped lang="scss">
.import-export {
  .card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .import-step-0 {
    .upload-demo {
      .el-upload-dragger {
        width: 100%;
      }
    }
  }
  
  .import-step-1, .import-step-2 {
    padding: 20px 0;
  }
}
</style>