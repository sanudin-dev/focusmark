import { IsString, MinLength, MaxLength } from 'class-validator'
import { FOCUS_TITLE_MIN, FOCUS_TITLE_MAX } from '@focusmark/constants'

export class CreateFocusDto {
  @IsString()
  @MinLength(FOCUS_TITLE_MIN)
  @MaxLength(FOCUS_TITLE_MAX)
  title!: string
}
