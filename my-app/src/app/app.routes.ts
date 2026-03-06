import { AddComponent } from './@component/add/add.component';
import { Routes } from '@angular/router';
import { TableComponent } from './@component/table/table.component';
import { Add2Component } from './@component/add2/add2.component';
import { IndexComponent } from './@component/index/index.component';
import { OnlyReadComponent } from './@component/only-read/only-read.component';
import { SidebarComponent } from './component/sidebar/sidebar.component';
import { RegistrationComponent } from './@component/registration/registration.component';
import { FrontTableComponent } from './@component/front-table/front-table.component';
import { FillSurveyComponent } from './@component/fill-survey/fill-survey.component';
import { SurveyResultComponent } from './survey-result/survey-result.component';
import { FillRecordComponent } from './@component/fill-record/fill-record.component';

import { SettimeoutComponent } from './@component/settimeout/settimeout.component';
export const routes: Routes = [
  { path:'table',component:TableComponent},
  { path:'add',component:AddComponent},
  { path:'add2',component:Add2Component},
  { path:'index',component:IndexComponent},
  { path:'only-read',component:OnlyReadComponent},
  { path:'sidebar', component:SidebarComponent},
  { path:'registration', component:RegistrationComponent},
  { path:'front-table',component:FrontTableComponent},
  { path:'fill-survey',component:FillSurveyComponent},
  { path:'survey-result', component: SurveyResultComponent},
  { path:'fill-record',component:FillRecordComponent},
  { path:'settimeout', component: SettimeoutComponent},
  { path:'', redirectTo:'table', pathMatch:'full'},
];
