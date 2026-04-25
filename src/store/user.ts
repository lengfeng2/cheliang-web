import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, logout, getUserInfo } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<any>(null)
  const permissions = ref<string[]>([])

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

  async function loginAction(loginForm: { username: string; password: string }) {
    try {
      const res = await login(loginForm)
      token.value = res.data.token
      localStorage.setItem('token', res.data.token)
      await getUserInfoAction()
      return true
    } catch (error) {
      return false
    }
  }

  async function getUserInfoAction() {
    try {
      const res = await getUserInfo()
      userInfo.value = res.data.user
      permissions.value = res.data.permissions || []
      return true
    } catch (error) {
      return false
    }
  }

  async function logoutAction() {
    try {
      await logout()
    } finally {
      token.value = ''
      userInfo.value = null
      permissions.value = []
      localStorage.removeItem('token')
    }
  }

  function hasPermission(permission: string) {
    return permissions.value.includes(permission)
  }

  return {
    token,
    userInfo,
    permissions,
    isLoggedIn,
    loginAction,
    getUserInfoAction,
    logoutAction,
    hasPermission
  }
})