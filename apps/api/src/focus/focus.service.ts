import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { PrismaService } from '../prisma/prisma.service'
import { CreateFocusDto } from './dto/create-focus.dto'
import { UpdateFocusDto } from './dto/update-focus.dto'
import { MAX_FOCUSES } from '@focusmark/constants'

@Injectable()
export class FocusService {
  constructor(private readonly prisma: PrismaService) {}

  async getTodayFocuses(userId: string): Promise<object[]> {
    const today = this.todayUTC()
    return this.prisma.focus.findMany({
      where: { userId, date: today },
      orderBy: { createdAt: 'asc' },
    })
  }

  async create(userId: string, dto: CreateFocusDto): Promise<object> {
    const today = this.todayUTC()
    const count = await this.prisma.focus.count({
      where: { userId, date: today },
    })

    if (count >= MAX_FOCUSES) {
      throw new BadRequestException(`Maximum ${MAX_FOCUSES} focuses per day`)
    }

    return this.prisma.focus.create({
      data: { userId, title: dto.title, date: today },
    })
  }

  async update(userId: string, id: string, dto: UpdateFocusDto): Promise<object> {
    const focus = await this.prisma.focus.findUnique({ where: { id } })

    if (!focus || focus.userId !== userId) throw new NotFoundException()

    return this.prisma.focus.update({
      where: { id },
      data: dto,
    })
  }

  async remove(userId: string, id: string): Promise<void> {
    const focus = await this.prisma.focus.findUnique({ where: { id } })

    if (!focus || focus.userId !== userId) throw new NotFoundException()

    await this.prisma.focus.delete({ where: { id } })
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async resetDailyFocuses(): Promise<void> {
    const yesterday = this.todayUTC()
    yesterday.setDate(yesterday.getDate() - 1)

    await this.prisma.focus.deleteMany({
      where: { date: yesterday, done: false },
    })
  }

  private todayUTC(): Date {
    const now = new Date()
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  }
}
