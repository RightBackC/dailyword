import { Injectable } from '@angular/core';

export interface DictionaryDef {
  id: string;
  name: string;
  urlTemplate: string;
}

@Injectable({
  providedIn: 'root'
})
export class DictionaryService {
  readonly dictionaries: DictionaryDef[] = [
    { id: 'youdao',  name: '有道', urlTemplate: 'https://www.youdao.com/w/{q}/' },
    { id: 'bing',    name: 'Bing 字典', urlTemplate: 'https://cn.bing.com/dict/search?q={q}' },
    { id: 'dictcom', name: 'Dictionary.com', urlTemplate: 'https://www.dictionary.com/browse/{q}' }
  ];

  getById(id?: string): DictionaryDef {
    if (!id) return this.dictionaries[0];
    return this.dictionaries.find(d => d.id === id) || this.dictionaries[0];
  }

  buildUrl(id: string | undefined, q: string): string {
    const dict = this.getById(id);
    const safe = encodeURIComponent((q || '').trim());
    return dict.urlTemplate.replace(/\{q\}/g, safe);
  }
}
