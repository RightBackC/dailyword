import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { PlanComponent } from './pages/plan/plan.component';
import { StudyComponent } from './pages/study/study.component';
import { ProgressComponent } from './pages/progress/progress.component';
import { AccountLoginComponent } from './pages/account-login/account-login.component';
import { ClockInComponent } from './pages/clock-in/clock-in.component';
import { HomeComponent } from './pages/home/home.component';
import { WordbookComponent } from './pages/wordbook/wordbook.component';
import { AccountComponent } from './pages/home/account/account.component';
import { VocabListComponent } from './pages/home/vocab-list/vocab-list.component';
import { HomeplanComponent } from './pages/home/homeplan/homeplan.component';
import { CoinsComponent } from './pages/home/coins/coins.component';
import { CoinRecordComponent } from './pages/home/coin-record/coin-record.component';
import { HelpComponent } from './pages/home/help/help.component';
import { LimitComponent } from './pages/home/limit/limit.component';
import { SettingsComponent } from './pages/home/settings/settings.component';
import { DictionaryComponent } from './pages/dictionary/dictionary.component';
import { PracticeComponent } from './pages/practice/practice.component';
import { SearchComponent } from './pages/search/search.component';
import { PdfExportComponent } from './pages/pdf-export/pdf-export.component';
import { WordbookFilterComponent } from './pages/wordbook-filter/wordbook-filter.component';
import { StudyWordbookSettingsComponent } from './pages/study-wordbook-settings/study-wordbook-settings.component';
import { PlanAdjustComponent } from './pages/plan-adjust/plan-adjust.component';
import { PlanReviewCycleComponent } from './pages/plan-review-cycle/plan-review-cycle.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'plan', component: PlanComponent },
  { path: 'plan-adjust', component: PlanAdjustComponent },
  { path: 'plan-review-cycle', component: PlanReviewCycleComponent },
  { path: 'study', component: StudyComponent },
  { path: 'progress', component: ProgressComponent },
  { path: 'account-login', component: AccountLoginComponent },
  { path: 'clock-in', component: ClockInComponent },
  { path: 'home', component: HomeComponent },
  { path: 'wordbook', component: WordbookComponent },
  { path: 'home/account', component: AccountComponent },
  { path: 'home/vocab-list', component: VocabListComponent },
  { path: 'home/homeplan', component: HomeplanComponent },
  { path: 'home/coins', component: CoinsComponent },
  { path: 'home/coin-record', component: CoinRecordComponent },
  { path: 'home/help', component: HelpComponent },
  { path: 'home/limit', component: LimitComponent },
  { path: 'home/settings', component: SettingsComponent },
  { path: 'dictionary', component: DictionaryComponent },
  { path: 'practice', component: PracticeComponent },
  { path: 'search', component: SearchComponent },
  { path: 'pdf-export', component: PdfExportComponent },
  { path: 'wordbook-filter', component: WordbookFilterComponent },
  { path: 'study-wordbook-settings', component: StudyWordbookSettingsComponent },
  { path: 'setting', redirectTo: 'study-wordbook-settings', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
