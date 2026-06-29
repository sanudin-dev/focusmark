import { IsUrl, IsString, IsOptional, IsArray, MaxLength, ArrayMaxSize } from 'class-validator'
import {
  BOOKMARK_TITLE_MAX,
  BOOKMARK_DESCRIPTION_MAX,
  BOOKMARK_TAGS_MAX,
} from '@focusmark/constants'

export class CreateBookmarkDto {
  @IsUrl({ require_tld: false })
  url!: string

  @IsOptional()
  @IsString()
  @MaxLength(BOOKMARK_TITLE_MAX)
  title?: string

  @IsOptional()
  @IsString()
  @MaxLength(BOOKMARK_DESCRIPTION_MAX)
  description?: string

  @IsOptional()
  @IsString()
  folderId?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(BOOKMARK_TAGS_MAX)
  tags?: string[]
}
