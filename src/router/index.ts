import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types/auth'

/** 路由 meta 扩展类型 */
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    requiresGuest?: boolean
    /** 允许访问的角色，不填则所有已登录角色均可访问 */
    roles?: UserRole[]
  }
}

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    // ── 根路径重定向（未登录 → 登录页，已登录由守卫按角色跳转） ──
    {
      path: '/',
      redirect: '/login',
    },

    // ── 游客路由 ────────────────────────────────────────
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { title: '登录', requiresGuest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterView.vue'),
      meta: { title: '注册', requiresGuest: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPasswordView.vue'),
      meta: { title: '找回密码', requiresGuest: true },
    },

    // ── 普通用户路由 ─────────────────────────────────────
    {
      path: '/user',
      name: 'user-dashboard',
      component: () => import('@/views/user/UserDashboard.vue'),
      meta: { title: '用户中心', requiresAuth: true, roles: ['USER'] },
    },

    // ── 商家路由 ─────────────────────────────────────────
    {
      path: '/merchant',
      name: 'merchant-dashboard',
      component: () => import('@/views/merchant/MerchantDashboard.vue'),
      meta: { title: '商家后台', requiresAuth: true, roles: ['MERCHANT'] },
    },

    // ── 管理员路由 ────────────────────────────────────────
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/admin/AdminDashboard.vue'),
      meta: { title: '管理控制台', requiresAuth: true, roles: ['ADMIN'] },
    },

    // ── 403 / 404 ────────────────────────────────────────
    {
      path: '/403',
      name: '403',
      component: () => import('@/views/error/Error403.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: '404',
      component: () => import('@/views/error/Error404.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()
  const loggedIn = authStore.isLoggedIn()

  // 动态设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 电商管理平台` : '电商管理平台'

  // 未登录访问需认证页面 → 跳转登录
  if (to.meta.requiresAuth && !loggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // 已登录访问游客页面 → 跳转对应角色首页
  if (to.meta.requiresGuest && loggedIn) {
    return { name: authStore.homeRouteName() }
  }

  // 已登录但角色不符 → 跳转 403
  if (to.meta.roles && loggedIn) {
    const userRole = authStore.role
    if (userRole && !to.meta.roles.includes(userRole)) {
      return { name: '403' }
    }
  }
})

export default router
