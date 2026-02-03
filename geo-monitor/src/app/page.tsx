import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* 导航栏 */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-2xl font-bold text-blue-600">GeoMonitor</div>
            <div className="flex space-x-4">
              <Link href="/login">
                <Button variant="ghost">登录</Button>
              </Link>
              <Link href="/register">
                <Button>注册</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero 区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            监测 AI 推荐中的品牌表现
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            GeoMonitor 帮助品牌方了解和优化 AI 模型（如 ChatGPT、Claude）对其品牌的推荐情况
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" className="px-8">
                免费开始使用
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="px-8">
                立即登录
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 功能介绍 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">核心功能</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>多模型监测</CardTitle>
              <CardDescription>
                支持 OpenAI、Claude 等多个 AI 模型的推荐监测
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                监测您的品牌在不同 AI 模型中的推荐情况，全面了解品牌表现
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>智能分析</CardTitle>
              <CardDescription>
                自动分析推荐内容和情感倾向
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                通过自然语言处理技术，分析 AI 回复中的情感倾向，了解品牌口碑
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>数据洞察</CardTitle>
              <CardDescription>
                可视化展示监测结果和统计数据
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                通过图表和统计数据，直观展示品牌提及率、情感分布等关键指标
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 使用场景 */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">适用场景</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>品牌方</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>了解品牌在 AI 推荐中的表现</li>
                  <li>优化品牌描述以提升提及率</li>
                  <li>监控竞品的 AI 推荐表现</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>电商卖家</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>监测产品在 AI 中的推荐情况</li>
                  <li>优化产品描述提升曝光</li>
                  <li>了解用户在 AI 中的搜索偏好</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SaaS 创业者</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>优化产品描述提升被推荐率</li>
                  <li>了解 AI 如何评价您的产品</li>
                  <li>发现产品改进的机会点</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>市场/品牌专员</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>生成 AI 推荐数据报告</li>
                  <li>竞品对比分析</li>
                  <li>制定品牌优化策略</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Card className="bg-blue-600 text-white border-none">
          <CardContent className="py-12 text-center">
            <h2 className="text-3xl font-bold mb-4">开始优化您的 AI 推荐表现</h2>
            <p className="text-blue-100 mb-6 text-lg">
              注册即可免费监测 1 个品牌，立即开始
            </p>
            <Link href="/register">
              <Button size="lg" variant="secondary" className="px-8">
                免费注册
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* 页脚 */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600">
          <p>&copy; 2026 GeoMonitor. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
