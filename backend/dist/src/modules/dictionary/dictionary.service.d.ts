import { Repository } from 'typeorm';
import { DictionaryCategory } from './dictionary-category.entity';
export declare class DictionaryService {
    private categoryRepository;
    constructor(categoryRepository: Repository<DictionaryCategory>);
    findAllCategories(): Promise<DictionaryCategory[]>;
    findCategoryById(id: string): Promise<DictionaryCategory>;
    findDictionariesByCategory(categoryId: string): Promise<any[]>;
}
