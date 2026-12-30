import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildDatabaseConfig } from './config/database.config';
import { GamesModule } from './modules/games/games.module';
import { GuidesModule } from './modules/guides/guides.module';
import { ItemsModule } from './modules/items/items.module';
import { NpcsModule } from './modules/npcs/npcs.module';
import { QuestsModule } from './modules/quests/quests.module';
import { LocationsModule } from './modules/locations/locations.module';
import { RecipesModule } from './modules/recipes/recipes.module';
import { CommentsModule } from './modules/comments/comments.module';
import { SearchModule } from './modules/search/search.module';
import { AuthModule } from './modules/auth/auth.module';
import { ApiKeysModule } from './modules/api-keys/api-keys.module';
import { MediaModule } from './modules/media/media.module';
import { ApiKeyGuard } from './modules/api-keys/guards/api-key.guard';
import { WikiThrottlerGuard } from './modules/api-keys/guards/wiki-throttler.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: Number(configService.get<string>('THROTTLE_TTL_MS', '60000')),
          limit: Number(configService.get<string>('THROTTLE_LIMIT', '120')),
        },
      ],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        buildDatabaseConfig(configService),
    }),
    AuthModule,
    ApiKeysModule,
    MediaModule,
    GamesModule,
    GuidesModule,
    ItemsModule,
    NpcsModule,
    QuestsModule,
    LocationsModule,
    RecipesModule,
    CommentsModule,
    SearchModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: WikiThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
})
export class AppModule {}
