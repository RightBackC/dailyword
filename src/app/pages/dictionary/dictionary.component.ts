// src/app/pages/dictionary/dictionary.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type SourceKey = 'bing' | 'youdao';

@Component({
  selector: 'app-dictionary',
  templateUrl: './dictionary.component.html',
})
export class DictionaryComponent implements OnInit, OnDestroy {
  q: string = '';
  source: SourceKey = 'bing';
  iframeSrc: string = '';
  safeSrc: SafeResourceUrl | null = null;
  iframeLoaded = false;
  iframeLoadTimeout: any = null;
  iframeLoadTimeoutMs = 1200; // 超时时间
  maybeBlocked = false; // 可能被阻止嵌入
  sources: { key: SourceKey; label: string }[] = [
    { key: 'bing', label: 'Bing 字典' },
    { key: 'youdao', label: '有道（移动版）' }
  ];

  constructor(
    public router: Router,                 // <-- public，模板可以调用 goBack()
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.q = params['q'] || '';
      if (!this.q) {
        setTimeout(() => this.router.navigate(['/home']), 10);
        return;
      }
      const stored = localStorage.getItem('dictionary_default_source');
      if (stored === 'youdao' || stored === 'bing') this.source = stored as SourceKey;
      this.setIframeSrc();
    });
  }

  ngOnDestroy(): void {
    if (this.iframeLoadTimeout) clearTimeout(this.iframeLoadTimeout);
  }

  goBack() {
    // 返回上一级（这里回到 study 页面；若你想回历史可以用 history.back()）
    this.router.navigate(['/study']);
  }

  // 生成移动优先的词典 URL 并创建 SafeResourceUrl
  setIframeSrc() {
    if (!this.q) return;
    const w = encodeURIComponent(this.q.trim());
    if (this.source === 'bing') {
      this.iframeSrc = `https://cn.bing.com/dict/search?q=${w}`;
    } else if (this.source === 'youdao') {
      this.iframeSrc = `https://m.youdao.com/dict?le=eng&q=${w}`;
    } else {
      this.iframeSrc = `https://cn.bing.com/dict/search?q=${w}`;
    }

    this.safeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(this.iframeSrc);
    this.iframeLoaded = false;
    this.maybeBlocked = false;
    if (this.iframeLoadTimeout) clearTimeout(this.iframeLoadTimeout);
    this.iframeLoadTimeout = setTimeout(() => {
      if (!this.iframeLoaded) {
        this.maybeBlocked = true;
      }
    }, this.iframeLoadTimeoutMs);
    localStorage.setItem('dictionary_default_source', this.source);
  }

  onIframeLoad() {
    // iframe successfully loaded (note: some sites can still block inner content)
    this.iframeLoaded = true;
    this.maybeBlocked = false;
    if (this.iframeLoadTimeout) {
      clearTimeout(this.iframeLoadTimeout);
      this.iframeLoadTimeout = null;
    }
  }

  openFallback() {
    if (!this.q) return;
    const w = encodeURIComponent(this.q.trim());
    let url = '';
    if (this.source === 'bing') url = `https://cn.bing.com/dict/search?q=${w}`;
    else if (this.source === 'youdao') url = `https://m.youdao.com/dict?le=eng&q=${w}`;
    else url = `https://cn.bing.com/dict/search?q=${w}`;
    window.open(url, '_blank');
  }
}
