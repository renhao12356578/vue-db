export interface RegisterParams {
  username: string
  email: string
  emailCode: string
  password: string
  confirmPassword: string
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
  roles: string[]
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
