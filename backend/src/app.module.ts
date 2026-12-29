import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        buildDatabaseConfig(configService),
    }),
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
})
export class AppModule {}
