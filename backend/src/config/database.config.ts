import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Game } from '../modules/games/entities/game.entity';
import { Guide } from '../modules/guides/entities/guide.entity';
import { Item } from '../modules/items/entities/item.entity';
import { Npc } from '../modules/npcs/entities/npc.entity';
import { NpcItemPreference } from '../modules/npcs/entities/npc-item-preference.entity';
import { Quest } from '../modules/quests/entities/quest.entity';
import { Location } from '../modules/locations/entities/location.entity';
import { Recipe } from '../modules/recipes/entities/recipe.entity';
import { Comment } from '../modules/comments/entities/comment.entity';
import { AdminUser } from '../modules/auth/entities/admin-user.entity';
import { ApiKey } from '../modules/api-keys/entities/api-key.entity';

export const ALL_ENTITIES = [
  Game,
  Guide,
  Item,
  Npc,
  NpcItemPreference,
  Quest,
  Location,
  Recipe,
  Comment,
  AdminUser,
  ApiKey,
];

export function buildDatabaseConfig(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const databaseUrl = configService.get<string>('DATABASE_URL');
  const sslFlag = configService.get<string>('DATABASE_SSL', 'true');
  const useSsl =
    sslFlag === 'true' ||
    Boolean(databaseUrl && databaseUrl.includes('supabase'));
  const synchronize = configService.get<string>('DB_SYNCHRONIZE', 'true') === 'true';
  const logging = configService.get<string>('DB_LOGGING', 'false') === 'true';

  return {
    type: 'postgres',
    url: databaseUrl,
    entities: ALL_ENTITIES,
    synchronize,
    logging,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    extra: {
      max: 10,
      idleTimeoutMillis: 30000,
    },
  };
}
