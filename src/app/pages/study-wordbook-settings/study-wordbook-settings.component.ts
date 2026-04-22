import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

type ClickAreaMode = 'none' | 'left' | 'right' | 'full';

interface StudyWordbookSettings {
  fontSize: number;
  clickPronunciationArea: ClickAreaMode;
  clickProficiencyArea: ClickAreaMode;
  longPressCopy: boolean;
  longPressDictionary: boolean;
  repeatCount: number;
  intervalSeconds: number;
}

@Component({
  selector: 'app-study-wordbook-settings',
  templateUrl: './study-wordbook-settings.component.html',
  styleUrls: ['./study-wordbook-settings.component.css']
})
export class StudyWordbookSettingsComponent implements OnInit {
  private readonly STORAGE_KEY = 'study_wordbook_settings_v1';

  fontSize = 0;
  clickPronunciationArea: ClickAreaMode = 'full';
  clickProficiencyArea: ClickAreaMode = 'right';
  longPressCopy = true;
  longPressDictionary = true;
  repeatCount = 1;
  intervalSeconds = 0;

  hideProficiencySetting = false;

  constructor(private location: Location, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.loadSettings();
    const from = this.route.snapshot.queryParamMap.get('from');
    this.hideProficiencySetting = from === 'wordbook';
  }

  private getDefaultSettings(): StudyWordbookSettings {
    return {
      fontSize: 0,
      clickPronunciationArea: 'full',
      clickProficiencyArea: 'right',
      longPressCopy: true,
      longPressDictionary: true,
      repeatCount: 1,
      intervalSeconds: 0
    };
  }

  private saveSettings() {
    const data: StudyWordbookSettings = {
      fontSize: this.fontSize,
      clickPronunciationArea: this.clickPronunciationArea,
      clickProficiencyArea: this.clickProficiencyArea,
      longPressCopy: this.longPressCopy,
      longPressDictionary: this.longPressDictionary,
      repeatCount: this.repeatCount,
      intervalSeconds: this.intervalSeconds
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  private loadSettings() {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) {
      const defaults = this.getDefaultSettings();
      this.fontSize = defaults.fontSize;
      this.clickPronunciationArea = defaults.clickPronunciationArea;
      this.clickProficiencyArea = defaults.clickProficiencyArea;
      this.longPressCopy = defaults.longPressCopy;
      this.longPressDictionary = defaults.longPressDictionary;
      this.repeatCount = defaults.repeatCount;
      this.intervalSeconds = defaults.intervalSeconds;
      return;
    }

    try {
      const data = JSON.parse(raw) as Partial<StudyWordbookSettings>;
      const defaults = this.getDefaultSettings();
      this.fontSize = typeof data.fontSize === 'number' ? data.fontSize : defaults.fontSize;
      this.clickPronunciationArea = data.clickPronunciationArea || defaults.clickPronunciationArea;
      this.clickProficiencyArea = data.clickProficiencyArea || defaults.clickProficiencyArea;
      this.longPressCopy = typeof data.longPressCopy === 'boolean' ? data.longPressCopy : defaults.longPressCopy;
      this.longPressDictionary = typeof data.longPressDictionary === 'boolean' ? data.longPressDictionary : defaults.longPressDictionary;
      this.repeatCount = typeof data.repeatCount === 'number' ? data.repeatCount : defaults.repeatCount;
      this.intervalSeconds = typeof data.intervalSeconds === 'number' ? data.intervalSeconds : defaults.intervalSeconds;
    } catch {
      const defaults = this.getDefaultSettings();
      this.fontSize = defaults.fontSize;
      this.clickPronunciationArea = defaults.clickPronunciationArea;
      this.clickProficiencyArea = defaults.clickProficiencyArea;
      this.longPressCopy = defaults.longPressCopy;
      this.longPressDictionary = defaults.longPressDictionary;
      this.repeatCount = defaults.repeatCount;
      this.intervalSeconds = defaults.intervalSeconds;
    }
  }

  onRangeChange() {
    this.saveSettings();
  }

  setClickPronunciationArea(mode: ClickAreaMode) {
    this.clickPronunciationArea = mode;
    this.saveSettings();
  }

  setClickProficiencyArea(mode: ClickAreaMode) {
    this.clickProficiencyArea = mode;
    this.saveSettings();
  }

  onToggleChange() {
    this.saveSettings();
  }

  getRangePercent(value: number, min: number, max: number): number {
    if (max === min) return 0;
    const clamped = Math.min(Math.max(value, min), max);
    return ((clamped - min) / (max - min)) * 100;
  }

  goBack() {
    this.location.back();
  }

  reset() {
    const defaults = this.getDefaultSettings();
    this.fontSize = defaults.fontSize;
    this.clickPronunciationArea = defaults.clickPronunciationArea;
    this.clickProficiencyArea = defaults.clickProficiencyArea;
    this.longPressCopy = defaults.longPressCopy;
    this.longPressDictionary = defaults.longPressDictionary;
    this.repeatCount = defaults.repeatCount;
    this.intervalSeconds = defaults.intervalSeconds;
    this.saveSettings();
  }
}
