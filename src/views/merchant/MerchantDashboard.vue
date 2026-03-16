<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2>商家后台</h2>
      <span class="role-tag merchant">商家</span>
    </div>
    <el-row :gutter="16">
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>在售商品</template>
          <div class="stat-num">0</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>今日订单</template>
          <div class="stat-num">0</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>待发货</template>
          <div class="stat-num">0</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>今日营收</template>
          <div class="stat-num">¥0</div>
        </el-card>
      </el-col>
    </el-row>
    <div class="placeholder">
      <el-icon><Shop /></el-icon>
      <p>欢迎，{{ authStore.userInfo?.username }}！商家功能模块开发中…</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Shop } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<style scoped>
.dashboard { padding: 24px; }
.dashboard-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.dashboard-header h2 { margin: 0; font-size: 20px; }
.role-tag { font-size: 12px; padding: 2px 10px; border-radius: 20px; }
.role-tag.merchant { background: #fdf6ec; color: #e6a23c; }
.stat-num { font-size: 32px; font-weight: 700; color: #e6a23c; text-align: center; padding: 12px 0; }
.placeholder { margin-top: 40px; text-align: center; color: #909399; font-size: 15px; }
.placeholder .el-icon { font-size: 48px; margin-bottom: 12px; }
</style>
