import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取监测结果列表
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const brandId = searchParams.get('brandId')

    // 构建查询条件
    const whereClause: any = {
      userId: payload.userId,
    }

    if (brandId) {
      whereClause.brandId = brandId
    }

    // 获取监测任务和结果
    const tasks = await prisma.monitoringTask.findMany({
      where: whereClause,
      include: [
        'brand',
        'results',
      ],
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return NextResponse.json({ tasks })
  } catch (error) {
    console.error('获取监测结果错误:', error)
    return NextResponse.json(
      { error: '获取监测结果失败' },
      { status: 500 }
    )
  }
}
