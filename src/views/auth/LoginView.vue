<template>
  <div class="login-container">
    <div class="login-form-wrap">
      <div class="login-logo">
        <el-icon class="login-logo-icon"><Shop /></el-icon>
        <span class="login-sys-name">电商管理平台</span>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        class="login-form"
        label-position="top"
        autocomplete="on"
        @submit.prevent="handleLogin"
      >
        <div class="login-title">账号登录</div>

        <el-form-item label="账号" prop="account">
          <el-input
            v-model="form.account"
            placeholder="用户名 / 邮箱"
            size="large"
            autocomplete="username"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            show-password
            autocomplete="current-password"
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <div class="login-options">
          <el-checkbox v-model="rememberMe">记住我</el-checkbox>
          <router-link to="/forgot-password" class="forget-link">忘记密码？</router-link>
        </div>

        <el-button
          :loading="submitting"
          type="primary"
          size="large"
          class="login-btn"
          @click="handleLogin"
        >

          <span v-if="!submitting">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
        
        <div class="login-register">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </div>
      </el-form>

      <div class="login-footer">Copyright © 2026 电商管理平台</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User, Lock, Shop } from '@element-plus/icons-vue'
import { login } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const rememberMe = ref(false)

const form = reactive({
  account: '',
  password: '',
})

const rules: FormRules = {
  account: [
    { required: true, message: '请输入用户名或邮箱', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
}

onMounted(() => {
  const saved = localStorage.getItem('rememberedAccount')
  if (saved) {
    form.account = saved
    rememberMe.value = true
  }
})

async function handleLogin() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const res = await login({ account: form.account, password: form.password })
    authStore.setToken(res.data.token)
    authStore.setUserInfo(res.data.userInfo)

    if (rememberMe.value) {
      localStorage.setItem('rememberedAccount', form.account)
    } else {
      localStorage.removeItem('rememberedAccount')
    }

    ElMessage.success('登录成功')
    // 有 redirect 参数则跳回原页面，否则按角色跳转对应首页
    const redirect = route.query.redirect as string
    if (redirect) {
      router.push(redirect)
    } else {
      router.push({ name: authStore.homeRouteName() })
    }
  } catch {
    // error handled in request interceptor
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px 16px;
  box-sizing: border-box;
  background-color: #f0f2f5;
  background-image:
    radial-gradient(circle at 10% 20%, rgba(64, 158, 255, 0.07) 0%, transparent 40%),
    radial-gradient(circle at 90% 80%, rgba(64, 158, 255, 0.05) 0%, transparent 40%);
}

.login-form-wrap {
  width: 100%;
  max-width: 400px;
}

.login-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 24px;
}

.login-logo-icon {
  font-size: 34px;
  color: #409eff;
}

.login-sys-name {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  letter-spacing: 1px;
}

.login-form {
  background: #fff;
  border-radius: 8px;
  padding: 32px 36px 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08), 0 4px 16px rgba(0, 21, 41, 0.06);
}

.login-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  text-align: center;
  margin-bottom: 24px;
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -4px 0 20px;
}

.forget-link {
  font-size: 13px;
  color: #409eff;
  text-decoration: none;
}

.forget-link:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  letter-spacing: 4px;
  font-size: 15px;
  margin-bottom: 12px;
}

.login-register {
  text-align: center;
  font-size: 13px;
  color: #909399;
  padding-bottom: 10px;
}

.login-register a {
  color: #409eff;
  text-decoration: none;
}

.login-register a:hover {
  text-decoration: underline;
}

.login-footer {
  margin-top: 18px;
  text-align: center;
  font-size: 12px;
  color: #999;
}

@media (max-width: 480px) {
  .login-form {
    padding: 24px 20px 16px;
  }

  .login-sys-name {
    font-size: 17px;
  }
}
</style>
