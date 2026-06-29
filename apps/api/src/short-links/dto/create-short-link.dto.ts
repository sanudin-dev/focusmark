import { IsUrl, IsString, IsOptional, MinLength, MaxLength, Matches } from 'class-validator'
import { SHORT_LINK_SLUG_MIN, SHORT_LINK_SLUG_MAX } from '@focusmark/constants'

export class CreateShortLinkDto {
  @IsUrl({ require_tld: false })
  targetUrl!: string

  @IsOptional()
  @IsString()
  @MinLength(SHORT_LINK_SLUG_MIN)
  @MaxLength(SHORT_LINK_SLUG_MAX)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug may only contain lowercase letters, numbers, and hyphens',
  })
  slug?: string
}
