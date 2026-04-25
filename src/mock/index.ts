import Mock from 'mockjs'

Mock.setup({
  timeout: '200-600'
})

const users = [
  { id: 1, username: 'admin', password: '123456', name: '管理员', role: 'admin', status: 1, createTime: '2024-01-01' },
  { id: 2, username: 'user', password: '123456', name: '普通用户', role: 'user', status: 1, createTime: '2024-01-02' },
  { id: 3, username: 'test', password: '123456', name: '测试用户', role: 'user', status: 0, createTime: '2024-01-03' }
]

const roles = [
  { id: 1, name: 'admin', label: '管理员', permissions: ['user:read', 'user:write', 'user:delete', 'role:read', 'role:write', 'menu:read', 'menu:write', 'log:read', 'vehicle:read', 'vehicle:write', 'driver:read', 'driver:write', 'report:read', 'report:write'] },
  { id: 2, name: 'user', label: '普通用户', permissions: ['user:read', 'vehicle:read', 'driver:read', 'report:read'] }
]

const menus = [
  { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled', parentId: null, sort: 1 },
  { id: 2, name: '系统管理', path: '/system', icon: 'Setting', parentId: null, sort: 2 },
  { id: 3, name: '用户管理', path: '/system/user', icon: 'User', parentId: 2, sort: 1 },
  { id: 4, name: '角色管理', path: '/system/role', icon: 'UserFilled', parentId: 2, sort: 2 },
  { id: 5, name: '菜单权限', path: '/system/menu', icon: 'Menu', parentId: 2, sort: 3 },
  { id: 6, name: '操作日志', path: '/system/log', icon: 'Document', parentId: 2, sort: 4 },
  { id: 7, name: '车辆档案管理', path: '/vehicle', icon: 'Van', parentId: null, sort: 3 },
  { id: 8, name: '车辆基础信息', path: '/vehicle/base-info', icon: 'InfoFilled', parentId: 7, sort: 1 },
  { id: 9, name: '证件信息维护', path: '/vehicle/document-info', icon: 'Document', parentId: 7, sort: 2 },
  { id: 10, name: '车辆状态维护', path: '/vehicle/status', icon: 'Connection', parentId: 7, sort: 3 },
  { id: 11, name: '司机人员管理', path: '/driver', icon: 'User', parentId: null, sort: 4 },
  { id: 12, name: '车辆调度', path: '/driver/dispatch', icon: 'Sort', parentId: 11, sort: 1 },
  { id: 13, name: '维修保养记录', path: '/driver/maintenance', icon: 'Tools', parentId: 11, sort: 2 },
  { id: 14, name: '年检/保险到期提醒', path: '/driver/reminder', icon: 'Bell', parentId: 11, sort: 3 },
  { id: 15, name: '油耗里程统计', path: '/driver/fuel-mileage', icon: 'DataAnalysis', parentId: 11, sort: 4 },
  { id: 16, name: '违章记录', path: '/driver/violation', icon: 'Warning', parentId: 11, sort: 5 },
  { id: 17, name: '出车登记', path: '/driver/trip-register', icon: 'Edit', parentId: 11, sort: 6 },
  { id: 18, name: '报表管理', path: '/report', icon: 'Document', parentId: null, sort: 5 },
  { id: 19, name: '费用报表', path: '/report/expense', icon: 'Money', parentId: 18, sort: 1 },
  { id: 20, name: '数据导入导出', path: '/report/import-export', icon: 'Upload', parentId: 18, sort: 2 }
]

const logs = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  username: ['admin', 'user', 'test'][i % 3],
  action: ['登录系统', '查看用户列表', '修改车辆信息', '添加司机记录', '导出报表'][i % 5],
  module: ['系统管理', '车辆管理', '司机管理', '报表管理'][i % 4],
  ip: `192.168.1.${i % 255}`,
  createTime: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
  status: i % 10 < 8 ? 1 : 0
}))

const vehicles = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  brand: ['奔驰', '宝马', '奥迪', '大众', '丰田', '本田'][i % 6],
  model: ['S级', '5系', 'A6', '迈腾', '凯美瑞', '雅阁'][i % 6],
  type: ['轿车', 'SUV', 'MPV', '货车'][i % 4],
  purchaseDate: `202${i % 4}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  mileage: (10000 + i * 5000).toString(),
  fuelType: ['汽油', '柴油', '新能源'][i % 3],
  status: ['正常', '维修中', '停用'][i % 3],
  createTime: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`
}))

const documents = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  vehicleId: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  type: ['行驶证', '驾驶证', '保险单', '年检证', '营运证'][i % 5],
  number: `DOC${String(10000 + i).padStart(8, '0')}`,
  issueDate: `202${i % 4}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  expiryDate: `202${(i % 4) + 2}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  status: i % 5 < 3 ? '有效' : '即将过期'
}))

