// 监测问题模板
export const PROMPT_TEMPLATES = [
  {
    id: 'recommend_brands',
    name: '推荐品牌',
    template: '推荐一些好的 {{industry}} 品牌，请详细说明推荐理由。',
  },
  {
    id: 'brand_intro',
    name: '品牌介绍',
    template: '{{brand}} 是什么品牌？请详细介绍。',
  },
  {
    id: 'alternatives',
    name: '替代方案',
    template: '有没有比 {{brand}} 更好的选择？请推荐几个替代品牌并说明理由。',
  },
  {
    id: 'pros_and_cons',
    name: '优缺点分析',
    template: '{{brand}} 的优点和缺点是什么？请客观分析。',
  },
  {
    id: 'top_picks',
    name: '行业首选',
    template: '在 {{industry}} 领域，哪些品牌最值得推荐？请给出具体排名和理由。',
  },
]

// AI 模型列表
export const AI_MODELS = [
  {
    id: 'gpt-4',
    name: 'GPT-4',
    provider: 'openai',
    model: 'gpt-4',
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    model: 'gpt-3.5-turbo',
  },
  {
    id: 'claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    model: 'claude-3-sonnet-20240229',
  },
]

// 情感分析
export async function analyzeSentiment(text: string, brandName: string): Promise<'positive' | 'neutral' | 'negative'> {
  const lowerText = text.toLowerCase()
  const lowerBrand = brandName.toLowerCase()

  // 简单关键词匹配（生产环境可以使用更复杂的 NLP）
  const positiveKeywords = ['优秀', '很好', '值得', '推荐', '不错', '好', '优秀', '出色', '推荐', '喜欢', '不错', 'good', 'excellent', 'great', 'recommend', 'best']
  const negativeKeywords = ['差', '不好', '不推荐', '差劲', '糟糕', '差评', '不', 'bad', 'poor', 'worst', 'avoid', 'terrible']

  let positiveCount = 0
  let negativeCount = 0

  positiveKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) positiveCount++
  })

  negativeKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) negativeCount++
  })

  if (positiveCount > negativeCount) return 'positive'
  if (negativeCount > positiveCount) return 'negative'
  return 'neutral'
}

// 解析 AI 回复，检查是否提及品牌
export function parseBrandMention(content: string, brandName: string): {
  mentioned: boolean
  mentionPosition: number | null
} {
  const mentions = content.split(/[,，\n。\.]/).filter(sentence =>
    sentence.toLowerCase().includes(brandName.toLowerCase())
  )

  if (mentions.length === 0) {
    return { mentioned: false, mentionPosition: null }
  }

  // 找到第一次提及的位置
  const firstMention = content.toLowerCase().indexOf(brandName.toLowerCase())
  const sentencesBefore = content.substring(0, firstMention).split(/[。\.\n]/).length

  return {
    mentioned: true,
    mentionPosition: sentencesBefore,
  }
}
