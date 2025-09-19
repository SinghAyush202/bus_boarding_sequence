import { Routes } from '@angular/router';
import { BoardingComponent } from './components/boarding/boarding';

export const routes: Routes = [
  { path: '', component: BoardingComponent },
  { path: 'boarding', component: BoardingComponent },
  { path: '**', redirectTo: '' }
];
