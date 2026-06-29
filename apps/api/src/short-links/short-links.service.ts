import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CreateShortLinkDto } from './dto/create-short-link.dto'

@Injectable()
export class ShortLinksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<object[]> {
    return this.prisma.shortLink.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async create(userId: string, dto: CreateShortLinkDto): Promise<object> {
    const slug = dto.slug ?? randomBytes(3).toString('hex')

    const existing = await this.prisma.shortLink.findUnique({ where: { slug } })
    if (existing) throw new ConflictException('Slug already in use')

    return this.prisma.shortLink.create({
      data: { userId, slug, targetUrl: dto.targetUrl },
    })
  }

  async remove(userId: string, id: string): Promise<void> {
    const link = await this.prisma.shortLink.findUnique({ where: { id } })

    if (!link || link.userId !== userId) throw new NotFoundException()

    await this.prisma.shortLink.delete({ where: { id } })
  }

  async resolveSlug(slug: string): Promise<string> {
    const link = await this.prisma.shortLink.findUnique({ where: { slug } })

    if (!link) throw new NotFoundException()

    await this.prisma.shortLink.update({
      where: { id: link.id },
      data: { clicks: { increment: 1 } },
    })

    return link.targetUrl
  }
}
