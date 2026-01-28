import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-politica-privacidade',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FooterComponent,
    LucideAngularModule
  ],
  templateUrl: './politica-privacidade.component.html',
  styleUrl: './politica-privacidade.component.scss'
})
export class PoliticaPrivacidadeComponent {
  HomeIcon = 'home';
}
