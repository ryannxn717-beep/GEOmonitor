'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface User {
  id: string
  email: string
  name?: string
  company?: string
  plan: string
}

interface Brand {
  id: string
  name: string
  description: string
  _count: {
    monitoringTasks: number
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 检查是否登录
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    fetchUserData()
    fetchBrands()
  }, [router])

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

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
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const deleteBrand = async (brandId: string) => {
    if (!confirm('确定要删除这个品牌吗？此操作不可恢复。')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/brands/${brandId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        fetchBrands() // 重新加载品牌列表
      } else {
        alert('删除失败')
      }
    } catch (error) {
      console.error('删除品牌失败:', error)
      alert('删除失败')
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
              <Link href="/monitoring" className="text-gray-600 hover:text-gray-900">
                AI 监测
              </Link>
              <Link href="/results" className="text-gray-600 hover:text-gray-900">
                监测结果
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.email} ({user?.plan === 'FREE' ? '免费版' : user?.plan})
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                退出登录
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 欢迎卡片 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>欢迎回来，{user?.name || user?.email}！</CardTitle>
            <CardDescription>
              开始监测您的品牌在 AI 推荐中的表现
            </CardDescription>
          </CardHeader>
        </Card>

        {/* 品牌管理 */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">我的品牌</h2>
            <Link href="/brands/new">
              <Button>+ 添加品牌</Button>
            </Link>
          </div>

          {loading ? (
            <p className="text-gray-500">加载中...</p>
          ) : brands.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                <p className="mb-4">还没有添加品牌</p>
                <Link href="/brands/new">
                  <Button>添加第一个品牌</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {brands.map((brand) => (
                <Card key={brand.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{brand.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {brand.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        已监测 {brand._count.monitoringTasks} 次
                      </span>
                      <div className="space-x-2">
                        <Link href={`/brands/${brand.id}/edit`}>
                          <Button variant="outline" size="sm">
                            编辑
                          </Button>
                        </Link>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteBrand(brand.id)}
                        >
                          删除
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 快速开始 */}
        {brands.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>快速开始监测</CardTitle>
              <CardDescription>
                选择一个品牌，立即开始 AI 推荐监测
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/monitoring">
                <Button>开始监测</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
