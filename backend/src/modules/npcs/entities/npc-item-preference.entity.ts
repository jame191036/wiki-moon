import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PreferenceLevel } from '../../../common/enums/wiki.enums';
import { Npc } from './npc.entity';
import { Item } from '../../items/entities/item.entity';

@Entity('npc_item_preferences')
@Unique(['npcId', 'itemId'])
export class NpcItemPreference extends BaseEntity {
  @Index()
  @Column({ name: 'npc_id', type: 'uuid' })
  npcId: string;

  @ManyToOne(() => Npc, (npc) => npc.preferences, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'npc_id' })
  npc: Npc;

  @Index()
  @Column({ name: 'item_id', type: 'uuid' })
  itemId: string;

  @ManyToOne(() => Item, (item) => item.npcPreferences, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'item_id' })
  item: Item;

  @Column({
    type: 'enum',
    enum: PreferenceLevel,
    default: PreferenceLevel.LIKE,
  })
  level: PreferenceLevel;

  @Column({ type: 'varchar', length: 240, nullable: true })
  note: string | null;
}
