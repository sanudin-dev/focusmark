import { IsString, MinLength, IsOptional, IsInt, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'
import { PAGE_DEFAULT, PAGE_LIMIT_DEFAULT, PAGE_LIMIT_MAX } from '@focusmark/constants'

export class SearchDto {
  @IsString()
  @MinLength(1)
  q!: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = PAGE_DEFAULT

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PAGE_LIMIT_MAX)
  limit?: number = PAGE_LIMIT_DEFAULT
}
