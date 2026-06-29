import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectQueue } from '@nestjs/bullmq'
import { Queue } from 'bullmq'
import { PrismaService } from '../prisma/prisma.service'
import { CreateBookmarkDto } from './dto/create-bookmark.dto'
import { UpdateBookmarkDto } from './dto/update-bookmark.dto'
import { ListBookmarksDto } from './dto/list-bookmarks.dto'
import { BOOKMARK_METADATA_QUEUE } from './constants'
import { PAGE_DEFAULT, PAGE_LIMIT_DEFAULT } from '@focusmark/constants'

@Injectable()
export class BookmarksService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(BOOKMARK_METADATA_QUEUE) private readonly metadataQueue: Queue
  ) {}

  async findAll(
    userId: string,
    query: ListBookmarksDto
  ): Promise<{ data: object[]; meta: object }> {
    const { folderId, tag, page = PAGE_DEFAULT, limit = PAGE_LIMIT_DEFAULT } = query
    const skip = (page - 1) * limit

    const where = {
      userId,
      ...(folderId !== undefined && { folderId }),
      ...(tag !== undefined && { tags: { has: tag } }),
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

  async create(userId: string, dto: CreateBookmarkDto): Promise<object> {
    const bookmark = await this.prisma.bookmark.create({
      data: {
        userId,
        url: dto.url,
        title: dto.title ?? null,
        description: dto.description ?? null,
        folderId: dto.folderId ?? null,
        tags: dto.tags ?? [],
      },
    })

    await this.metadataQueue.add('fetch-metadata', {
      bookmarkId: bookmark.id,
      url: bookmark.url,
    })

    return bookmark
  }

  async update(userId: string, id: string, dto: UpdateBookmarkDto): Promise<object> {
    const bookmark = await this.prisma.bookmark.findUnique({ where: { id } })

    if (!bookmark || bookmark.userId !== userId) throw new NotFoundException()

    return this.prisma.bookmark.update({
      where: { id },
      data: {
        ...(dto.url !== undefined && { url: dto.url }),
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.folderId !== undefined && { folderId: dto.folderId }),
        ...(dto.tags !== undefined && { tags: dto.tags }),
      },
    })
  }

  async remove(userId: string, id: string): Promise<void> {
    const bookmark = await this.prisma.bookmark.findUnique({ where: { id } })

    if (!bookmark || bookmark.userId !== userId) throw new NotFoundException()

    await this.prisma.bookmark.delete({ where: { id } })
  }
}
