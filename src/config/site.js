// 站点运营信息与法律文案配置
// 发布前请把 contactEmail 改成你自己的邮箱：用户协议、隐私政策、举报入口都会用到。
export const SITE = {
  operatorName: '它曾来过（个人纪念站点）',
  contactEmail: '17742253474@163.com',
  responseWorkdays: 15,
  policyVersion: '2026-11-29',
}

export const reportMailto = (subject, body) =>
  `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
