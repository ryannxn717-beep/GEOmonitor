import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取单个品牌
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const brand = await prisma.brand.findFirst({
      where: {
        id: params.id,
        userId: payload.userId,
      },
      include: {
        competitors: true,
      },
    })

    if (!brand) {
      return NextResponse.json(
        { error: '品牌不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({ brand })
  } catch (error) {
    console.error('获取品牌错误:', error)
    return NextResponse.json(
      { error: '获取品牌失败' },
      { status: 500 }
    )
  }
}

// 删除品牌
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // 检查品牌是否属于当前用户
    const brand = await prisma.brand.findFirst({
      where: {
        id: params.id,
        userId: payload.userId,
      },
    })

    if (!brand) {
      return NextResponse.json(
        { error: '品牌不存在' },
        { status: 404 }
      )
    }

    // 删除品牌（会级联删除相关的监测任务和结果）
    await prisma.brand.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: '品牌已删除' })
  } catch (error) {
    console.error('删除品牌错误:', error)
    return NextResponse.json(
      { error: '删除品牌失败' },
      { status: 500 }
    )
  }
}
