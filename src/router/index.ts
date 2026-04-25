import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/main/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'system',
        name: 'System',
        meta: { title: '系统管理', icon: 'Setting' },
        children: [
          {
            path: 'user',
            name: 'SystemUser',
            component: () => import('@/views/system/user/index.vue'),
            meta: { title: '用户管理', icon: 'User' }
          },
          {
            path: 'role',
            name: 'SystemRole',
            component: () => import('@/views/system/role/index.vue'),
            meta: { title: '角色管理', icon: 'UserFilled' }
          },
          {
            path: 'menu',
            name: 'SystemMenu',
            component: () => import('@/views/system/menu/index.vue'),
            meta: { title: '菜单权限', icon: 'Menu' }
          },
          {
            path: 'log',
            name: 'SystemLog',
            component: () => import('@/views/system/log/index.vue'),
            meta: { title: '操作日志', icon: 'Document' }
          }
        ]
      },
      {
        path: 'vehicle',
        name: 'Vehicle',
        meta: { title: '车辆档案管理', icon: 'Van' },
        children: [
          {
            path: 'base-info',
            name: 'VehicleBaseInfo',
            component: () => import('@/views/vehicle/base-info/index.vue'),
            meta: { title: '车辆基础信息', icon: 'InfoFilled' }
          },
          {
            path: 'document-info',
            name: 'VehicleDocumentInfo',
            component: () => import('@/views/vehicle/document-info/index.vue'),
            meta: { title: '证件信息维护', icon: 'Document' }
          },
          {
            path: 'status',
            name: 'VehicleStatus',
            component: () => import('@/views/vehicle/status/index.vue'),
            meta: { title: '车辆状态维护', icon: 'Connection' }
          }
        ]
      },
      {
        path: 'driver',
        name: 'Driver',
        meta: { title: '司机人员管理', icon: 'User' },
        children: [
          {
            path: 'dispatch',
            name: 'DriverDispatch',
            component: () => import('@/views/driver/dispatch/index.vue'),
            meta: { title: '车辆调度', icon: 'Sort' }
          },
          {
            path: 'maintenance',
            name: 'DriverMaintenance',
            component: () => import('@/views/driver/maintenance/index.vue'),
            meta: { title: '维修保养记录', icon: 'Tools' }
          },
          {
            path: 'reminder',
            name: 'DriverReminder',
            component: () => import('@/views/driver/reminder/index.vue'),
            meta: { title: '年检/保险到期提醒', icon: 'Bell' }
          },
          {
            path: 'fuel-mileage',
            name: 'DriverFuelMileage',
            component: () => import('@/views/driver/fuel-mileage/index.vue'),
            meta: { title: '油耗里程统计', icon: 'DataAnalysis' }
          },
          {
            path: 'violation',
            name: 'DriverViolation',
            component: () => import('@/views/driver/violation/index.vue'),
            meta: { title: '违章记录', icon: 'Warning' }
          },
          {
            path: 'trip-register',
            name: 'DriverTripRegister',
            component: () => import('@/views/driver/trip-register/index.vue'),
            meta: { title: '出车登记', icon: 'Edit' }
          }
        ]
      },
      {
        path: 'report',
        name: 'Report',
        meta: { title: '报表管理', icon: 'Document' },
        children: [
          {
            path: 'expense',
            name: 'ReportExpense',
            component: () => import('@/views/report/expense/index.vue'),
            meta: { title: '费用报表', icon: 'Money' }
          },
          {
            path: 'import-export',
            name: 'ReportImportExport',
            component: () => import('@/views/report/import-export/index.vue'),
            meta: { title: '数据导入导出', icon: 'Upload' }
          }
        ]
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '车辆管理系统'}`
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth === false) {
    next()
  } else if (!userStore.isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router