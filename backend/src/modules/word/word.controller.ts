import { Controller, Get, Post, Put, Delete, Body, Param, Query, ValidationPipe } from '@nestjs/common';
import { WordService } from './word.service';
import { UpdateWordDto } from '../../common/dto/validators';

@Controller('api')
export class WordController {
  constructor(private readonly wordService: WordService) {}

  // Words
  @Get('words')
  findWords(@Query('dictionaryId') dictionaryId: string, @Query('listId') listId: string) {
    if (dictionaryId && listId) {
      return this.wordService.findWordsByDictionaryAndList(dictionaryId, listId);
    }
    if (dictionaryId) {
      return this.wordService.findWordsByDictionary(dictionaryId);
    }
    return this.wordService.findAllWords();
  }

  @Get('words/by-dictionary/:dictionaryId')
  findWordsByDictionary(@Param('dictionaryId') dictionaryId: string) {
    return this.wordService.findWordsByDictionary(dictionaryId);
  }

  @Get('words/by-list')
  findWordsByDictionaryAndList(@Query('dictionaryId') dictionaryId: string, @Query('listId') listId: string) {
    if (!dictionaryId || !listId) {
      return [];
    }
    return this.wordService.findWordsByDictionaryAndList(dictionaryId, listId);
  }

  @Get('words/:id')
  findWordById(@Param('id') id: string) {
    return this.wordService.findWordById(parseInt(id));
  }

  @Post('words/:id')
  updateWord(
    @Param('id') id: string,
    @Body(ValidationPipe) body: UpdateWordDto,
  ) {
    return this.wordService.updateWord(parseInt(id), body);
  }

  // Wordbook
  @Post('wordbook')
  addToWordbook(@Body() word: any) {
    return this.wordService.addToWordbook(word);
  }

  @Get('wordbook')
  findAllWordbook() {
    return this.wordService.findAllWordbook();
  }

  @Delete('wordbook/:id')
  removeFromWordbook(@Param('id') id: string) {
    return this.wordService.removeFromWordbook(parseInt(id));
  }

  // Proficiencies
  @Get('profs')
  async getProfs(@Query('listName') listName: string) {
    const parts = listName.split('_');
    const listId = parts[0];
    const dictionaryId = parts[1];
    return this.wordService.findProfByList(listId, dictionaryId);
  }

  @Post('profs')
  async updateProfs(@Body() payload: { listName: string; data: number[] }) {
    const parts = payload.listName.split('_');
    const listId = parts[0];
    const dictionaryId = parts[1];
    return this.wordService.updateProf(listId, dictionaryId, payload.data);
  }

  // Lists
  @Get('lists')
  findAllLists() {
    return this.wordService.findAllLists();
  }
}