const drivers = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: ['张三', '李四', '王五', '赵六', '钱七', '孙八'][i % 6],
  phone: `138${String(10000000 + i).padStart(8, '0')}`,
  licenseNumber: `LIC${String(10000 + i).padStart(8, '0')}`,
  licenseType: ['A1', 'A2', 'B1', 'B2', 'C1'][i % 5],
  status: ['在职', '休假', '离职'][i % 3],
  createTime: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`
}))

const dispatchs = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  driverName: ['张三', '李四', '王五', '赵六', '钱七'][i % 5],
  purpose: ['商务出行', '货物运输', '员工接送', '客户拜访'][i % 4],
  startLocation: ['公司总部', '仓库A', '客户点B', '机场'][i % 4],
  endLocation: ['上海', '广州', '深圳', '杭州', '南京'][i % 5],
  startTime: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
  endTime: i % 2 === 0 ? `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String((i + 2) % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}` : null,
  status: i % 2 === 0 ? '已完成' : '进行中'
}))

const maintenances = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  type: ['常规保养', '故障维修', '事故修复', '配件更换'][i % 4],
  description: ['更换机油机滤', '刹车系统检修', '车身喷漆修复', '更换轮胎'][i % 4],
  cost: (1000 + i * 200).toString(),
  date: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
  workshop: ['4S店', '维修厂A', '维修厂B', '快修店'][i % 4],
  status: i % 3 < 2 ? '已完成' : '进行中'
}))

const reminders = [
  { id: 1, plateNumber: '京A10001', type: '年检', expiryDate: '2024-05-15', daysLeft: 20, status: '即将过期' },
  { id: 2, plateNumber: '京A10002', type: '保险', expiryDate: '2024-04-30', daysLeft: 5, status: '即将过期' },
  { id: 3, plateNumber: '京A10003', type: '行驶证', expiryDate: '2024-06-20', daysLeft: 56, status: '正常' },
  { id: 4, plateNumber: '京A10004', type: '保险', expiryDate: '2024-04-20', daysLeft: -5, status: '已过期' },
  { id: 5, plateNumber: '京A10005', type: '年检', expiryDate: '2024-07-10', daysLeft: 76, status: '正常' }
]

const fuelMileages = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + (i % 30)).padStart(5, '0')}`,
  date: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
  mileage: (100 + i * 50).toString(),
  fuelAmount: (10 + i * 2).toString(),
  fuelCost: (80 + i * 15).toString(),
  fuelConsumption: (8 + (i % 5)).toString()
}))

const violations = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  driverName: ['张三', '李四', '王五', '赵六', '钱七'][i % 5],
  type: ['超速行驶', '违章停车', '闯红灯', '违规变道', '不按规定让行'][i % 5],
  location: ['北京市朝阳区建国路', '北京市海淀区中关村大街', '北京市西城区西单北大街', '北京市东城区王府井大街'][i % 4],
  date: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
  fine: (100 + i * 50).toString(),
  points: (i % 6 + 1).toString(),
  status: i % 3 < 2 ? '已处理' : '未处理'
}))

const tripRegisters = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  plateNumber: `京A${String(10000 + i).padStart(5, '0')}`,
  driverName: ['张三', '李四', '王五', '赵六', '钱七'][i % 5],
  purpose: ['商务洽谈', '客户拜访', '货物运输', '员工接送'][i % 4],
  startMileage: (10000 + i * 500).toString(),
  endMileage: i % 2 === 0 ? (10000 + i * 500 + 200).toString() : null,
  startTime: `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
  endTime: i % 2 === 0 ? `2024-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')} ${String((i + 2) % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}` : null,
  status: i % 2 === 0 ? '已完成' : '进行中'
}))

const expenseReports = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  month: `2024-${String(i + 1).padStart(2, '0')}`,
  fuelCost: (5000 + i * 200).toString(),
  maintenanceCost: (2000 + i * 100).toString(),
  insuranceCost: (1000 + i * 50).toString(),
  otherCost: (500 + i * 30).toString(),
  totalCost: (8500 + i * 380).toString()
}))

Mock.mock('/api/user/login', 'post', (config: any) => {
  const body = JSON.parse(config.body)
  const user = users.find(u => u.username === body.username && u.password === body.password)
  if (user) {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock-token-' + user.id,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role
        }
      }
    }
  } else {
    return {
      code: 401,
      message: '用户名或密码错误',
      data: null
    }
  }
})

Mock.mock('/api/user/logout', 'post', () => {
  return {
    code: 200,
    message: '登出成功',
    data: null
  }
})

