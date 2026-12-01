export function mapCloudError(error) {
  const code = String(error?.code || error?.name || '')
  const message = String(error?.message || error?.details || '')
  const text = `${code} ${message}`

  // 服务端限流：由 pets_before_insert 触发器抛出，单独给出准确提示
  if (/RATE_LIMIT_EXCEEDED/i.test(text)) {
    return '10 分钟内最多创建 3 份档案，请稍后再试'
  }
  if (/NO_IDENTITY/i.test(text)) {
    return '登录状态已失效，请刷新页面重试'
  }
  // 其余数据库拒绝不再笼统归为「创建过于频繁」，避免误报
  if (/row-level security|violates|42501|409/i.test(text)) {
    return '提交没有成功，请刷新页面后重试；若一直出现，请联系站点管理员'
  }
  if (code === 'PERMISSION_DENIED' || /permission|401|403/i.test(text)) {
    return '登录状态已失效，请刷新页面重试'
  }
  if (code === 'INVALID_PARAM' || /invalid|校验/i.test(text)) {
    return '填写的内容有误，请检查后再试'
  }
  if (/network|fetch|timeout|ECONN/i.test(text)) {
    return '网络连接不稳定，请稍后重试'
  }
  if (code === 'SYS_ERR' || /system|server|500/i.test(text)) {
    return '服务暂时不可用，请稍后再试'
  }
  return message || '操作失败，请稍后重试'
}
