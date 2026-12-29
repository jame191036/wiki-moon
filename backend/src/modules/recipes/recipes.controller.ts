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
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RecipesService } from './recipes.service';
import {
  CreateRecipeDto,
  QueryRecipeDto,
  UpdateRecipeDto,
} from './dto/recipe.dto';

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
  @ApiOperation({ summary: 'เพิ่มสูตรอาหารใหม่' })
  create(@Body() dto: CreateRecipeDto) {
    return this.recipesService.create(dto);
  }

  @Patch('recipes/:id')
  @ApiOperation({ summary: 'แก้ไขสูตรอาหาร' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(id, dto);
  }

  @Delete('recipes/:id')
  @ApiOperation({ summary: 'ลบสูตรอาหาร' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.recipesService.remove(id);
  }
}
