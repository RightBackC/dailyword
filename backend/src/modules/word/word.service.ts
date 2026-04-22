import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Word } from './word.entity';
import { Wordbook } from './wordbook.entity';
import { Prof } from './prof.entity';
import { WordList } from './list.entity';

@Injectable()
export class WordService {
  constructor(
    @InjectRepository(Word)
    private wordRepository: Repository<Word>,
    @InjectRepository(Wordbook)
    private wordbookRepository: Repository<Wordbook>,
    @InjectRepository(Prof)
    private profRepository: Repository<Prof>,
    @InjectRepository(WordList)
    private listRepository: Repository<WordList>,
  ) {}

  // Words
  async findAllWords(): Promise<Word[]> {
    return this.wordRepository.find();
  }

  async findWordsByDictionary(dictionaryId: string): Promise<Word[]> {
    return this.wordRepository.find({ where: { dictionaryId } });
  }

  async findWordsByList(listId: string): Promise<Word[]> {
    return this.wordRepository.find({ where: { listId } });
  }

  async findWordsByDictionaryAndList(dictionaryId: string, listId: string): Promise<Word[]> {
    return this.wordRepository.find({ where: { dictionaryId, listId } });
  }

  async findWordById(id: number): Promise<Word> {
    return this.wordRepository.findOne({ where: { id } });
  }

  async updateWord(id: number, word: Partial<Word>): Promise<Word> {
    await this.wordRepository.update(id, word);
    return this.findWordById(id);
  }

  // Wordbook
  async findAllWordbook(): Promise<Wordbook[]> {
    return this.wordbookRepository.find();
  }

  async addToWordbook(word: Partial<Wordbook>): Promise<Wordbook> {
    const newWord = this.wordbookRepository.create(word);
    return this.wordbookRepository.save(newWord);
  }

  async removeFromWordbook(id: number): Promise<void> {
    await this.wordbookRepository.delete(id);
  }

  async findWordInWordbook(word: string, phonetic: string): Promise<Wordbook | null> {
    return this.wordbookRepository.findOne({ where: { word, phonetic } });
  }

  // Proficiencies
  async findProfByList(listId: string, dictionaryId: string): Promise<Prof | null> {
    return this.profRepository.findOne({ where: { listId, dictionaryId } });
  }

  async updateProf(listId: string, dictionaryId: string, data: number[]): Promise<Prof> {
    let prof = await this.findProfByList(listId, dictionaryId);
    if (prof) {
      await this.profRepository.update(prof.id, { data });
    } else {
      prof = this.profRepository.create({ listId, dictionaryId, data });
      await this.profRepository.save(prof);
    }
    return prof;
  }

  // Lists
  async findAllLists(): Promise<WordList[]> {
    return this.listRepository.find();
  }
}
