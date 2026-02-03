'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PROMPT_TEMPLATES, AI_MODELS } from '@/lib/monitoring'

interface Brand {
  id: string
  name: string
}

export default function MonitoringPage() {
  const router = useRouter()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [monitoring, setMonitoring] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedModel, setSelectedModel] = useState('gpt-3.5-turbo')
  const [selectedTemplate, setSelectedTemplate] = useState('recommend_brands')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    fetchBrands()
  }, [router])

  const fetchBrands = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/brands', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        const data = await res.json()
        setBrands(data.brands)

        // 默认选择第一个品牌
        if (data.brands.length > 0) {
          setSelectedBrand(data.brands[0].id)
        }
      }
    } catch (error) {
      console.error('获取品牌列表失败:', error)
      setError('获取品牌列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleMonitor = async () => {
    if (!selectedBrand) {
      setError('请选择品牌')
      return
    }

    setMonitoring(true)
    setError('')
    setResult(null)

    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/monitoring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          brandId: selectedBrand,
          aiModel: selectedModel,
          promptTemplate: selectedTemplate,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '监测失败')
        return
      }

      setResult(data)
    } catch (err) {
      setError('网络错误，请稍后重试')
    } finally {
      setMonitoring(false)
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-100 text-green-800'
      case 'negative':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getSentimentText = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return '正面'
      case 'negative':
        return '负面'
      default:
        return '中性'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-xl font-bold text-blue-600">
                GeoMonitor
              </Link>
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                仪表盘
              </Link>
              <Link href="/monitoring" className="text-gray-900 font-semibold">
                AI 监测
              </Link>
              <Link href="/results" className="text-gray-600 hover:text-gray-900">
                监测结果
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-6">AI 推荐监测</h1>

        {loading ? (
          <p className="text-gray-500">加载中...</p>
        ) : brands.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              <p className="mb-4">还没有添加品牌</p>
              <Link href="/brands/new">
                <Button>添加品牌</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* 监测表单 */}
            <Card>
              <CardHeader>
                <CardTitle>创建监测任务</CardTitle>
                <CardDescription>
                  选择品牌、AI 模型和问题模板，手动触发监测
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-md text-sm">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-2">选择品牌</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full h-10 px-3 border border-gray-300 rounded-md bg-white"
                  >
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">选择 AI 模型</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full h-10 px-3 border border-gray-300 rounded-md bg-white"
                  >
                    {AI_MODELS.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">选择问题模板</label>
                  <div className="space-y-3">
                    {PROMPT_TEMPLATES.map((template) => (
                      <div
                        key={template.id}
                        className={`p-4 border rounded-md cursor-pointer transition-colors ${
                          selectedTemplate === template.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedTemplate(template.id)}
                      >
                        <div className="font-medium mb-1">{template.name}</div>
                        <div className="text-sm text-gray-600">{template.template}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleMonitor}
                  disabled={monitoring}
                  className="w-full"
                  size="lg"
                >
                  {monitoring ? '监测中...' : '开始监测'}
                </Button>
              </CardContent>
            </Card>

            {/* 监测结果 */}
            {result && (
              <Card>
                <CardHeader>
                  <CardTitle>监测结果</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-md">
                      <div className="text-sm text-gray-600 mb-1">是否提及</div>
                      <div className="text-2xl font-bold">
                        {result.result.mentioned ? '✓ 是' : '✗ 否'}
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-md">
                      <div className="text-sm text-gray-600 mb-1">情感倾向</div>
                      <div className="inline-block px-3 py-1 rounded-full text-sm font-medium mt-1">
                        {getSentimentText(result.result.sentiment)}
                      </div>
                    </div>
                  </div>

                  {result.result.mentionPosition && (
                    <div className="p-4 bg-gray-50 rounded-md">
                      <div className="text-sm text-gray-600 mb-1">提及位置</div>
                      <div className="text-lg font-semibold">
                        第 {result.result.mentionPosition} 处
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-sm text-gray-600 mb-2">AI 回复内容</div>
                    <div className="p-4 bg-gray-50 rounded-md whitespace-pre-wrap">
                      {result.result.content}
                    </div>
                  </div>

                  <Link href="/results">
                    <Button variant="outline" className="w-full">
                      查看历史监测结果
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
