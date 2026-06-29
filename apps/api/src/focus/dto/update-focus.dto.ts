import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'
import { FOCUS_TITLE_MIN, FOCUS_TITLE_MAX } from '@focusmark/constants'

export class UpdateFocusDto {
  @IsOptional()
  @IsString()
  @MinLength(FOCUS_TITLE_MIN)
  @MaxLength(FOCUS_TITLE_MAX)
  title?: string

  @IsOptional()
  @IsBoolean()
  done?: boolean
}
