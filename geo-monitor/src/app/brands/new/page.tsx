'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function NewBrandPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    keywords: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      // 处理关键词（用逗号或空格分隔）
      const keywordsArray = formData.keywords
        .split(/[,，\s]+/)
        .filter(k => k.trim())
        .map(k => k.trim())

      const res = await fetch('/api/brands', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          keywords: keywordsArray,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '创建品牌失败')
        return
      }

      // 跳转到仪表盘
      router.push('/dashboard')
    } catch (err) {
      setError('网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="text-xl font-bold text-blue-600">
              GeoMonitor
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">返回</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>添加新品牌</CardTitle>
            <CardDescription>
              输入您的品牌信息，开始监测 AI 推荐情况
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">品牌名称 *</Label>
                <Input
                  id="name"
                  placeholder="例如：宜家优选"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">品牌描述 *</Label>
                <Textarea
                  id="description"
                  placeholder="详细描述您的品牌，包括产品特点、目标用户、品牌定位等..."
                  className="min-h-[120px]"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  minLength={10}
                />
                <p className="text-sm text-gray-500">
                  描述越详细，AI 推荐时更容易提及您的品牌
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="keywords">关键词 <span className="text-gray-400">(可选)</span></Label>
                <Input
                  id="keywords"
                  placeholder="用逗号或空格分隔，例如：家居, 优惠, 性价比"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  关键词有助于更好地识别品牌提及
                </p>
              </div>

              <div className="flex space-x-4 pt-4">
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? '创建中...' : '创建品牌'}
                </Button>
                <Link href="/dashboard" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    取消
                  </Button>
                </Link>
              </div>
            </CardContent>
          </form>
        </Card>
      </div>
    </div>
  )
}
