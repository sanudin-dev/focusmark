import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { BookmarksService } from './bookmarks.service'
import { CreateBookmarkDto } from './dto/create-bookmark.dto'
import { UpdateBookmarkDto } from './dto/update-bookmark.dto'
import { ListBookmarksDto } from './dto/list-bookmarks.dto'

@ApiTags('bookmarks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Get()
  findAll(
    @CurrentUser() user: { id: string },
    @Query() query: ListBookmarksDto
  ): Promise<{ data: object[]; meta: object }> {
    return this.bookmarksService.findAll(user.id, query)
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateBookmarkDto): Promise<object> {
    return this.bookmarksService.create(user.id, dto)
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateBookmarkDto
  ): Promise<object> {
    return this.bookmarksService.update(user.id, id, dto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string): Promise<void> {
    return this.bookmarksService.remove(user.id, id)
  }
}
