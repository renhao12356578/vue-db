import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserRole } from '@/types/auth'
import { getUserInfo, logout as logoutApi } from '@/api/auth'

/** 各角色登录后跳转的首页路由 name */
export const ROLE_HOME: Record<UserRole, string> = {
  USER: 'user-dashboard',
  MERCHANT: 'merchant-dashboard',
  ADMIN: 'admin-dashboard',
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo | null>(null)

  const isLoggedIn = () => !!token.value

  const role = computed<UserRole | null>(() => userInfo.value?.role ?? null)
  const isAdmin = computed(() => role.value === 'ADMIN')
  const isMerchant = computed(() => role.value === 'MERCHANT')
  const isUser = computed(() => role.value === 'USER')

  /** 是否拥有指定角色 */
  function hasRole(r: UserRole) {
    return role.value === r
  }

  /** 登录后跳转的首页 route name */
  function homeRouteName(): string {
    return role.value ? ROLE_HOME[role.value] : 'login'
  }

  function setToken(newToken: string) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
  }

  async function fetchUserInfo() {
    try {
      const res = await getUserInfo()
      userInfo.value = res.data
    } catch {
      // ignore
    }
  }

  async function logout() {
    try {
      await logoutApi()
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
    }
  }

  return {
    token,
    userInfo,
    role,
    isAdmin,
    isMerchant,
    isUser,
    isLoggedIn,
    hasRole,
    homeRouteName,
    setToken,
    setUserInfo,
    fetchUserInfo,
    logout,
  }
})
