import { Module } from '@nestjs/common'
import { ShortLinksService } from './short-links.service'
import { ShortLinksController } from './short-links.controller'
import { RedirectController } from './redirect.controller'

@Module({
  providers: [ShortLinksService],
  controllers: [ShortLinksController, RedirectController],
})
export class ShortLinksModule {}
