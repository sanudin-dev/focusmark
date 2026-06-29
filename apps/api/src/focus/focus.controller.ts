import {
  Controller,
  Get,
  Post,
  Patch,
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
import { FocusService } from './focus.service'
import { CreateFocusDto } from './dto/create-focus.dto'
import { UpdateFocusDto } from './dto/update-focus.dto'

@ApiTags('focus')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('focus')
export class FocusController {
  constructor(private readonly focusService: FocusService) {}

  @Get()
  getToday(@CurrentUser() user: { id: string }): Promise<object[]> {
    return this.focusService.getTodayFocuses(user.id)
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateFocusDto): Promise<object> {
    return this.focusService.create(user.id, dto)
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateFocusDto
  ): Promise<object> {
    return this.focusService.update(user.id, id, dto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string): Promise<void> {
    return this.focusService.remove(user.id, id)
  }
}
