import { WordService } from './word.service';
import { UpdateWordDto } from '../../common/dto/validators';
export declare class WordController {
    private readonly wordService;
    constructor(wordService: WordService);
    findWords(dictionaryId: string, listId: string): Promise<import("./word.entity").Word[]>;
    findWordsByDictionary(dictionaryId: string): Promise<import("./word.entity").Word[]>;
    findWordsByDictionaryAndList(dictionaryId: string, listId: string): any[] | Promise<import("./word.entity").Word[]>;
    findWordById(id: string): Promise<import("./word.entity").Word>;
    updateWord(id: string, body: UpdateWordDto): Promise<import("./word.entity").Word>;
    addToWordbook(word: any): Promise<import("./wordbook.entity").Wordbook>;
    findAllWordbook(): Promise<import("./wordbook.entity").Wordbook[]>;
    removeFromWordbook(id: string): Promise<void>;
    getProfs(listName: string): Promise<import("./prof.entity").Prof>;
    updateProfs(payload: {
        listName: string;
        data: number[];
    }): Promise<import("./prof.entity").Prof>;
    findAllLists(): Promise<import("./list.entity").WordList[]>;
}
