<template>
  <div class="login-container">
    <div class="login-form-wrap">
      <div class="login-logo">
        <el-icon class="login-logo-icon"><Shop /></el-icon>
        <span class="login-sys-name">电商管理平台</span>
      </div>

      <div class="login-form">
        <div class="login-title">找回密码</div>

        <el-steps :active="step" finish-status="success" align-center class="steps">
          <el-step title="验证邮箱" />
          <el-step title="重置密码" />
          <el-step title="完成" />
        </el-steps>

        <!-- Step 0: 验证邮箱 -->
        <el-form
          v-if="step === 0"
          ref="emailFormRef"
          :model="emailForm"
          :rules="emailRules"
          label-position="top"
          @submit.prevent="handleVerifyEmail"
        >
          <el-form-item label="注册邮箱" prop="email">
            <el-input
              v-model="emailForm.email"
              placeholder="请输入注册时使用的邮箱"
              size="large"
            >
              <template #prefix><el-icon><Message /></el-icon></template>
            </el-input>
          </el-form-item>

          <el-form-item label="邮箱验证码" prop="emailCode">
            <div class="code-row">
              <el-input
                v-model="emailForm.emailCode"
                placeholder="请输入6位验证码"
                size="large"
                maxlength="6"
              >
                <template #prefix><el-icon><Key /></el-icon></template>
              </el-input>
              <el-button
                size="large"
                :disabled="codeCooldown > 0 || !emailForm.email"
                :loading="sendingCode"
                class="code-btn"
                @click="handleSendCode"
              >
                {{ codeCooldown > 0 ? `${codeCooldown}s` : '获取验证码' }}
              </el-button>
            </div>
          </el-form-item>

          <el-button type="primary" size="large" class="login-btn" :loading="verifying" @click="handleVerifyEmail">
            下一步
          </el-button>
        </el-form>

        <!-- Step 1: 重置密码 -->
        <el-form
          v-if="step === 1"
          ref="pwdFormRef"
          :model="pwdForm"
          :rules="pwdRules"
          label-position="top"
          @submit.prevent="handleReset"
        >
          <el-form-item label="新密码" prop="newPassword">
            <el-input
              v-model="pwdForm.newPassword"
              type="password"
              placeholder="8-20位，含字母和数字"
              size="large"
              show-password
            >
              <template #prefix><el-icon><Lock /></el-icon></template>
            </el-input>
          </el-form-item>

          <el-form-item label="确认新密码" prop="confirmPassword">
            <el-input
              v-model="pwdForm.confirmPassword"
              type="password"
              placeholder="请再次输入新密码"
              size="large"
              show-password
            >
              <template #prefix><el-icon><Lock /></el-icon></template>
            </el-input>
          </el-form-item>

          <el-button type="primary" size="large" class="login-btn" :loading="submitting" @click="handleReset">
            重置密码
          </el-button>
        </el-form>

        <!-- Step 2: 完成 -->
        <div v-if="step === 2" class="result-wrap">
          <el-result
            icon="success"
            title="密码重置成功"
            sub-title="请使用新密码登录系统"
          >
            <template #extra>
              <el-button type="primary" @click="router.push('/login')">立即登录</el-button>
            </template>
          </el-result>
        </div>

        <div v-if="step < 2" class="back-row">
          <router-link to="/login" class="back-link">← 返回登录</router-link>
        </div>
      </div>

      <div class="login-footer">Copyright © 2026 电商管理平台</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Message, Key, Lock, Shop } from '@element-plus/icons-vue'
import { sendEmailCode, resetPassword } from '@/api/auth'

const router = useRouter()
const step = ref(0)
const emailFormRef = ref<FormInstance>()
const pwdFormRef = ref<FormInstance>()
const sendingCode = ref(false)
const verifying = ref(false)
const submitting = ref(false)
const codeCooldown = ref(0)
let cooldownTimer: ReturnType<typeof setInterval> | null = null

const emailForm = reactive({ email: '', emailCode: '' })
const pwdForm = reactive({ newPassword: '', confirmPassword: '' })

const emailRules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效邮箱', trigger: 'blur' },
  ],
  emailCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码为 6 位数字', trigger: 'blur' },
  ],
}

const validateConfirmPwd = (_: unknown, v: string, cb: (e?: Error) => void) => {
  v !== pwdForm.newPassword ? cb(new Error('两次输入的密码不一致')) : cb()
}

const pwdRules: FormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, max: 20, message: '长度 8-20 位', trigger: 'blur' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/, message: '必须同时包含字母和数字', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPwd, trigger: 'blur' },
  ],
}

async function handleSendCode() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.email)) {
    ElMessage.warning('请先填写正确的邮箱地址')
    return
  }
  sendingCode.value = true
  try {
    await sendEmailCode({ email: emailForm.email, type: 'resetPassword' })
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

async function handleVerifyEmail() {
  const valid = await emailFormRef.value?.validate().catch(() => false)
  if (!valid) return
  verifying.value = true
  await new Promise((r) => setTimeout(r, 200))
  verifying.value = false
  step.value = 1
}

async function handleReset() {
  const valid = await pwdFormRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await resetPassword({
      email: emailForm.email,
      emailCode: emailForm.emailCode,
      newPassword: pwdForm.newPassword,
      confirmPassword: pwdForm.confirmPassword,
    })
    step.value = 2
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
  padding: 28px 36px 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08), 0 4px 16px rgba(0, 21, 41, 0.06);
}

.login-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  text-align: center;
  margin-bottom: 20px;
}

.steps {
  margin-bottom: 24px;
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
  margin-top: 4px;
  margin-bottom: 4px;
}

.result-wrap {
  padding: 10px 0;
}

.back-row {
  text-align: center;
  margin-top: 14px;
  padding-bottom: 4px;
}

.back-link {
  font-size: 13px;
  color: #409eff;
  text-decoration: none;
}

.back-link:hover {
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

  .code-btn {
    min-width: 90px;
    font-size: 12px;
  }
}
</style>
