import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Npc } from './entities/npc.entity';
import { NpcItemPreference } from './entities/npc-item-preference.entity';
import { Game } from '../games/entities/game.entity';
import { Item } from '../items/entities/item.entity';
import { NpcsService } from './npcs.service';
import { NpcsController } from './npcs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Npc, NpcItemPreference, Game, Item])],
  controllers: [NpcsController],
  providers: [NpcsService],
  exports: [NpcsService],
})
export class NpcsModule {}
