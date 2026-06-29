import { Controller, Post, Body, Req, Res, HttpCode, HttpStatus } from '@nestjs/common'
import { Request, Response } from 'express'
import { ApiTags } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.authService.register(dto, res)
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.authService.login(dto, res)
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const token =
      (req.cookies?.['refresh_token'] as string | undefined) ??
      (req.headers['x-refresh-token'] as string | undefined)
    return this.authService.refresh(token, res)
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token =
      (req.cookies?.['refresh_token'] as string | undefined) ??
      (req.headers['x-refresh-token'] as string | undefined)
    return this.authService.logout(token, res)
  }
}
