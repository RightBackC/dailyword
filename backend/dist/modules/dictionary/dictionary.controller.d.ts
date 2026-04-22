import { DictionaryService } from './dictionary.service';
export declare class DictionaryController {
    private readonly dictionaryService;
    constructor(dictionaryService: DictionaryService);
    findAllCategories(): Promise<import("./dictionary-category.entity").DictionaryCategory[]>;
    findDictionaries(categoryId: string): Promise<any[]>;
    findDictionary(id: string): Promise<import("./dictionary.entity").Dictionary>;
}
