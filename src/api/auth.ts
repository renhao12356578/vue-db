import request from '@/utils/request'
import type {
  RegisterParams,
  LoginParams,
  ForgotPasswordParams,
  SendEmailCodeParams,
  AuthResponse,
  ApiResult,
} from '@/types/auth'

/**
 * 发送邮箱验证码
 * POST /auth/email/code
 */
export function sendEmailCode(params: SendEmailCodeParams): Promise<ApiResult<null>> {
  return request.post('/auth/email/code', params)
}

/**
 * 用户注册
 * POST /auth/register
 */
export function register(params: RegisterParams): Promise<ApiResult<null>> {
  return request.post('/auth/register', params)
}

/**
 * 用户登录（account 可以是用户名或邮箱）
 * POST /auth/login
 */
export function login(params: LoginParams): Promise<ApiResult<AuthResponse>> {
  return request.post('/auth/login', params)
}

/**
 * 忘记密码 - 重置密码
 * POST /auth/password/reset
 */
export function resetPassword(params: ForgotPasswordParams): Promise<ApiResult<null>> {
  return request.post('/auth/password/reset', params)
}

/**
 * 获取当前用户信息
 * GET /auth/userInfo
 */
export function getUserInfo(): Promise<ApiResult<import('@/types/auth').UserInfo>> {
  return request.get('/auth/userInfo')
}

/**
 * 退出登录
 * POST /auth/logout
 */
export function logout(): Promise<ApiResult<null>> {
  return request.post('/auth/logout')
}
