import { Component } from '@angular/core';
import { HeaderComponent } from "../../shared/header/header.component";
import { RouterModule } from "@angular/router";
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { RightSidebarComponent } from "../../shared/right-sidebar/right-sidebar.component";
import { SnackbarComponent } from "../../shared/snackbar/snackbar.component";
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes';

@Component({
  selector: 'app-pages',
  imports: [HeaderComponent, RouterModule, SidebarComponent, RightSidebarComponent, SnackbarComponent,CommonModule, TranslatePipe],
  templateUrl: './pages.component.html',
  styleUrl: './pages.component.scss'
})
export class PagesComponent {
showSidebar = true;
  rightPanelOpen = true; // Estado del panel derecho
showSaveNotification = false; // Estado de la notificación
product:any
  toggleRightPanel() {
    this.rightPanelOpen = !this.rightPanelOpen;
  }

  getNotification(event: any) {
    this.showSaveNotification=true
    this.product= event
  }
}