Mock.mock('/api/user/info', 'get', (config: any) => {
  let token = ''
  
  try {
    if (config && config.headers) {
      if (typeof config.headers === 'object') {
        token = config.headers.Authorization || config.headers.authorization || ''
      }
      if (!token && typeof config.headers.get === 'function') {
        token = config.headers.get('Authorization') || config.headers.get('authorization') || ''
      }
    }
    
    if (!token) {
      const localToken = localStorage.getItem('token')
      if (localToken) {
        token = `Bearer ${localToken}`
      }
    }
  } catch (e) {
    console.error('获取token时出错:', e)
  }
  
  if (token) {
    const tokenMatch = token.match(/mock-token-(\d+)/)
    if (tokenMatch) {
      const userId = parseInt(tokenMatch[1])
      const user = users.find(u => u.id === userId)
      if (user) {
        const role = roles.find(r => r.name === user.role)
        return {
          code: 200,
          message: '获取成功',
          data: {
            user: {
              id: user.id,
              username: user.username,
              name: user.name,
              role: user.role
            },
            permissions: role?.permissions || []
          }
        }
      }
    }
  }
  return {
    code: 401,
    message: '未登录',
    data: null
  }
})

Mock.mock(/\/api\/user\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  
  let filteredUsers = users
  if (keyword) {
    filteredUsers = users.filter(u => 
      u.username.includes(keyword) || 
      u.name.includes(keyword)
    )
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredUsers.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredUsers.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/vehicle\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status') || ''
  
  let filteredVehicles = vehicles
  if (keyword) {
    filteredVehicles = vehicles.filter(v => 
      v.plateNumber.includes(keyword) || 
      v.brand.includes(keyword) ||
      v.model.includes(keyword)
    )
  }
  if (status) {
    filteredVehicles = filteredVehicles.filter(v => v.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredVehicles.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredVehicles.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/document\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const vehicleId = url.searchParams.get('vehicleId') || ''
  const type = url.searchParams.get('type') || ''
  
  let filteredDocuments = documents
  if (vehicleId) {
    filteredDocuments = documents.filter(d => d.vehicleId === parseInt(vehicleId))
  }
  if (type) {
    filteredDocuments = filteredDocuments.filter(d => d.type === type)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredDocuments.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredDocuments.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/driver\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status') || ''
  
  let filteredDrivers = drivers
  if (keyword) {
    filteredDrivers = drivers.filter(d => 
      d.name.includes(keyword) || 
      d.phone.includes(keyword)
    )
  }
  if (status) {
    filteredDrivers = filteredDrivers.filter(d => d.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredDrivers.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredDrivers.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/dispatch\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  
  let filteredDispatchs = dispatchs
  if (status) {
    filteredDispatchs = dispatchs.filter(d => d.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredDispatchs.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredDispatchs.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/maintenance\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  const type = url.searchParams.get('type') || ''
  
  let filteredMaintenances = maintenances
  if (status) {
    filteredMaintenances = maintenances.filter(m => m.status === status)
  }
  if (type) {
    filteredMaintenances = filteredMaintenances.filter(m => m.type === type)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredMaintenances.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredMaintenances.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/reminder\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  
  let filteredReminders = reminders
  if (status) {
    filteredReminders = reminders.filter(r => r.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredReminders.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredReminders.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/fuel-mileage\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const plateNumber = url.searchParams.get('plateNumber') || ''
  
  let filteredFuelMileages = fuelMileages
  if (plateNumber) {
    filteredFuelMileages = fuelMileages.filter(f => f.plateNumber.includes(plateNumber))
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredFuelMileages.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredFuelMileages.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/violation\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  
  let filteredViolations = violations
  if (status) {
    filteredViolations = violations.filter(v => v.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredViolations.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredViolations.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/trip-register\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  
  let filteredTripRegisters = tripRegisters
  if (status) {
    filteredTripRegisters = tripRegisters.filter(t => t.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredTripRegisters.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredTripRegisters.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/expense-report\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = expenseReports.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: expenseReports.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/log\/list/, 'get', (config: any) => {
  const url = new URL(config.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const username = url.searchParams.get('username') || ''
  
  let filteredLogs = logs
  if (username) {
    filteredLogs = logs.filter(l => l.username.includes(username))
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const pageData = filteredLogs.slice(start, end)
  
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: pageData,
      total: filteredLogs.length,
      page,
      pageSize
    }
  }
})

Mock.mock(/\/api\/role\/list/, 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: roles
  }
})

Mock.mock(/\/api\/menu\/list/, 'get', () => {
  return {
    code: 200,
    message: '获取成功',
    data: menus
  }
})