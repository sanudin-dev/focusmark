import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateFolderDto } from './dto/create-folder.dto'
import { UpdateFolderDto } from './dto/update-folder.dto'

@Injectable()
export class FoldersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<object[]> {
    return this.prisma.folder.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    })
  }

  async create(userId: string, dto: CreateFolderDto): Promise<object> {
    return this.prisma.folder.create({
      data: { userId, name: dto.name },
    })
  }

  async update(userId: string, id: string, dto: UpdateFolderDto): Promise<object> {
    const folder = await this.prisma.folder.findUnique({ where: { id } })

    if (!folder || folder.userId !== userId) throw new NotFoundException()

    return this.prisma.folder.update({ where: { id }, data: { name: dto.name } })
  }

  async remove(userId: string, id: string): Promise<void> {
    const folder = await this.prisma.folder.findUnique({ where: { id } })

    if (!folder || folder.userId !== userId) throw new NotFoundException()

    await this.prisma.folder.delete({ where: { id } })
  }
}
