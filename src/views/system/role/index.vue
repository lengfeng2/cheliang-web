<template>
  <div class="role-management">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>角色列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增角色
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色标识" width="150" />
        <el-table-column prop="label" label="角色名称" width="150" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" fixed="right" width="300">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="success" link @click="handlePermission(scope.row)">
              <el-icon><Menu /></el-icon>
              权限配置
            </el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="角色标识" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色标识" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="角色名称" prop="label">
          <el-input v-model="form.label" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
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
      v-model="permissionDialogVisible"
      title="权限配置"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-tree
        ref="treeRef"
        :data="permissionTree"
        :props="treeProps"
        show-checkbox
        node-key="id"
        default-expand-all
        :default-checked-keys="checkedPermissions"
        class="permission-tree"
      />
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="permissionLoading" @click="handlePermissionSubmit">
          保存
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
const permissionLoading = ref(false)
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const treeRef = ref()

const tableData = ref([
  { id: 1, name: 'admin', label: '管理员', description: '系统管理员，拥有所有权限' },
  { id: 2, name: 'user', label: '普通用户', description: '普通用户，拥有基础权限' }
])

const form = reactive({
  id: null as number | null,
  name: '',
  label: '',
  description: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入角色标识', trigger: 'blur' }
  ],
  label: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ]
}

const permissionTree = ref([
  {
    id: 1,
    label: '系统管理',
    children: [
      { id: 11, label: '用户管理' },
      { id: 12, label: '角色管理' },
      { id: 13, label: '菜单权限' },
      { id: 14, label: '操作日志' }
    ]
  },
  {
    id: 2,
    label: '车辆档案管理',
    children: [
      { id: 21, label: '车辆基础信息' },
      { id: 22, label: '证件信息维护' },
      { id: 23, label: '车辆状态维护' }
    ]
  },
  {
    id: 3,
    label: '司机人员管理',
    children: [
      { id: 31, label: '车辆调度' },
      { id: 32, label: '维修保养记录' },
      { id: 33, label: '年检/保险到期提醒' },
      { id: 34, label: '油耗里程统计' },
      { id: 35, label: '违章记录' },
      { id: 36, label: '出车登记' }
    ]
  },
  {
    id: 4,
    label: '报表管理',
    children: [
      { id: 41, label: '费用报表' },
      { id: 42, label: '数据导入导出' }
    ]
  }
])

const treeProps = {
  children: 'children',
  label: 'label'
}

const checkedPermissions = ref<number[]>([])
const currentRole = ref<any>(null)

const dialogTitle = computed(() => isEdit.value ? '编辑角色' : '新增角色')

async function fetchData() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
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

function handlePermission(row: any) {
  currentRole.value = row
  checkedPermissions.value = [1, 11, 12, 13, 14, 2, 21, 22, 23, 3, 31, 32, 33, 34, 35, 36, 4, 41, 42]
  permissionDialogVisible.value = true
}

function handleDelete(row: any) {
  if (row.name === 'admin') {
    ElMessage.warning('管理员角色不能删除')
    return
  }
  
  ElMessageBox.confirm('确定要删除该角色吗？', '提示', {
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
  form.name = ''
  form.label = ''
  form.description = ''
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

function handlePermissionSubmit() {
  permissionLoading.value = true
  setTimeout(() => {
    permissionLoading.value = false
    ElMessage.success('权限配置成功')
    permissionDialogVisible.value = false
  }, 500)
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.role-management {
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .permission-tree {
    max-height: 500px;
    overflow-y: auto;
  }
}
</style>