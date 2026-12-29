import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Game } from '../games/entities/game.entity';
import { Guide } from '../guides/entities/guide.entity';
import { Item } from '../items/entities/item.entity';
import { Npc } from '../npcs/entities/npc.entity';
import { Quest } from '../quests/entities/quest.entity';
import { Location } from '../locations/entities/location.entity';
import { Recipe } from '../recipes/entities/recipe.entity';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';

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
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
