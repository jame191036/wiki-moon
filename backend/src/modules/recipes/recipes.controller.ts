import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RecipesService } from './recipes.service';
import {
  CreateRecipeDto,
  QueryRecipeDto,
  UpdateRecipeDto,
} from './dto/recipe.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Recipes')
@Controller()
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get('games/:gameSlug/recipes')
  @ApiOperation({ summary: 'ดึงตารางตำราอาหาร ส่วนผสม วัตถุดิบ และวิธีปลดล็อกสูตร' })
  findByGame(
    @Param('gameSlug') gameSlug: string,
    @Query() query: QueryRecipeDto,
  ) {
    return this.recipesService.findByGameSlug(gameSlug, query);
  }

  @Post('recipes')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] เพิ่มสูตรอาหารใหม่' })
  create(@Body() dto: CreateRecipeDto) {
    return this.recipesService.create(dto);
  }

  @Patch('recipes/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] แก้ไขสูตรอาหาร' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(id, dto);
  }

  @Delete('recipes/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] ลบสูตรอาหาร' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.recipesService.remove(id);
  }
}
