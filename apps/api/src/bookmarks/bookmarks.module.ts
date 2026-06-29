import { Module } from '@nestjs/common'
import { BullModule } from '@nestjs/bullmq'
import { BookmarksService } from './bookmarks.service'
import { BookmarksController } from './bookmarks.controller'
import { BookmarkMetadataProcessor } from './bookmark-metadata.processor'
import { BOOKMARK_METADATA_QUEUE } from './constants'

@Module({
  imports: [BullModule.registerQueue({ name: BOOKMARK_METADATA_QUEUE })],
  providers: [BookmarksService, BookmarkMetadataProcessor],
  controllers: [BookmarksController],
})
export class BookmarksModule {}
