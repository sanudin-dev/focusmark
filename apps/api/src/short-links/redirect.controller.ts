import { Controller, Get, Param, Res } from '@nestjs/common'
import { Response } from 'express'
import { ShortLinksService } from './short-links.service'

@Controller('s')
export class RedirectController {
  constructor(private readonly shortLinksService: ShortLinksService) {}

  @Get(':slug')
  async redirect(@Param('slug') slug: string, @Res() res: Response): Promise<void> {
    const targetUrl = await this.shortLinksService.resolveSlug(slug)
    res.redirect(302, targetUrl)
  }
}
