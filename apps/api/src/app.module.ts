import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { ScheduleModule } from '@nestjs/schedule'
import { BullModule } from '@nestjs/bullmq'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { FocusModule } from './focus/focus.module'
import { FoldersModule } from './folders/folders.module'
import { BookmarksModule } from './bookmarks/bookmarks.module'
import { SearchModule } from './search/search.module'
import { ShortLinksModule } from './short-links/short-links.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = new URL(config.getOrThrow<string>('REDIS_URL'))
        return {
          connection: {
            host: redisUrl.hostname,
            port: parseInt(redisUrl.port) || 6379,
          },
        }
      },
    }),
    PrismaModule,
    AuthModule,
    FocusModule,
    FoldersModule,
    BookmarksModule,
    SearchModule,
    ShortLinksModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
