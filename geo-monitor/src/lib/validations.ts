import { z } from "zod"

// 注册表单验证
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少需要 6 个字符'),
  name: z.string().min(2, '姓名至少需要 2 个字符').optional(),
  company: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>

// 登录表单验证
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
})

export type LoginInput = z.infer<typeof loginSchema>

// 品牌表单验证
export const brandSchema = z.object({
  name: z.string().min(1, '品牌名称不能为空'),
  description: z.string().min(10, '品牌描述至少需要 10 个字符'),
  keywords: z.array(z.string()).optional().default([]),
})

export type BrandInput = z.infer<typeof brandSchema>

// 监测任务验证
export const monitoringTaskSchema = z.object({
  brandId: z.string().min(1, '请选择品牌'),
  aiModel: z.string().min(1, '请选择 AI 模型'),
  promptTemplate: z.string().min(1, '请选择问题模板'),
})

export type MonitoringTaskInput = z.infer<typeof monitoringTaskSchema>
