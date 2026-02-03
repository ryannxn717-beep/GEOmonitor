import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { brandSchema } from '@/lib/validations'

// 获取用户的所有品牌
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

    // 获取品牌列表
    const brands = await prisma.brand.findMany({
      where: { userId: payload.userId },
      include: {
        _count: {
          select: {
            monitoringTasks: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ brands })
  } catch (error) {
    console.error('获取品牌列表错误:', error)
    return NextResponse.json(
      { error: '获取品牌列表失败' },
      { status: 500 }
    )
  }
}

// 创建新品牌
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
    const { name, description, keywords } = brandSchema.parse(body)

    // 检查用户是否已创建过同名品牌
    const existingBrand = await prisma.brand.findFirst({
      where: {
        userId: payload.userId,
        name,
      },
    })

    if (existingBrand) {
      return NextResponse.json(
        { error: '您已经创建过同名品牌' },
        { status: 400 }
      )
    }

    // 创建品牌
    const brand = await prisma.brand.create({
      data: {
        userId: payload.userId,
        name,
        description,
        keywords: keywords || [],
      },
    })

    return NextResponse.json({ brand }, { status: 201 })
  } catch (error: any) {
    console.error('创建品牌错误:', error)
    return NextResponse.json(
      { error: '创建品牌失败' },
      { status: 500 }
    )
  }
}
