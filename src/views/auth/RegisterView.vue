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
        @submit.prevent="handleRegister"
      >
        <div class="login-title">注册账号</div>

        <el-form-item label="注册身份" prop="role">
          <el-radio-group v-model="form.role" size="large" class="role-group">
            <el-radio-button value="USER">
              <el-icon><User /></el-icon> 普通用户
            </el-radio-button>
            <el-radio-button value="MERCHANT">
              <el-icon><Shop /></el-icon> 商家入驻
            </el-radio-button>
          </el-radio-group>
          <div class="role-tip">
            <span v-if="form.role === 'USER'">可浏览商品、下订单、管理个人账户</span>
            <span v-else>可发布商品、管理店铺、查看订单数据</span>
          </div>
        </el-form-item>

        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="4-20位，字母/数字/下划线"
            size="large"
            clearable
          >
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="form.email"
            placeholder="请输入邮箱地址"
            size="large"
            clearable
          >
            <template #prefix><el-icon><Message /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item label="邮箱验证码" prop="emailCode">
          <div class="code-row">
            <el-input
              v-model="form.emailCode"
              placeholder="请输入6位验证码"
              size="large"
              maxlength="6"
            >
              <template #prefix><el-icon><Key /></el-icon></template>
            </el-input>
            <el-button
              size="large"
              :disabled="codeCooldown > 0 || !form.email"
              :loading="sendingCode"
              class="code-btn"
              @click="handleSendCode"
            >
              {{ codeCooldown > 0 ? `${codeCooldown}s` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="8-20位，含字母和数字"
            size="large"
            show-password
          >
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            size="large"
            show-password
          >
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="form.phone"
            placeholder="选填"
            size="large"
            maxlength="11"
            clearable
          >
            <template #prefix><el-icon><Phone /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-button
          type="primary"
          size="large"
          class="login-btn"
          :loading="submitting"
          @click="handleRegister"
        >
          <span v-if="!submitting">立 即 注 册</span>
          <span v-else>注 册 中...</span>
        </el-button>

        <div class="login-register">
          已有账号？<router-link to="/login">立即登录</router-link>
        </div>
      </el-form>

      <div class="login-footer">Copyright © 2026 电商管理平台</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User, Message, Key, Lock, Phone, Shop } from '@element-plus/icons-vue'
import { register, sendEmailCode } from '@/api/auth'
import type { RegisterRole } from '@/types/auth'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const sendingCode = ref(false)
const codeCooldown = ref(0)
let cooldownTimer: ReturnType<typeof setInterval> | null = null

const form = reactive({
  role: 'USER' as RegisterRole,
  username: '',
  email: '',
  emailCode: '',
  password: '',
  confirmPassword: '',
  phone: '',
})

const validateConfirmPwd = (_: unknown, value: string, cb: (e?: Error) => void) => {
  value !== form.password ? cb(new Error('两次输入的密码不一致')) : cb()
}

const rules: FormRules = {
  role: [
    { required: true, message: '请选择注册身份', trigger: 'change' },
  ],
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 20, message: '长度 4-20 位', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字、下划线', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效邮箱', trigger: 'blur' },
  ],
  emailCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码为 6 位数字', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 20, message: '长度 8-20 位', trigger: 'blur' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/, message: '必须同时包含字母和数字', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPwd, trigger: 'blur' },
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效手机号', trigger: 'blur' },
  ],
}

async function handleSendCode() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    ElMessage.warning('请先填写正确的邮箱地址')
    return
  }
  sendingCode.value = true
  try {
    await sendEmailCode({ email: form.email, type: 'register' })
    ElMessage.success('验证码已发送，请查收邮件')
    codeCooldown.value = 60
    cooldownTimer = setInterval(() => {
      if (--codeCooldown.value <= 0) {
        clearInterval(cooldownTimer!)
        cooldownTimer = null
      }
    }, 1000)
  } catch {
    //
  } finally {
    sendingCode.value = false
  }
}

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await register({
      role: form.role,
      username: form.username,
      email: form.email,
      emailCode: form.emailCode,
      password: form.password,
      confirmPassword: form.confirmPassword,
      phone: form.phone || undefined,
    })
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch {
    //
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
  max-width: 440px;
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
  padding: 28px 36px 16px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08), 0 4px 16px rgba(0, 21, 41, 0.06);
}

.login-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  text-align: center;
  margin-bottom: 20px;
}

.code-row {
  display: flex;
  gap: 10px;
  width: 100%;
}

.code-row .el-input {
  flex: 1;
}

.code-btn {
  white-space: nowrap;
  min-width: 108px;
}

.login-btn {
  width: 100%;
  letter-spacing: 4px;
  font-size: 15px;
  margin-bottom: 12px;
  margin-top: 4px;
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

.role-group {
  width: 100%;
}

.role-group :deep(.el-radio-button) {
  flex: 1;
}

.role-group :deep(.el-radio-button__inner) {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.role-tip {
  margin-top: 6px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

@media (max-width: 480px) {
  .login-form {
    padding: 24px 20px 12px;
  }

  .login-sys-name {
    font-size: 17px;
  }

  .code-btn {
    min-width: 90px;
    font-size: 12px;
  }
}
</style>
