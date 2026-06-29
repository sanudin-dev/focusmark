import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { SearchService } from './search.service'
import { SearchDto } from './dto/search.dto'

@ApiTags('search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  searchBookmarks(
    @CurrentUser() user: { id: string },
    @Query() query: SearchDto
  ): Promise<{ data: object[]; meta: object }> {
    return this.searchService.searchBookmarks(user.id, query)
  }
}
