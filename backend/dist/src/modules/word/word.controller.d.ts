import { WordService } from './word.service';
export declare class WordController {
    private readonly wordService;
    constructor(wordService: WordService);
    findAllWords(): Promise<import("./word.entity").Word[]>;
    findWordById(id: string): Promise<import("./word.entity").Word>;
    updateWord(id: string, word: any): Promise<import("./word.entity").Word>;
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
