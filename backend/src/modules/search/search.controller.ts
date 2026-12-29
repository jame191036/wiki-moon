import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { GlobalSearchQueryDto } from './dto/search-query.dto';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({
    summary:
      'ค้นหารวมทุกหมวดหมู่ (บทสรุป, ไอเทม, NPC, เควสต์, สถานที่, สูตรอาหาร) รองรับไทย/อังกฤษ',
  })
  search(@Query() query: GlobalSearchQueryDto) {
    return this.searchService.globalSearch(query);
  }
}
