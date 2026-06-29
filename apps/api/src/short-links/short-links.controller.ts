import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { ShortLinksService } from './short-links.service'
import { CreateShortLinkDto } from './dto/create-short-link.dto'

@ApiTags('short-links')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('short-links')
export class ShortLinksController {
  constructor(private readonly shortLinksService: ShortLinksService) {}

  @Get()
  findAll(@CurrentUser() user: { id: string }): Promise<object[]> {
    return this.shortLinksService.findAll(user.id)
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateShortLinkDto): Promise<object> {
    return this.shortLinksService.create(user.id, dto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string): Promise<void> {
    return this.shortLinksService.remove(user.id, id)
  }
}
