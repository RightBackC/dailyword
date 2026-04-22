import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Category, VocabItem } from '../models/category.model';
import { WordItem } from '../models/word.model';

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {

  private words: WordItem[] = [
    // 雅思词汇 (dict_ielts)
    { id: 1, word: 'analyze', phonetic: "[ˈænəlaɪz]", meaning: 'v. 分析，细察，分解', showLeft: false, showRight: true, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 2, word: 'moan', phonetic: "[moʊn]", meaning: 'n. 呻吟；抱怨', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 3, word: 'formal', phonetic: "['fɔːrml]", meaning: 'a. 正式的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 4, word: 'strategy', phonetic: "[ˈstrætədʒi]", meaning: 'n. 策略，战略', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 5, word: 'diligent', phonetic: "[ˈdɪlɪdʒənt]", meaning: 'a. 勤奋的，刻苦的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 6, word: 'comprehensive', phonetic: "[ˌkɑːmprɪˈhensɪv]", meaning: 'a. 全面的，综合的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 7, word: 'ambiguous', phonetic: "[æmˈbɪɡjuəs]", meaning: 'a. 模糊的，不明确的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 8, word: 'perseverance', phonetic: "[ˌpɜːrsəˈvɪrəns]", meaning: 'n. 毅力，坚持不懈', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 9, word: 'innovation', phonetic: "[ˌɪnəˈveɪʃn]", meaning: 'n. 创新，革新', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 10, word: 'resilient', phonetic: "[rɪˈzɪliənt]", meaning: 'a. 有弹性的，适应力强的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 11, word: 'meticulous', phonetic: "[məˈtɪkjələs]", meaning: 'a. 一丝不苟的，细致的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 12, word: 'profound', phonetic: "[prəˈfaʊnd]", meaning: 'a. 深刻的，深远的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 13, word: 'accommodate', phonetic: "[əˈkɑːmədeɪt]", meaning: 'v. 容纳；适应；提供住宿', showLeft: false, showRight: true, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 14, word: 'benevolent', phonetic: "[bəˈnevələnt]", meaning: 'a. 仁慈的，慈善的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 15, word: 'cogent', phonetic: "[ˈkoʊdʒənt]", meaning: 'a. 有说服力的，令人信服的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 16, word: 'dilemma', phonetic: "[dɪˈlemə]", meaning: 'n. 困境，进退两难', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 17, word: 'eloquent', phonetic: "[ˈeləkwənt]", meaning: 'a. 雄辩的，有口才的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 18, word: 'facilitate', phonetic: "[fəˈsɪlɪteɪt]", meaning: 'v. 促进，使容易', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 19, word: 'gregarious', phonetic: "[ɡrɪˈɡeriəs]", meaning: 'a. 群居的；爱交际的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 20, word: 'hypothetical', phonetic: "[ˌhaɪpəˈθetɪkl]", meaning: 'a. 假设的，假定的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 21, word: 'integrity', phonetic: "[ɪnˈteɡrəti]", meaning: 'n. 诚实，正直；完整', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 22, word: 'juxtapose', phonetic: "[ˈdʒʌkstəpoʊz]", meaning: 'v. 并列，并置', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 23, word: 'kinetic', phonetic: "[kɪˈnetɪk]", meaning: 'a. 运动的，动力学的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 24, word: 'lucid', phonetic: "[ˈluːsɪd]", meaning: 'a. 清晰的，明了的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 25, word: 'nostalgia', phonetic: "[nəˈstældʒə]", meaning: 'n. 怀旧，思乡', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 26, word: 'obsolete', phonetic: "[ˌɑːbsəˈliːt]", meaning: 'a. 过时的，废弃的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 27, word: 'prolific', phonetic: "[prəˈlɪfɪk]", meaning: 'a. 多产的，丰富的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 28, word: 'quintessential', phonetic: "[ˌkwɪntɪˈsenʃl]", meaning: 'a. 典型的，精髓的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 29, word: 'scrutinize', phonetic: "[ˈskruːtənaɪz]", meaning: 'v. 仔细检查，细看', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 30, word: 'tentative', phonetic: "[ˈtentətɪv]", meaning: 'a. 试探性的，暂定的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 31, word: 'vindicate', phonetic: "[ˈvɪndɪkeɪt]", meaning: 'v. 证明无罪，辩护', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 32, word: 'warrant', phonetic: "[ˈwɔːrənt]", meaning: 'v. 保证，授权 n. 许可证', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    { id: 33, word: 'zealous', phonetic: "[ˈzeləs]", meaning: 'a. 热心的，热情的', showLeft: false, showRight: false, proficient: 0, listId: 'List3', dictionaryId: 'dict_ielts', isStarred: false, isfamiliar: false, learned: true },
    // 高中词汇 (dict_senior)
    { id: 101, word: 'abandon', phonetic: "[əˈbændən]", meaning: 'v. 放弃；遗弃', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 102, word: 'ability', phonetic: "[əˈbɪləti]", meaning: 'n. 能力；才能', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 103, word: 'able', phonetic: "[ˈeɪbl]", meaning: 'a. 能够的；有能力的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 104, word: 'about', phonetic: "[əˈbaʊt]", meaning: 'prep. 关于；大约', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 105, word: 'above', phonetic: "[əˈbʌv]", meaning: 'prep. 在...上面', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 106, word: 'abroad', phonetic: "[əˈbrɔːd]", meaning: 'ad. 到国外；在国外', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 107, word: 'absence', phonetic: "[ˈæbsəns]", meaning: 'n. 缺席；缺乏', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 108, word: 'absolute', phonetic: "[ˈæbsəluːt]", meaning: 'a. 绝对的；完全的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 109, word: 'absorb', phonetic: "[əbˈzɔːrb]", meaning: 'v. 吸收；理解', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 110, word: 'abstract', phonetic: "[ˈæbstrækt]", meaning: 'a. 抽象的 n. 摘要', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 111, word: 'abundant', phonetic: "[əˈbʌndənt]", meaning: 'a. 丰富的；充裕的', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 112, word: 'abuse', phonetic: "[əˈbjuːs]", meaning: 'v./n. 滥用；虐待', showLeft: false, showRight: false, proficient: 0, listId: 'List1', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 113, word: 'academic', phonetic: "[ˌækəˈdemɪk]", meaning: 'a. 学术的；学院的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 114, word: 'accelerate', phonetic: "[əkˈseləreɪt]", meaning: 'v. 加速；促进', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 115, word: 'accept', phonetic: "[əkˈsept]", meaning: 'v. 接受；认可', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 116, word: 'access', phonetic: "[ˈækses]", meaning: 'n. 进入；访问 v. 访问', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 117, word: 'accident', phonetic: "[ˈæksɪdənt]", meaning: 'n. 事故；意外', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 118, word: 'accomplish', phonetic: "[əˈkʌmplɪʃ]", meaning: 'v. 完成；实现', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 119, word: 'account', phonetic: "[əˈkaʊnt]", meaning: 'n. 账户；叙述 v. 解释', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
    { id: 120, word: 'accurate', phonetic: "[ˈækjərət]", meaning: 'a. 准确的；精确的', showLeft: false, showRight: false, proficient: 0, listId: 'List2', dictionaryId: 'dict_senior', isStarred: false, isfamiliar: false, learned: false },
  ];

  /** 第一层：名称 + listCount；第二层为具体词库 */
  private categories: Category[] = [
    { id: 'cat_primary', name: '小学词汇', listCount: 173, items: [{ id: 'dict_pri_pep', name: '人教版小学词汇', totalWords: 856 }, { id: 'dict_pri_waiyan', name: '外研版小学词汇', totalWords: 720 }] },
    { id: 'cat_junior', name: '初中词汇', listCount: 98, items: [{ id: 'dict_junior_gaopin', name: '中考高频词汇', totalWords: 381 }, { id: 'dict_junior_hexin', name: '中考核心词汇', totalWords: 1638 }] },
    { id: 'cat_senior', name: '高中词汇', listCount: 52, items: [{ id: 'dict_senior', name: '高考核心词汇', totalWords: 20 }, { id: 'dict_senior_hexin', name: '高考核心大纲词', totalWords: 3500 }] },
    { id: 'cat_cet4', name: '四级词汇', listCount: 8, items: [{ id: 'dict_cet4', name: '四级核心词汇', totalWords: 2500 }] },
    { id: 'cat_cet6', name: '六级词汇', listCount: 7, items: [{ id: 'dict_cet6', name: '六级核心词汇', totalWords: 2500 }] },
    { id: 'cat_tem4', name: '专四词汇', listCount: 7, items: [{ id: 'dict_tem4', name: '专四核心词汇', totalWords: 5500 }] },
    { id: 'cat_tem8', name: '专八词汇', listCount: 7, items: [{ id: 'dict_tem8', name: '专八核心词汇', totalWords: 8000 }] },
    { id: 'cat_kaoyan', name: '考研词汇', listCount: 81, items: [{ id: 'dict_kaoyan', name: '考研英语大纲词汇', totalWords: 5500 }] },
    { id: 'cat_kaobo', name: '考博词汇', listCount: 1, items: [{ id: 'dict_kaobo', name: '考博英语词汇', totalWords: 8000 }] },
    { id: 'cat_zhuan', name: '专升本词汇', listCount: 2, items: [{ id: 'dict_zhuan_core', name: '专升本核心词汇', totalWords: 3200 }, { id: 'dict_zhuan_gaopin', name: '专升本高频词汇', totalWords: 1500 }] },
    { id: 'cat_adult', name: '成人本科词汇', listCount: 3, items: [{ id: 'dict_adult_1', name: '成人高考基础词', totalWords: 2000 }, { id: 'dict_adult_2', name: '成人高考进阶词', totalWords: 1800 }, { id: 'dict_adult_3', name: '学位英语词汇', totalWords: 2200 }] },
    { id: 'cat_textbook', name: '大学教材词汇', listCount: 4, items: [{ id: 'dict_tb_new', name: '新视野大学英语', totalWords: 2800 }, { id: 'dict_tb_experience', name: '全新版大学英语', totalWords: 2600 }, { id: 'dict_tb_integrated', name: '综合教程词汇', totalWords: 2400 }, { id: 'dict_tb_ext', name: '拓展阅读词汇', totalWords: 1200 }] },
    { id: 'cat_abroad', name: '留学词汇【雅思托福等】', listCount: 27, items: [{ id: 'dict_ielts', name: '雅思核心词汇', totalWords: 33 }, { id: 'dict_ielts_gaopin', name: '雅思高频词汇', totalWords: 24 }, { id: 'dict_toefl_basic', name: '托福核心词汇', totalWords: 3000 }] },
    { id: 'cat_other', name: '其他词汇', listCount: 26, items: [{ id: 'dict_other_1', name: '职场英语', totalWords: 1200 }, { id: 'dict_other_2', name: '旅游英语', totalWords: 800 }] },
  ];

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const url = req.url;
    const method = req.method;

    if (!url.startsWith('/api/')) {
      return next.handle(req);
    }

    const path = url.slice('/api/'.length);

    // GET /api/dictionary-categories - 返回UTF-8正确的中文
    if (path === 'dictionary-categories' && method === 'GET') {
      const categories = this.categories.map(cat => ({
        ...cat,
        name: this.fixEncoding(cat.name)
      }));
      return of(new HttpResponse({ status: 200, body: categories }));
    }

    // GET /api/dictionaries?categoryId=xxx
    if (path.startsWith('dictionaries') && method === 'GET') {
      const params = new URLSearchParams(path.split('?')[1] || '');
      const categoryId = params.get('categoryId');
      if (categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        if (category) {
          const items = category.items.map(item => ({
            ...item,
            name: this.fixEncoding(item.name)
          }));
          return of(new HttpResponse({ status: 200, body: items }));
        }
        return of(new HttpResponse({ status: 200, body: [] }));
      }
      // 返回所有词典
      const allDictionaries = this.categories.flatMap(cat =>
        (cat.items || []).map(item => ({
          ...item,
          name: this.fixEncoding(item.name)
        }))
      );
      return of(new HttpResponse({ status: 200, body: allDictionaries }));
    }

    // 其他请求走真实后端
    return next.handle(req);
  }

  /** 修复UTF-8编码问题 */
  private fixEncoding(str: string): string {
    // 将可能乱码的中文转换为正确的UTF-8
    try {
      return decodeURIComponent(encodeURI(str));
    } catch {
      return str;
    }
  }
}
