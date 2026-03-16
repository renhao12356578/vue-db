/** 系统角色枚举 */
export type UserRole = 'USER' | 'MERCHANT' | 'ADMIN'

/** 角色中文名映射 */
export const ROLE_LABEL: Record<UserRole, string> = {
  USER: '普通用户',
  MERCHANT: '商家',
  ADMIN: '管理员',
}

/** 注册时可选角色（管理员不可自行注册） */
export type RegisterRole = Extract<UserRole, 'USER' | 'MERCHANT'>

export interface RegisterParams {
  username: string
  email: string
  emailCode: string
  password: string
  confirmPassword: string
  role: RegisterRole
  phone?: string
}

export interface LoginParams {
  /** 用户名或邮箱 */
  account: string
  password: string
}

export interface ForgotPasswordParams {
  email: string
  emailCode: string
  newPassword: string
  confirmPassword: string
}

export interface SendEmailCodeParams {
  email: string
  type: 'register' | 'resetPassword'
}

export interface UserInfo {
  id: number
  username: string
  email: string
  phone?: string
  avatar?: string
  role: UserRole
  createdAt: string
}

export interface AuthResponse {
  token: string
  userInfo: UserInfo
}

export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
}
