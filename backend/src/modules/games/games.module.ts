import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Guide } from '../guides/entities/guide.entity';
import { Item } from '../items/entities/item.entity';
import { Npc } from '../npcs/entities/npc.entity';
import { Quest } from '../quests/entities/quest.entity';
import { Location } from '../locations/entities/location.entity';
import { Recipe } from '../recipes/entities/recipe.entity';
import { Comment } from '../comments/entities/comment.entity';
import { GamesService } from './games.service';
import { GamesController } from './games.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Game,
      Guide,
      Item,
      Npc,
      Quest,
      Location,
      Recipe,
      Comment,
    ]),
  ],
  controllers: [GamesController],
  providers: [GamesService],
  exports: [GamesService],
})
export class GamesModule {}
