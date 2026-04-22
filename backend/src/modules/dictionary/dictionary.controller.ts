import { Controller, Get, Param, Query } from '@nestjs/common';
import { DictionaryService } from './dictionary.service';

@Controller('api')
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  @Get('dictionary-categories')
  findAllCategories() {
    return this.dictionaryService.findAllCategories();
  }

  @Get('dictionaries')
  findDictionaries(@Query('categoryId') categoryId: string) {
    if (categoryId) {
      return this.dictionaryService.findDictionariesByCategory(categoryId);
    }
    // 返回所有词典
    return this.dictionaryService.findAll();
  }

  @Get('dictionaries/:id')
  findDictionary(@Param('id') id: string) {
    return this.dictionaryService.findDictionaryById(parseInt(id));
  }
}
