<template>
  <el-result icon="warning" title="403" sub-title="您没有权限访问该页面">
    <template #extra>
      <el-button type="primary" @click="router.back()">返回上一页</el-button>
    </template>
  </el-result>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>
