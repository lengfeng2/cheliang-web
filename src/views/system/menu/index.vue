<template>
  <div class="menu-management">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>菜单列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增菜单
          </el-button>
        </div>
      </template>
      
      <el-table :data="tableData" v-loading="loading" stripe row-key="id" :tree-props="{ children: 'children' }">
        <el-table-column prop="name" label="菜单名称" width="200" />
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="scope">
            <el-icon v-if="scope.row.icon"><component :is="scope.row.icon" /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" width="200" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.type === 'menu' ? 'primary' : 'success'" size="small">
              {{ scope.row.type === 'menu' ? '菜单' : '按钮' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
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
        <el-form-item label="上级菜单" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="menuTree"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            placeholder="请选择上级菜单"
            check-strictly
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="menu">菜单</el-radio>
            <el-radio value="button">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="权限标识" prop="permission">
          <el-input v-model="form.permission" placeholder="请输入权限标识" />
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

const tableData = ref([
  {
    id: 1,
    name: '系统管理',
    icon: 'Setting',
    path: '/system',
    sort: 1,
    type: 'menu',
    status: 1,
    children: [
      { id: 3, name: '用户管理', icon: 'User', path: '/system/user', sort: 1, type: 'menu', status: 1 },
      { id: 4, name: '角色管理', icon: 'UserFilled', path: '/system/role', sort: 2, type: 'menu', status: 1 },
      { id: 5, name: '菜单权限', icon: 'Menu', path: '/system/menu', sort: 3, type: 'menu', status: 1 },
      { id: 6, name: '操作日志', icon: 'Document', path: '/system/log', sort: 4, type: 'menu', status: 1 }
    ]
  },
  {
    id: 2,
    name: '车辆档案管理',
    icon: 'Van',
    path: '/vehicle',
    sort: 2,
    type: 'menu',
    status: 1,
    children: [
      { id: 7, name: '车辆基础信息', icon: 'InfoFilled', path: '/vehicle/base-info', sort: 1, type: 'menu', status: 1 },
      { id: 8, name: '证件信息维护', icon: 'Document', path: '/vehicle/document-info', sort: 2, type: 'menu', status: 1 },
      { id: 9, name: '车辆状态维护', icon: 'Connection', path: '/vehicle/status', sort: 3, type: 'menu', status: 1 }
    ]
  }
])

const menuTree = ref([
  { id: null, name: '根菜单', children: [
    { id: 1, name: '系统管理' },
    { id: 2, name: '车辆档案管理' }
  ]}
])

const form = reactive({
  id: null as number | null,
  parentId: null as number | null,
  name: '',
  icon: '',
  path: '',
  sort: 0,
  type: 'menu',
  permission: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' }
  ],
  path: [
    { required: true, message: '请输入路由路径', trigger: 'blur' }
  ]
}

const dialogTitle = computed(() => isEdit.value ? '编辑菜单' : '新增菜单')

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

function handleDelete(row: any) {
  if (row.children && row.children.length > 0) {
    ElMessage.warning('存在子菜单，不能删除')
    return
  }
  
  ElMessageBox.confirm('确定要删除该菜单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
    fetchData()
  }).catch(() => {})
}

function handleStatusChange(row: any) {
  const statusText = row.status === 1 ? '启用' : '禁用'
  ElMessage.success(`已${statusText}该菜单`)
}

function resetForm() {
  form.id = null
  form.parentId = null
  form.name = ''
  form.icon = ''
  form.path = ''
  form.sort = 0
  form.type = 'menu'
  form.permission = ''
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
.menu-management {
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>