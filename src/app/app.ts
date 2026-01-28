import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    LucideAngularModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit {
  title = 'Gerar Recibo Online';
  sidenavOpen = false;

  HomeIcon = 'home';
  ReceiptIcon = 'receipt';
  DescriptionIcon = 'file-text';
  InfoIcon = 'info';
  ShieldIcon = 'shield';
  MailIcon = 'mail';
  MenuIcon = 'menu';

  @ViewChild('sidenavContent', { read: ElementRef })
  sidenavContent?: ElementRef<HTMLElement>;

  ngOnInit(): void {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }

  ngAfterViewInit(): void {
    // Força scroll inicial
    this.scrollToTop();
  }

  onRouteActivate(): void {
    this.scrollToTop();
  }

  private scrollToTop(): void {
    // Tenta múltiplas formas
    if (this.sidenavContent?.nativeElement) {
      this.sidenavContent.nativeElement.scrollTop = 0;
    }

    if (typeof document !== 'undefined') {
      const element = document.getElementsByTagName('mat-sidenav-content')[0];
      if (element) {
        element.scrollTop = 0;
        (element as HTMLElement).scrollTo?.(0, 0);
      }

      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    }
  }
}
