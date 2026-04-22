import { Repository } from 'typeorm';
import { DictionaryCategory } from './dictionary-category.entity';
import { Dictionary } from './dictionary.entity';
export declare class DictionaryService {
    private categoryRepository;
    private dictionaryRepository;
    constructor(categoryRepository: Repository<DictionaryCategory>, dictionaryRepository: Repository<Dictionary>);
    findAllCategories(): Promise<DictionaryCategory[]>;
    findAll(): Promise<any[]>;
    findCategoryById(id: string): Promise<DictionaryCategory>;
    findDictionariesByCategory(categoryId: string): Promise<any[]>;
    findDictionaryByCode(code: string): Promise<Dictionary>;
    findDictionaryById(id: number): Promise<Dictionary>;
}
