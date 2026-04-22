import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './pages/login/login.component';
import { PlanComponent } from './pages/plan/plan.component';
import { StudyComponent } from './pages/study/study.component';
import { ProgressComponent } from './pages/progress/progress.component';
import { AccountLoginComponent } from './pages/account-login/account-login.component';
import { HomeComponent } from './pages/home/home.component';
import { ClockInComponent } from './pages/clock-in/clock-in.component';
import { WordbookComponent } from './pages/wordbook/wordbook.component';
import { BottomNavComponent } from './components/bottom-nav/bottom-nav.component';
import { AccountComponent } from './pages/home/account/account.component';
import { VocabListComponent } from './pages/home/vocab-list/vocab-list.component';
import { CoinsComponent } from './pages/home/coins/coins.component';
import { CoinRecordComponent } from './pages/home/coin-record/coin-record.component';
import { LimitComponent } from './pages/home/limit/limit.component';
import { HelpComponent } from './pages/home/help/help.component';
import { SettingsComponent } from './pages/home/settings/settings.component';
import { HomeplanComponent } from './pages/home/homeplan/homeplan.component';

import { LongPressDirective } from './shared/long-press.directive';
import { DictionaryComponent } from './pages/dictionary/dictionary.component';
import { PracticeComponent } from './pages/practice/practice.component';
import { SearchComponent } from './pages/search/search.component';
import { PdfExportComponent } from './pages/pdf-export/pdf-export.component';
import { WordbookFilterComponent } from './pages/wordbook-filter/wordbook-filter.component';
import { StudyWordbookSettingsComponent } from './pages/study-wordbook-settings/study-wordbook-settings.component';
import { PlanAdjustComponent } from './pages/plan-adjust/plan-adjust.component';
import { PlanReviewCycleComponent } from './pages/plan-review-cycle/plan-review-cycle.component';
import { MockApiInterceptor } from './interceptors/mock-api.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    PlanComponent,
    PlanAdjustComponent,
    PlanReviewCycleComponent,
    StudyComponent,
    ProgressComponent,
    AccountLoginComponent,
    HomeComponent,
    ClockInComponent,
    WordbookComponent,
    BottomNavComponent,
    AccountComponent,
    VocabListComponent,
    CoinsComponent,
    CoinRecordComponent,
    LimitComponent,
    HelpComponent,
    SettingsComponent,
    HomeplanComponent,
    LongPressDirective,
    DictionaryComponent,
    PracticeComponent,
    SearchComponent,
    PdfExportComponent,
    WordbookFilterComponent,
    StudyWordbookSettingsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: MockApiInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
