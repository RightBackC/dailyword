import { Repository } from 'typeorm';
import { Word } from './word.entity';
import { Wordbook } from './wordbook.entity';
import { Prof } from './prof.entity';
import { WordList } from './list.entity';
export declare class WordService {
    private wordRepository;
    private wordbookRepository;
    private profRepository;
    private listRepository;
    constructor(wordRepository: Repository<Word>, wordbookRepository: Repository<Wordbook>, profRepository: Repository<Prof>, listRepository: Repository<WordList>);
    findAllWords(): Promise<Word[]>;
    findWordsByDictionary(dictionaryId: string): Promise<Word[]>;
    findWordsByList(listId: string): Promise<Word[]>;
    findWordsByDictionaryAndList(dictionaryId: string, listId: string): Promise<Word[]>;
    findWordById(id: number): Promise<Word>;
    updateWord(id: number, word: Partial<Word>): Promise<Word>;
    findAllWordbook(): Promise<Wordbook[]>;
    addToWordbook(word: Partial<Wordbook>): Promise<Wordbook>;
    removeFromWordbook(id: number): Promise<void>;
    findWordInWordbook(word: string, phonetic: string): Promise<Wordbook | null>;
    findProfByList(listId: string, dictionaryId: string): Promise<Prof | null>;
    updateProf(listId: string, dictionaryId: string, data: number[]): Promise<Prof>;
    findAllLists(): Promise<WordList[]>;
}
