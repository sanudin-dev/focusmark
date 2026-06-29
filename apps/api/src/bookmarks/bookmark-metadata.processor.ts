import { Processor, WorkerHost } from '@nestjs/bullmq'
import { Job } from 'bullmq'
import { load } from 'cheerio'
import { PrismaService } from '../prisma/prisma.service'
import { BOOKMARK_METADATA_QUEUE } from './constants'

interface MetadataJobData {
  bookmarkId: string
  url: string
}

@Processor(BOOKMARK_METADATA_QUEUE)
export class BookmarkMetadataProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super()
  }

  async process(job: Job<MetadataJobData>): Promise<void> {
    const { bookmarkId, url } = job.data

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10_000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Focusmark/1.0)' },
      })

      if (!response.ok) return

      const html = await response.text()
      const $ = load(html)

      const title =
        $('meta[property="og:title"]').attr('content')?.trim() || $('title').text().trim() || null

      const description =
        $('meta[property="og:description"]').attr('content')?.trim() ||
        $('meta[name="description"]').attr('content')?.trim() ||
        null

      const favicon = `${new URL(url).origin}/favicon.ico`

      const bookmark = await this.prisma.bookmark.findUnique({ where: { id: bookmarkId } })
      if (!bookmark) return

      await this.prisma.bookmark.update({
        where: { id: bookmarkId },
        data: {
          ...(bookmark.title === null && title !== null && { title }),
          ...(bookmark.description === null && description !== null && { description }),
          ...(bookmark.favicon === null && { favicon }),
        },
      })
    } catch {
      // metadata is best-effort — silently ignore failures
    }
  }
}
