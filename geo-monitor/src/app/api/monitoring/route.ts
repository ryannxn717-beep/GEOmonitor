import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { monitoringTaskSchema } from '@/lib/validations'
import { PROMPT_TEMPLATES, AI_MODELS } from '@/lib/monitoring'
import OpenAI from 'openai'

// 调用 OpenAI API
async function callOpenAI(prompt: string, model: string): Promise<string> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })

  const completion = await openai.chat.completions.create({
    model: model === 'gpt-4' ? 'gpt-4' : 'gpt-3.5-turbo',
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    max_tokens: 1000,
  })

  return completion.choices[0]?.message?.content || ''
}

// 替换模板中的变量
function replaceTemplate(template: string, brand: any, industry?: string): string {
  let prompt = template

  // 替换品牌名称
  prompt = prompt.replace(/{{brand}}/g, brand.name)

  // 替换行业（如果描述中包含行业信息）
  if (prompt.includes('{{industry}}')) {
    const industryValue = industry || extractIndustry(brand.description)
    prompt = prompt.replace(/{{industry}}/g, industryValue || '相关')
  }

  return prompt
}

// 从描述中提取行业
function extractIndustry(description: string): string | null {
  const industryKeywords = [
    '电商', '科技', '金融', '教育', '医疗', '美妆', '家居', '服饰',
    '食品', '旅游', '汽车', '房产', 'SaaS', '软件', '互联网',
    '零售', '制造', '物流', '娱乐', '传媒', '广告', '咨询',
  ]

  for (const keyword of industryKeywords) {
    if (description.includes(keyword)) {
      return keyword
    }
  }

  return null
}

// 创建并执行监测任务
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token 无效' }, { status: 401 })
    }

    const body = await request.json()
    const { brandId, aiModel, promptTemplate } = monitoringTaskSchema.parse(body)

    // 获取品牌信息
    const brand = await prisma.brand.findFirst({
      where: {
        id: brandId,
        userId: payload.userId,
      },
    })

    if (!brand) {
      return NextResponse.json(
        { error: '品牌不存在' },
        { status: 404 }
      )
    }

    // 获取问题模板
    const template = PROMPT_TEMPLATES.find(t => t.id === promptTemplate)
    if (!template) {
      return NextResponse.json(
        { error: '问题模板不存在' },
        { status: 400 }
      )
    }

    // 获取 AI 模型信息
    const modelInfo = AI_MODELS.find(m => m.id === aiModel)
    if (!modelInfo) {
      return NextResponse.json(
        { error: 'AI 模型不存在' },
        { status: 400 }
      )
    }

    // 创建监测任务
    const task = await prisma.monitoringTask.create({
      data: {
        userId: payload.userId,
        brandId,
        aiModel,
        promptTemplate: template.template,
        status: 'RUNNING',
      },
    })

    try {
      // 生成实际提示词
      const prompt = replaceTemplate(template.template, brand)

      // 调用 AI API
      let aiResponse: string
      if (modelInfo.provider === 'openai') {
        aiResponse = await callOpenAI(prompt, modelInfo.model)
      } else {
        // 目前只支持 OpenAI
        aiResponse = await callOpenAI(prompt, modelInfo.model)
      }

      // 解析结果
      const { mentioned, mentionPosition } = parseMention(aiResponse, brand.name)
      const sentiment = analyzeSentiment(aiResponse, brand.name)

      // 保存监测结果
      const result = await prisma.monitoringResult.create({
        data: {
          taskId: task.id,
          mentioned,
          mentionPosition,
          content: aiResponse,
          sentiment,
        },
      })

      // 更新任务状态
      await prisma.monitoringTask.update({
        where: { id: task.id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      })

      return NextResponse.json({
        task: {
          ...task,
          status: 'COMPLETED',
          completedAt: new Date(),
        },
        result,
      })
    } catch (aiError: any) {
      console.error('AI 调用错误:', aiError)

      // 更新任务状态为失败
      await prisma.monitoringTask.update({
        where: { id: task.id },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
        },
      })

      return NextResponse.json(
        { error: 'AI 调用失败: ' + (aiError.message || '未知错误') },
        { status: 500 }
      )
    }
  } catch (error: any) {
    console.error('创建监测任务错误:', error)
    return NextResponse.json(
      { error: '创建监测任务失败' },
      { status: 500 }
    )
  }
}

// 简单的提及解析
function parseMention(content: string, brandName: string): {
  mentioned: boolean
  mentionPosition: number | null
} {
  const lowerContent = content.toLowerCase()
  const lowerBrand = brandName.toLowerCase()

  if (!lowerContent.includes(lowerBrand)) {
    return { mentioned: false, mentionPosition: null }
  }

  // 计算提及位置（第几次提及）
  const mentionIndex = lowerContent.indexOf(lowerBrand)
  const sentences = content.substring(0, mentionIndex).split(/[。\.\n]/)
  const position = sentences.filter(s => s.trim()).length + 1

  return { mentioned: true, mentionPosition: position }
}

// 简单的情感分析
function analyzeSentiment(content: string, brandName: string): 'positive' | 'neutral' | 'negative' {
  const positiveWords = ['好', '优秀', '不错', '推荐', '值得', '优秀', '喜欢', 'good', 'excellent', 'great', 'recommend']
  const negativeWords = ['差', '不好', '不推荐', '差劲', '糟糕', 'bad', 'poor', 'avoid', 'terrible']

  const lowerContent = content.toLowerCase()
  let positiveScore = 0
  let negativeScore = 0

  positiveWords.forEach(word => {
    if (lowerContent.includes(word)) positiveScore++
  })

  negativeWords.forEach(word => {
    if (lowerContent.includes(word)) negativeScore++
  })

  if (positiveScore > negativeScore) return 'positive'
  if (negativeScore > positiveScore) return 'negative'
  return 'neutral'
}
