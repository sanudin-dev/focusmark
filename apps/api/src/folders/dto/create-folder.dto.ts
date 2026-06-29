import { IsString, MinLength, MaxLength } from 'class-validator'
import { FOLDER_NAME_MIN, FOLDER_NAME_MAX } from '@focusmark/constants'

export class CreateFolderDto {
  @IsString()
  @MinLength(FOLDER_NAME_MIN)
  @MaxLength(FOLDER_NAME_MAX)
  name!: string
}
