import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';

@Component({
  selector: 'app-politica-privacidade',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FooterComponent
  ],
  templateUrl: './politica-privacidade.component.html',
  styleUrl: './politica-privacidade.component.scss'
})
export class PoliticaPrivacidadeComponent {
}
