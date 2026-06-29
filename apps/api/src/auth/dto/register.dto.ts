import { IsEmail, IsString, MinLength } from 'class-validator'
import { PASSWORD_MIN } from '@focusmark/constants'

export class RegisterDto {
  @IsEmail()
  email!: string

  @IsString()
  @MinLength(PASSWORD_MIN)
  password!: string
}
