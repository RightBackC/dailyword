import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DictionaryCategory } from './dictionary-category.entity';
import { Dictionary } from './dictionary.entity';

@Injectable()
export class DictionaryService {
  constructor(
    @InjectRepository(DictionaryCategory)
    private categoryRepository: Repository<DictionaryCategory>,
    @InjectRepository(Dictionary)
    private dictionaryRepository: Repository<Dictionary>,
  ) {}

  async findAllCategories(): Promise<DictionaryCategory[]> {
    return this.categoryRepository.find();
  }

  async findAll(): Promise<any[]> {
    const dictionaries = await this.dictionaryRepository.find();
    return dictionaries.map(d => ({
      id: d.code,
      name: d.name,
      totalWords: d.totalWords,
      categoryId: d.categoryId
    }));
  }

  async findCategoryById(id: string): Promise<DictionaryCategory> {
    return this.categoryRepository.findOne({ where: { id } });
  }

  async findDictionariesByCategory(categoryId: string): Promise<any[]> {
    const dictionaries = await this.dictionaryRepository.find({ where: { categoryId } });
    // 转换为前端 VocabItem 格式
    return dictionaries.map(d => ({
      id: d.code,       // 前端使用 code 作为 id
      name: d.name,
      totalWords: d.totalWords,
      categoryId: d.categoryId
    }));
  }

  async findDictionaryByCode(code: string): Promise<Dictionary> {
    return this.dictionaryRepository.findOne({ where: { code } });
  }

  async findDictionaryById(id: number): Promise<Dictionary> {
    return this.dictionaryRepository.findOne({ where: { id } });
  }
}
