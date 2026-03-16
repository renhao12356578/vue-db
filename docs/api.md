# 电商管理平台 API 接口文档

> baseURL: `/api`  
> 所有需要登录的接口，请求头需携带 `Authorization: Bearer <token>`

---

## 认证模块 `/auth`

### 1. 发送邮箱验证码

- **接口**: `POST /auth/email/code`
- **描述**: 向指定邮箱发送验证码，用于注册或重置密码

**请求体**

| 字段  | 类型   | 必填 | 说明                                     |
| ----- | ------ | ---- | ---------------------------------------- |
| email | string | 是   | 邮箱地址                                 |
| type  | string | 是   | 使用场景：`register` 注册 / `resetPassword` 重置密码 |

**响应示例**

```json
{
  "code": 200,
  "message": "验证码发送成功",
  "data": null
}
```

---

### 2. 用户注册

- **接口**: `POST /auth/register`
- **描述**: 邮箱验证码注册新用户

**请求体**

| 字段            | 类型   | 必填 | 说明                              |
| --------------- | ------ | ---- | --------------------------------- |
| role            | string | 是   | 注册身份：`USER` 普通用户 / `MERCHANT` 商家（管理员不可自行注册） |
| username        | string | 是   | 用户名（4-20位，字母/数字/下划线） |
| email           | string | 是   | 邮箱地址                          |
| emailCode       | string | 是   | 邮箱验证码（6位数字）              |
| password        | string | 是   | 密码（8-20位，含字母和数字）       |
| confirmPassword | string | 是   | 确认密码                          |
| phone           | string | 否   | 手机号（11位）                     |

**响应示例**

```json
{
  "code": 200,
  "message": "注册成功",
  "data": null
}
```

---

### 3. 用户登录

- **接口**: `POST /auth/login`
- **描述**: 用户名 + 密码登录

**请求体**

| 字段     | 类型   | 必填 | 说明                   |
| -------- | ------ | ---- | ---------------------- |
| account  | string | 是   | 用户名 **或** 邮箱地址 |
| password | string | 是   | 密码                   |

**响应示例**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userInfo": {
      "id": 1,
      "username": "admin",
      "email": "admin@example.com",
      "phone": "13800138000",
      "avatar": "https://example.com/avatar.jpg",
      "roles": ["ADMIN"],
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  }
}
```

---

### 4. 忘记密码 - 重置密码

- **接口**: `POST /auth/password/reset`
- **描述**: 通过邮箱验证码重置密码

**请求体**

| 字段            | 类型   | 必填 | 说明                    |
| --------------- | ------ | ---- | ----------------------- |
| email           | string | 是   | 注册时使用的邮箱        |
| emailCode       | string | 是   | 邮箱验证码（6位数字）   |
| newPassword     | string | 是   | 新密码（8-20位，含字母和数字） |
| confirmPassword | string | 是   | 确认新密码              |

**响应示例**

```json
{
  "code": 200,
  "message": "密码重置成功",
  "data": null
}
```

---

### 5. 获取当前用户信息

- **接口**: `GET /auth/userInfo`
- **描述**: 获取已登录用户的信息（需要认证）
- **请求头**: `Authorization: Bearer <token>`

**响应示例**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "phone": "13800138000",
    "avatar": "https://example.com/avatar.jpg",
    "roles": ["ADMIN"],
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

---

### 6. 退出登录

- **接口**: `POST /auth/logout`
- **描述**: 退出登录，使 token 失效（需要认证）
- **请求头**: `Authorization: Bearer <token>`

**响应示例**

```json
{
  "code": 200,
  "message": "退出成功",
  "data": null
}
```

---

## 通用错误码

| code | 说明              |
| ---- | ----------------- |
| 200  | 成功              |
| 400  | 请求参数错误      |
| 401  | 未授权 / token 过期 |
| 403  | 无权限访问        |
| 404  | 资源不存在        |
| 500  | 服务器内部错误    |
