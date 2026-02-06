import { Component } from '@angular/core';
import { HeaderComponent } from "../../shared/header/header.component";
import { RouterModule } from "@angular/router";
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { RightSidebarComponent } from "../../shared/right-sidebar/right-sidebar.component";

@Component({
  selector: 'app-pages',
  imports: [HeaderComponent, RouterModule, SidebarComponent, RightSidebarComponent],
  templateUrl: './pages.component.html',
  styleUrl: './pages.component.scss'
})
export class PagesComponent {
showSidebar = true;
}
