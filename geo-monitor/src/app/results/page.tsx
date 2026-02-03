'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { calculateMentionRate, formatDateTime } from '@/lib/utils'

interface MonitoringResult {
  id: string
  mentioned: boolean
  mentionPosition: number | null
  content: string
  sentiment: 'positive' | 'neutral' | 'negative'
  createdAt: string
}

interface MonitoringTask {
  id: string
  brand: {
    id: string
    name: string
  }
  aiModel: string
  status: string
  createdAt: string
  completedAt: string | null
  results: MonitoringResult[]
}

export default function ResultsPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<MonitoringTask[]>([])
  const [brands, setBrands] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBrand, setSelectedBrand] = useState('')
  const [expandedTask, setExpandedTask] = useState<string | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    fetchBrands()
    fetchTasks()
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
      }
    } catch (error) {
      console.error('获取品牌列表失败:', error)
    }
  }

  const fetchTasks = async (brandId?: string) => {
    try {
      const token = localStorage.getItem('token')
      let url = '/api/monitoring/results'
      if (brandId) {
        url += `?brandId=${brandId}`
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        const data = await res.json()
        setTasks(data.tasks)
      }
    } catch (error) {
      console.error('获取监测结果失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBrandChange = (brandId: string) => {
    setSelectedBrand(brandId)
    fetchTasks(brandId || undefined)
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

  // 计算统计数据
  const stats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'COMPLETED').length,
    totalMentions: tasks.reduce((sum, task) => sum + (task.results[0]?.mentioned ? 1 : 0), 0),
    mentionRate: tasks.length > 0
      ? calculateMentionRate(tasks.map(t => ({ mentioned: t.results[0]?.mentioned || false })))
      : 0,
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
              <Link href="/monitoring" className="text-gray-600 hover:text-gray-900">
                AI 监测
              </Link>
              <Link href="/results" className="text-gray-900 font-semibold">
                监测结果
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-6">监测结果</h1>

        {loading ? (
          <p className="text-gray-500">加载中...</p>
        ) : tasks.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              <p className="mb-4">还没有监测记录</p>
              <Link href="/monitoring">
                <Button>开始第一次监测</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="py-6">
                  <div className="text-sm text-gray-600 mb-1">总监测次数</div>
                  <div className="text-3xl font-bold">{stats.totalTasks}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6">
                  <div className="text-sm text-gray-600 mb-1">完成次数</div>
                  <div className="text-3xl font-bold">{stats.completedTasks}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6">
                  <div className="text-sm text-gray-600 mb-1">提及次数</div>
                  <div className="text-3xl font-bold">{stats.totalMentions}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6">
                  <div className="text-sm text-gray-600 mb-1">提及率</div>
                  <div className="text-3xl font-bold">{stats.mentionRate}%</div>
                </CardContent>
              </Card>
            </div>

            {/* 品牌筛选 */}
            <Card>
              <CardContent className="py-4">
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium">筛选品牌：</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => handleBrandChange(e.target.value)}
                    className="h-10 px-3 border border-gray-300 rounded-md bg-white"
                  >
                    <option value="">全部品牌</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* 监测结果列表 */}
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card key={task.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{task.brand.name}</CardTitle>
                        <CardDescription>
                          {task.aiModel} · {formatDateTime(task.createdAt)}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            task.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : task.status === 'FAILED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {task.status === 'COMPLETED'
                            ? '已完成'
                            : task.status === 'FAILED'
                            ? '失败'
                            : '进行中'}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  {task.results.length > 0 && (
                    <CardContent>
                      <div className="space-y-4">
                        {task.results.map((result) => (
                          <div key={result.id} className="border-t pt-4">
                            <div className="flex items-center space-x-4 mb-3">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">是否提及：</span>
                                <span className={`font-semibold ${result.mentioned ? 'text-green-600' : 'text-red-600'}`}>
                                  {result.mentioned ? '✓ 是' : '✗ 否'}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">情感倾向：</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(result.sentiment)}`}>
                                  {getSentimentText(result.sentiment)}
                                </span>
                              </div>
                              {result.mentionPosition && (
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm text-gray-600">提及位置：</span>
                                  <span className="font-semibold">第 {result.mentionPosition} 处</span>
                                </div>
                              )}
                            </div>
                            <div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setExpandedTask(
                                    expandedTask === result.id ? null : result.id
                                  )
                                }
                              >
                                {expandedTask === result.id ? '收起内容' : '查看详细内容'}
                              </Button>
                              {expandedTask === result.id && (
                                <div className="mt-3 p-4 bg-gray-50 rounded-md whitespace-pre-wrap text-sm">
                                  {result.content}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
