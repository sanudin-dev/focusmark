import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { SearchDto } from './dto/search.dto'
import { PAGE_DEFAULT, PAGE_LIMIT_DEFAULT } from '@focusmark/constants'

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchBookmarks(
    userId: string,
    query: SearchDto
  ): Promise<{ data: object[]; meta: object }> {
    const { q, page = PAGE_DEFAULT, limit = PAGE_LIMIT_DEFAULT } = query
    const skip = (page - 1) * limit

    const where = {
      userId,
      OR: [
        { title: { contains: q, mode: 'insensitive' as const } },
        { description: { contains: q, mode: 'insensitive' as const } },
        { url: { contains: q, mode: 'insensitive' as const } },
        { tags: { has: q } },
      ],
    }

    const [items, total] = await Promise.all([
      this.prisma.bookmark.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.bookmark.count({ where }),
    ])

    return {
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }
}
