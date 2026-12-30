import {
  BookOpen,
  CakeSlice,
  Calendar,
  Clock,
  Compass,
  Crown,
  Fish,
  FlaskConical,
  Flower2,
  Gamepad2,
  Hammer,
  Heart,
  HeartHandshake,
  Home,
  Leaf,
  Mail,
  MapPin,
  MinusCircle,
  Package,
  Skull,
  Snowflake,
  Sparkles,
  Sprout,
  Store,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Trees,
  Users,
  Utensils,
  Wand2,
  Wheat,
  Wine,
  Wrench,
} from 'lucide-react';
import type {
  GuideCategory,
  ItemCategory,
  NpcRole,
  PreferenceLevel,
  Season,
} from '@/types/wiki';

export function SeasonIcon({
  season,
  className = 'w-3.5 h-3.5',
}: {
  season: Season;
  className?: string;
}) {
  switch (season) {
    case 'SPRING':
      return <Flower2 className={className} />;
    case 'SUMMER':
      return <Sun className={className} />;
    case 'FALL':
      return <Leaf className={className} />;
    case 'WINTER':
      return <Snowflake className={className} />;
    default:
      return <Clock className={className} />;
  }
}

export function GuideCategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: GuideCategory;
  className?: string;
}) {
  switch (category) {
    case 'GETTING_STARTED':
      return <Gamepad2 className={className} />;
    case 'FARMING':
      return <Sprout className={className} />;
    case 'LIVESTOCK':
      return <HeartHandshake className={className} />;
    case 'RECIPES':
      return <Utensils className={className} />;
    case 'LOCATIONS':
      return <MapPin className={className} />;
    case 'VILLAGERS':
      return <Users className={className} />;
    case 'FARM_MANAGEMENT':
      return <Home className={className} />;
    case 'ITEMS_AND_TOOLS':
      return <Wrench className={className} />;
    case 'EVENTS':
      return <Sparkles className={className} />;
    case 'FESTIVALS':
      return <Calendar className={className} />;
    case 'ROMANCE':
      return <Heart className={className} />;
    case 'CHEATS_AND_TIPS':
      return <Wand2 className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export function PreferenceIcon({
  level,
  className = 'w-3.5 h-3.5',
}: {
  level: PreferenceLevel;
  className?: string;
}) {
  switch (level) {
    case 'LOVE':
      return <Heart className={`${className} fill-current`} />;
    case 'LIKE':
      return <ThumbsUp className={className} />;
    case 'NEUTRAL':
      return <MinusCircle className={className} />;
    case 'DISLIKE':
      return <ThumbsDown className={className} />;
    case 'HATE':
      return <Skull className={className} />;
  }
}

export function ItemCategoryIcon({
  category,
  className = 'w-3.5 h-3.5',
}: {
  category: ItemCategory;
  className?: string;
}) {
  switch (category) {
    case 'CROP':
    case 'SEED':
      return <Sprout className={className} />;
    case 'ANIMAL_PRODUCT':
      return <Wheat className={className} />;
    case 'TOOL':
    case 'UPGRADE':
      return <Wrench className={className} />;
    case 'FORAGE':
      return <Trees className={className} />;
    case 'FISH':
      return <Fish className={className} />;
    case 'DISH':
      return <Utensils className={className} />;
    case 'SPECIAL':
      return <Sparkles className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function NpcEmblemIcon({
  slug,
  role,
  className = 'w-6 h-6',
}: {
  slug: string;
  role: NpcRole;
  className?: string;
}) {
  switch (slug) {
    case 'maria':
      return <BookOpen className={className} />;
    case 'popuri':
    case 'lillia':
      return <Flower2 className={className} />;
    case 'elli':
    case 'jeff':
      return <CakeSlice className={className} />;
    case 'ann':
    case 'gray':
      return <Wheat className={className} />;
    case 'karen':
    case 'duke':
    case 'kai':
      return <Wine className={className} />;
    case 'harris':
      return <Mail className={className} />;
    case 'cliff':
      return <Compass className={className} />;
    case 'rick':
      return <Wrench className={className} />;
    case 'saibara':
    case 'carpenters':
      return <Hammer className={className} />;
    case 'doug':
      return <HeartHandshake className={className} />;
    case 'mayor-thomas':
      return <Crown className={className} />;
    case 'fisherman-greg':
    case 'greg-fisherman':
      return <Fish className={className} />;
    case 'harvest-sprites':
    case 'harvest-goddess':
    case 'kappa':
      return <Sparkles className={className} />;
    case 'potion-shop-dealer':
      return <FlaskConical className={className} />;
    default:
      if (role === 'BACHELORETTE') return <Heart className={className} />;
      if (role === 'RIVAL') return <Compass className={className} />;
      if (role === 'MERCHANT') return <Store className={className} />;
      if (role === 'SPECIAL') return <Sparkles className={className} />;
      return <Users className={className} />;
  }
}
