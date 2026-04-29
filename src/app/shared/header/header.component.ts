import {
  Component,
  HostListener,
  ElementRef,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CharacterService } from '../../models/services/character.service';
import { AuthService } from '../../core/auth.service';
import { ModalComponent } from '../modal/modal.component';
import { UserService } from '../../models/services/users/users.service';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { FechaEsPipe } from '../../core/pipe/fecha-es-pipe';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { I18nService } from '../../core/services/i18n.service';
import { Subject, takeUntil } from 'rxjs';
import { UserSettings } from '../../core/interfaces';
const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FechaEsPipe, TranslatePipe],
  template: `
    <header
      class="site-header shadow-md"
      (mouseenter)="headerHover = true"
      (mouseleave)="headerHover = false; closeSection()"
    >
      <div class="mx-auto px-4 py-1 flex items-center justify-between relative">
        <!-- LOGO + NAV -->

        <div class="flex items-center gap-4 flex-1  text-color-button">
          <div class="text-2xl font-bold tracking-tight">
            {{ 'header.title' | translate }}
          </div>

          <!-- NAV CENTRADO -->
          <div class="flex-1 flex justify-center" *ngIf="this.userService.user">
            <nav class="hidden md:flex gap-4 text-sm">
              @for (item of mainNav; track item.id) {
                <div class="relative" (mouseenter)="openSection(item.id)">
                  <!-- BOTÓN -->
                  <button
                    class="header-btn header-btn-bg"
                    aria-label="Opciones"
                  >
                    <span class="material-icons mr-2">{{ item.icon }}</span
                    >{{ item.name | translate }}
                  </button>

                  <!-- DROPDOWN -->
                  @if (openMenuId === item.id && headerHover) {
                    <div
                      class="absolute right-0 w-56 dropdown-menu rounded shadow-lg z-50"
                      (mouseenter)="headerHover = true"
                      (mouseleave)="headerHover = false; closeSection()"
                    >
                      @for (subItem of item.dropdown; track subItem.link) {
                        <button
                          class="dropdown-item  px-4 py-2  rounded"
                          [routerLink]="subItem.link"
                        >
                          <span class="material-icons mr-2">{{
                            subItem.icon
                          }}</span>
                          {{ subItem.name | translate }}
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            </nav>
          </div>
        </div>

        <!-- BOTONES USUARIO -->
        <div class="flex items-center gap-4">
          <ng-container *ngIf="this.userService.user; else loggedOut">
            <div class="flex items-center gap-4">
              <!-- BUSCADOR -->
              <div class="relative hidden md:block">
                <button
                  class="header-btn header-btn-icon relative"
                  (click)="toggleSearch()"
                  aria-label="Buscar"
                >
                  <span class="material-icons">search</span>
                  @if (showSearchBar) {
                    <div
                      class="absolute right-0 top-full mt-2 w-80 dropdown-menu p-4"
                    >
                      <div class="flex items-center gap-2">
                        <span class="material-icons text-gray-400">search</span>
                        <input
                          type="text"
                          (keyup.enter)="performSearch()"
                          placeholder="{{
                            'header.searchPlaceholder' | translate
                          }}"
                          class="w-full bg-transparent border-b border-gray-600 focus:outline-none focus:border-blue-500 text-sm py-1"
                        />
                        <button
                          (click)="performSearch()"
                          class="header-btn header-btn-icon p-1"
                        >
                          <span class="material-icons text-sm"
                            >arrow_forward</span
                          >
                        </button>
                      </div>
                      <!-- Sugerencias de búsqueda -->
                      @if (searchQuery && showSearchSuggestions) {
                        <div class="mt-2 space-y-1">
                          @for (
                            suggestion of searchSuggestions;
                            track suggestion
                          ) {
                            <button
                              class="dropdown-item text-left text-sm p-2  rounded"
                              (click)="selectSuggestion(suggestion)"
                            >
                              <span class="material-icons text-xs mr-2"
                                >search</span
                              >
                              {{ suggestion }}
                            </button>
                          }
                        </div>
                      }
                    </div>
                  }
                </button>
              </div>

              <!-- CALENDARIO -->
              <div class="relative">
                <button
                  class="header-btn header-btn-icon relative"
                  (click)="toggleCalendar()"
                  aria-label="Calendario"
                >
                  <span class="material-icons">calendar_today</span>
                  <!-- Indicador de eventos próximos -->
                  @if (upcomingEventsCount > 0) {
                    <span
                      class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
                    >
                      {{ upcomingEventsCount > 9 ? '9+' : upcomingEventsCount }}
                    </span>
                  }
                </button>

                <!-- Dropdown de calendario -->
                @if (showCalendarDropdown) {
                  <div
                    class="absolute right-0 top-full mt-2 w-80 dropdown-menu p-4 z-50"
                  >
                    <div class="flex items-center justify-between mb-3">
                      <h3 class="font-semibold text-sm">
                        {{ 'header.calendar' | translate }}
                      </h3>
                      <h3 class="font-semibold text-sm">
                        {{ today | fechaEs }}
                      </h3>
                    </div>

                    <!-- Eventos próximos -->
                    <div class="space-y-2 max-h-60 overflow-y-auto">
                      @for (event of upcomingEvents; track event.id) {
                        <div
                          class="p-2  rounded cursor-pointer border-l-4"
                          [style.border-left-color]="event.color"
                          (click)="viewEvent(event)"
                        >
                          <div class="flex justify-between items-center">
                            <span class="font-medium text-sm">{{
                              event.title
                            }}</span>
                            <span class="text-xs text-gray-500">{{
                              event.time
                            }}</span>
                          </div>
                          <div class="text-xs text-gray-500 mt-1">
                            {{ event.date }}
                          </div>
                        </div>
                      } @empty {
                        <div class="text-center py-4 text-gray-500 text-sm">
                          {{ 'header.noEvents' | translate }}
                        </div>
                      }
                    </div>

                    <!-- Acción rápida -->
                    <div
                      class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
                    >
                      <button
                        class="w-full header-btn header-btn-primary text-sm py-2"
                        (click)="addNewEvent()"
                      >
                        <span class="material-icons text-sm mr-1">add</span>
                        {{ 'header.viewFullCalendar' | translate }}
                      </button>
                    </div>
                  </div>
                }
              </div>

              <!-- NOTIFICACIONES -->
              <div class="relative">
                <button
                  class="header-btn header-btn-icon relative"
                  (click)="toggleNotifications()"
                  aria-label="Notificaciones"
                >
                  <span class="material-icons">notifications</span>
                  <!-- Badge de notificaciones no leídas -->
                  @if (unreadNotifications > 0) {
                    <span
                      class="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center"
                    >
                      {{ unreadNotifications > 9 ? '9+' : unreadNotifications }}
                    </span>
                  }
                </button>

                <!-- Dropdown de notificaciones -->
                @if (showNotificationsDropdown) {
                  <div
                    class="absolute right-0 top-full mt-2 w-80 dropdown-menu p-0 z-50 overflow-hidden"
                  >
                    <div
                      class="p-4 border-b border-gray-200 dark:border-gray-700"
                    >
                      <div class="flex items-center justify-between">
                        <h3 class="font-semibold text-sm">
                          {{ 'header.notifications' | translate }}
                        </h3>
                        <button
                          class="text-xs header-btn p-1"
                          (click)="markAllAsRead()"
                        >
                          {{ 'header.markAllRead' | translate }}
                        </button>
                      </div>
                    </div>

                    <!-- Lista de notificaciones -->
                    <div class="max-h-80 overflow-y-auto">
                      @for (
                        notification of notifications;
                        track notification.id
                      ) {
                        <div
                          class="p-3  cursor-pointer border-l-4"
                          [class.border-blue-500]="!notification.read"
                          [class.border-transparent]="notification.read"
                          (click)="openNotification(notification)"
                        >
                          <div class="flex gap-3">
                            <!-- Ícono de tipo de notificación -->
                            <div
                              class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                              [ngClass]="
                                getNotificationIconClass(notification.type)
                              "
                            >
                              <span class="material-icons text-sm">{{
                                getNotificationIcon(notification.type)
                              }}</span>
                            </div>

                            <!-- Contenido -->
                            <div class="flex-1">
                              <div class="flex justify-between items-start">
                                <p class="text-sm font-medium">
                                  {{ notification.title }}
                                </p>
                                <span class="text-xs text-gray-500">{{
                                  notification.time
                                }}</span>
                              </div>
                              <p class="text-xs text-gray-500 mt-1 truncate">
                                {{ notification.message }}
                              </p>
                            </div>
                          </div>
                        </div>
                      } @empty {
                        <div class="text-center py-8 text-gray-500 text-sm">
                          {{ 'header.noNotifications' | translate }}
                        </div>
                      }
                    </div>

                    <!-- Footer -->
                    <div
                      class="p-3 border-t border-gray-200 dark:border-gray-700"
                    >
                      <button
                        class="w-full text-center text-sm header-btn py-2"
                        (click)="viewAllNotifications()"
                      >
                        {{ 'header.viewAllNotifications' | translate }}
                      </button>
                    </div>
                  </div>
                }
              </div>
<!-- BOTÓN DE TEMAS - Colócalo donde prefieras, por ejemplo junto a notificaciones -->
<div class="relative">
  <button
    class="header-btn header-btn-icon relative"
    (click)="toggleThemeDropdown($event)"
    aria-label="Seleccionar tema"
  >
    <span class="material-icons">{{ getThemeIcon() }}</span>
  </button>

  <!-- Dropdown de temas - Lista compacta -->
  @if (showThemeDropdown) {
    <div
      class="absolute right-0 top-full mt-2 w-48 dropdown-menu rounded shadow-lg z-50 py-1"
      (mouseleave)="showThemeDropdown = false"
    >
      @for (theme of themeOptions; track theme.id) {
        <button
          class="dropdown-item text-sm px-3 py-2 flex items-center gap-2 w-full"
          (click)="selectTheme(theme.id)"
        >
          <div
            class="w-3 h-3 rounded-full"
            [class.bg-amber-500]="theme.color === 'amber'"
            [class.bg-indigo-500]="theme.color === 'indigo'"
            [class.bg-emerald-500]="theme.color === 'emerald'"
            [class.bg-rose-500]="theme.color === 'rose'"
            [class.bg-blue-500]="theme.color === 'sapphire'"
            [class.bg-teal-500]="theme.color === 'teal'"
            [class.bg-gray-500]="theme.color === 'light'"
            [class.bg-gray-700]="theme.color === 'dark'"
          ></div>
          {{ theme.name }}
          @if (currentTheme === theme.id) {
            <span class="ml-auto material-icons text-xs">check</span>
          }
        </button>
      }
    </div>
  }
</div>
              <!-- AVATAR Y MENÚ DE USUARIO -->
              <div class="relative ">
                <button
                  class="header-btn header-btn-icon relative"
                  (click)="toggleOptions($event)"
                  aria-label="Menú de usuario"
                >
                  <!-- Avatar del usuario -->
                  <div
                  >
                    <!-- <img [src]="this.userService.user.persons.avatar" alt="" class="w-full h-full object-cover rounded-full" /> -->
                    <span class="material-icons">person</span>
                  </div>

                  <!-- Nombre y rol -->
                  <!-- <div class="hidden md:block text-left">
                    <div class="text-sm font-medium">
                      {{ this.userService.user.persons.name }}
                    </div>
                    <div class="text-xs opacity-75">{{ getUserRole() }}</div>
                  </div> -->

                </button>

                <!-- Menú desplegable del usuario -->
                @if (optionsOpen) {
                  <div
                    class="absolute right-0 top-full mt-2 w-56 dropdown-menu rounded shadow-lg z-50"
                  >
                    <!-- Encabezado del perfil -->
                    <div
                      class="p-4 border-b border-gray-200 dark:border-gray-700"
                    >
                      <div class="flex items-center gap-3">
                        <div
                          class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold"
                        >
                          <img [src]="this.userService.user.persons.avatar" alt="" class="w-full h-full object-cover rounded-full" />
                        </div>
                        <div>
                          <div class="font-medium text-sm">
                            {{ this.userService.user.persons.name }}
                          </div>
                          <div class="text-xs text-gray-500">
                            {{ getUserEmail() }}
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Enlaces principales -->
                    <div class="py-2">
                      @for (navItem of userNav; track navItem.link) {
                        <button
                          class="dropdown-item text-sm px-4 py-3  rounded flex items-center gap-3"
                          [routerLink]="navItem.link"
                          (click)="optionsOpen = false"
                        >
                          <span class="material-icons text-base">{{
                            navItem.icon
                          }}</span>
                          <span class="flex-1">{{
                            navItem.name | translate
                          }}</span>
                        </button>
                      }
                    </div>

                    <!-- Divisor -->
                    <div
                      class="border-t border-gray-200 dark:border-gray-700 py-2"
                    >
                      <button
                        class="dropdown-item text-sm px-4 py-3  rounded flex items-center gap-3"
                        routerLink="/settings"
                      >
                        <span class="material-icons text-base">settings</span>
                        {{ 'header.settings' | translate }}
                      </button>
                    </div>

                    <!-- Cerrar sesión -->
                    <div
                      class="border-t border-gray-200 dark:border-gray-700 p-2"
                    >
                      <button
                        class="dropdown-item text-sm px-4 py-3  rounded flex items-center gap-3"
                        (click)="logout()"
                      >
                        <span class="material-icons text-base">logout</span>
                        {{ 'header.logout' | translate }}
                      </button>
                    </div>
                  </div>
                }
              </div>

            </div>
          </ng-container>

          <!-- USUARIO NO LOGUEADO -->
          <ng-template #loggedOut>
            <button class="header-btn" routerLink="/login">
              {{ 'header.login' | translate }}
            </button>
            <button
              class="header-btn header-btn-primary"
              (click)="onCreateAccount()"
            >
              {{ 'header.createAccount' | translate }}
            </button>
            <!-- opciones modo oscuro/tema -->
            <div class="relative">
              <button
                class="header-btn header-btn-icon"
                (click)="toggleOptions($event)"
                aria-label="Opciones"
              >
                ⚙
              </button>

              <div
                *ngIf="optionsOpen"
                class="absolute right-0 mt-2 w-56 dropdown-menu rounded shadow-lg z-50"
              >
                <button class="dropdown-item" (click)="setLight()">
                  <span class="swatch swatch--amber"></span
                  >{{ 'header.lightTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="toggleDark()">
                  <span class="swatch swatch--indigo"></span
                  >{{ 'header.darkTheme' | translate }}
                </button>
                <div
                  class="border-t border-gray-200 dark:border-gray-700 my-2"
                ></div>
                <div class="px-4 py-2 text-xs text-gray-500">
                  {{ 'header.customThemes' | translate }}
                </div>
                <button class="dropdown-item" (click)="applyTheme('indigo')">
                  <span class="swatch swatch--indigo"></span
                  >{{ 'header.indigoTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="applyTheme('emerald')">
                  <span class="swatch swatch--emerald"></span
                  >{{ 'header.emeraldTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="applyTheme('rose')">
                  <span class="swatch swatch--rose"></span
                  >{{ 'header.roseTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="applyTheme('sapphire')">
                  <span class="swatch swatch--sapphire"></span
                  >{{ 'header.sapphireTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="applyTheme('teal')">
                  <span class="swatch swatch--teal"></span
                  >{{ 'header.tealTheme' | translate }}
                </button>
                <button class="dropdown-item" (click)="applyTheme('amber')">
                  <span class="swatch swatch--amber"></span
                  >{{ 'header.amberTheme' | translate }}
                </button>
              </div>
            </div>
          </ng-template>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit, OnDestroy {
  optionsOpen = false;
  menuOpen = false;
  showModal = false;
  private destroy$ = new Subject<void>();

  mainNav = [
    {
      id: 'dashboard',
      name: 'header.nav.dashboardnav',
      icon: 'dashboard', // 📊 → dashboard
      color: 'blue',
      dropdown: [
        {
          name: 'header.nav.dashboard.analytics',
          icon: 'analytics',
          color: 'blue',
          link: '/dashboard/analytics',
        }, // 📈 → analytics
        {
          name: 'header.nav.dashboard.goals',
          icon: 'flag',
          color: 'blue',
          link: '/dashboard/goals',
        }, // 🎯 → target
        {
          name: 'header.nav.dashboard.reports',
          icon: 'assessment',
          color: 'blue',
          link: '/dashboard/reports',
        }, // 📋 → assessment
        // {
        //   name: 'header.nav.dashboard.metrics',
        //   icon: 'bar_chart',
        //   color: 'blue',
        //   link: '/dashboard/metrics',
        // }, // 📊 → bar_chart
        // {
        //   name: 'header.nav.dashboard.main',
        //   icon: 'home',
        //   color: 'blue',
        //   link: '/dashboard/main',
        // }, // 🏠 → home
      ],
    },
    {
      id: 'desarrollo',
      name: 'header.nav.developmentnav',
      icon: 'rocket_launch', // 🚀 → rocket_launch
      color: 'emerald',
      dropdown: [
        {
          name: 'header.nav.development.courses',
          icon: 'school',
          color: 'emerald',
          link: '/development/courses',
        }, // 🎓 → school
        {
          name: 'header.nav.development.skills',
          icon: 'library_books',
          color: 'emerald',
          link: '/development/skills',
        }, // 📚 → library_books
        {
          name: 'header.nav.development.learningGoals',
          icon: 'school',
          color: 'emerald',
          link: '/development/learning-goals',
        }, // 🎯 → target
        {
          name: 'header.nav.development.projects',
          icon: 'code',
          color: 'emerald',
          link: '/development/projects',
        }, // 💻 → code
        {
          name: 'header.nav.development.languages',
          icon: 'language',
          color: 'emerald',
          link: '/development/languages',
        }, // 🌐 → language
      ],
    },
    {
      id: 'carrera',
      name: 'header.nav.careernav',
      icon: 'work', // 💼 → work
      color: 'amber',
      dropdown: [
        {
          name: 'header.nav.career.experience',
          icon: 'business',
          color: 'amber',
          link: '/career/experience',
        }, // 🏢 → business
        {
          name: 'header.nav.career.contracts',
          icon: 'description',
          color: 'amber',
          link: '/career/contracts',
        }, // 📄 → description
        {
          name: 'header.nav.career.networking',
          icon: 'handshake',
          color: 'amber',
          link: '/career/networking',
        }, // 🤝 → handshake (necesita Material Icons Extended)
        {
          name: 'header.nav.career.plan',
          icon: 'timeline',
          color: 'amber',
          link: '/career/plan',
        }, // 🎯 → timeline
      ],
    },
    {
      id: 'finanzas',
      name: 'header.nav.financenav',
      icon: 'attach_money', // 💰 → attach_money
      color: 'green',
      dropdown: [
        {
          name: 'header.nav.finance.budget',
          icon: 'pie_chart',
          color: 'green',
          link: '/finance/budget',
        }, // 📊 → pie_chart
        {
          name: 'header.nav.finance.income',
          icon: 'payments',
          color: 'green',
          link: '/finance/income',
        }, // 💵 → payments
        {
          name: 'header.nav.finance.investments',
          icon: 'account_balance',
          color: 'green',
          link: '/finance/investments',
        }, // 🏦 → account_balance
        {
          name: 'header.nav.finance.goals',
          icon: 'savings',
          color: 'green',
          link: '/finance/goals',
        }, // 🎯 → savings
        {
          name: 'header.nav.finance.savings',
          icon: 'account_balance_wallet',
          color: 'green',
          link: '/finance/savings',
        }, // 💰 → account_balance_wallet
        {
          name: 'header.nav.finance.debts',
          icon: 'credit_card',
          color: 'green',
          link: '/finance/debts',
        }, // 💳 → credit_card
      ],
    },
    {
      id: 'salud',
      name: 'header.nav.healthnav',
      icon: 'favorite', // ❤️ → favorite
      color: 'red',
      dropdown: [
        {
          name: 'header.nav.health.exercise',
          icon: 'fitness_center',
          color: 'red',
          link: '/health/exercise',
        }, // 💪 → fitness_center
        {
          name: 'header.nav.health.nutrition',
          icon: 'restaurant',
          color: 'red',
          link: '/health/nutrition',
        }, // 🥗 → restaurant
        {
          name: 'header.nav.health.rest',
          icon: 'hotel',
          color: 'red',
          link: '/health/rest',
        }, // 😴 → hotel (o bed)
        {
          name: 'header.nav.health.mental',
          icon: 'psychology',
          color: 'red',
          link: '/health/mental',
        }, // 🧠 → psychology
        {
          name: 'header.nav.health.checkups',
          icon: 'medical_services',
          color: 'red',
          link: '/health/checkups',
        }, // 🏥 → medical_services
        {
          name: 'header.nav.health.habits',
          icon: 'checklist',
          color: 'red',
          link: '/health/habits',
        }, // 📝 → checklist
      ],
    },
  ];

  userNav = [
    { name: 'userNav.profile', icon: 'person', link: '/profile' },
    { name: 'userNav.account', icon: 'settings', link: '/settings' },
  ];
  today: any;

  constructor(
    private el: ElementRef,
    public auth: AuthService,
    public userService: UserService,
    public router: Router,
    private baseService: BaseService,
    public i18nService: I18nService,
  ) {
    // initialize theme based on saved preference
    const saved = localStorage.getItem('lm_theme') || 'light';
    this.applyTheme(saved);
    if (localStorage.getItem('lm_compact') === '1')
      document.body.classList.add('compact');
  }
  ngOnInit(): void {
    this.getData();
    this.getNotifications();

    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system: any) => {
        if (system) {
          this.today = system.actualityAt;
          this.getNotifications();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // Abrir el dropdown de un menú específico
  openMenuId: string | null = null;
  headerHover = false; // indica si el ratón está sobre el header
  notification: any;
  openSection(id: string) {
    this.openMenuId = id;
    this.headerHover = true;
  }

  closeSection() {
    this.openMenuId = null;
    this.headerHover = false;
  }
  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    if (!this.el.nativeElement.contains(e.target)) {
      this.optionsOpen = false;
    }
  }

  toggleOptions(evt?: Event) {
    if (evt) evt.stopPropagation();
    this.optionsOpen = !this.optionsOpen;
  }

  toggleMenu(id: string, event?: Event) {
    event?.stopPropagation();
    this.openMenuId = this.openMenuId === id ? null : id;
  }

  closeMenu() {
    this.openMenuId = null;
  }
  async onLogin() {
    this.showModal = true;
  }

  async onCreateAccount() {
    const username = prompt('Choose a username', 'newplayer');
    if (username) await this.auth.register({ username, password: 'pass' });
  }

  async logout() {
    await this.userService.logout();
  }

  applyTheme(theme: string) {
    // remove theme classes
    document.documentElement.classList.remove(
      'dark',
      'dark2',
      'theme-indigo',
      'theme-indigo2',
      'theme-emerald',
      'theme-emerald2',
      'theme-rose',
      'theme-rose2',
      'theme-sapphire',
      'theme-sapphire2',
      'theme-teal',
      'theme-amber',
    );
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else if (theme !== 'light')
      document.documentElement.classList.add(`theme-${theme}`);
    localStorage.setItem('lm_theme', theme);
  }

  toggleDark() {
    this.applyTheme('dark');
  }

  setLight() {
    this.applyTheme('light');
  }

  toggleCompact() {
    const isCompact = document.body.classList.toggle('compact');
    localStorage.setItem('lm_compact', isCompact ? '1' : '0');
  }
  // Añade estas propiedades a tu componente
  showSearchBar = false;
  searchQuery = '';
  showSearchSuggestions = false;
  searchSuggestions: string[] = [
    'Configuración',
    'Perfil',
    'Calendario',
    'Notificaciones',
  ];

  showCalendarDropdown = false;
  upcomingEventsCount = 3;
  upcomingEvents = [
    {
      id: 1,
      title: 'Reunión de equipo',
      date: 'Hoy',
      time: '15:00',
      color: '#3b82f6',
    },
    {
      id: 2,
      title: 'Entrega de proyecto',
      date: 'Mañana',
      time: '10:00',
      color: '#10b981',
    },
    {
      id: 3,
      title: 'Cita con cliente',
      date: 'Viernes',
      time: '11:30',
      color: '#8b5cf6',
    },
  ];

  showNotificationsDropdown = false;
  unreadNotifications = 5;
  notifications = [
    {
      id: 1,
      type: 'message',
      title: 'Nuevo mensaje',
      message: 'Juan te envió un mensaje',
      time: 'Hace 5 min',
      read: false,
    },
    {
      id: 2,
      type: 'event',
      title: 'Recordatorio',
      message: 'Reunión en 30 minutos',
      time: 'Hace 1 hora',
      read: false,
    },
    {
      id: 3,
      type: 'system',
      title: 'Actualización',
      message: 'Nueva versión disponible',
      time: 'Hace 2 horas',
      read: true,
    },
    {
      id: 4,
      type: 'achievement',
      title: 'Logro desbloqueado',
      message: 'Completaste 10 tareas',
      time: 'Ayer',
      read: true,
    },
  ];

  // Métodos para el header
  toggleSearch(): void {
    this.showSearchBar = !this.showSearchBar;
    if (this.showSearchBar) {
      this.showCalendarDropdown = false;
      this.showNotificationsDropdown = false;
    }
  }

  performSearch(): void {
    if (this.searchQuery.trim()) {
      console.log('Buscando:', this.searchQuery);
      // Implementa la lógica de búsqueda aquí
      this.showSearchBar = false;
      this.searchQuery = '';
    }
  }

  selectSuggestion(suggestion: string): void {
    this.searchQuery = suggestion;
    this.performSearch();
  }

  toggleCalendar(): void {
    this.showCalendarDropdown = !this.showCalendarDropdown;
    if (this.showCalendarDropdown) {
      this.showSearchBar = false;
      this.showNotificationsDropdown = false;
      this.optionsOpen = false;
    }
  }

  goToCalendar(): void {
    this.showCalendarDropdown = false;
    this.router.navigate(['/calendar']);
  }

  viewEvent(event: any): void {
    console.log('Ver evento:', event);
    this.showCalendarDropdown = false;
  }

  addNewEvent(): void {
    this.showCalendarDropdown = false;
    // Implementa lógica para añadir nuevo evento
    this.router.navigate(['/calendar']);
  }

  toggleNotifications(): void {
    this.showNotificationsDropdown = !this.showNotificationsDropdown;
    if (this.showNotificationsDropdown) {
      this.showSearchBar = false;
      this.showCalendarDropdown = false;
      this.optionsOpen = false;
    }
  }

  markAllAsRead(): void {
    this.notifications.forEach((n) => (n.read = true));
    this.unreadNotifications = 0;
  }

  openNotification(notification: any): void {
    console.log('Abrir notificación:', notification);
    if (!notification.read) {
      notification.read = true;
      this.unreadNotifications--;
    }
    this.showNotificationsDropdown = false;
    this.notification = notification;
    this.router.navigate(['/notifications-admin']);
  }

  viewAllNotifications(): void {
    this.showNotificationsDropdown = false;
    this.router.navigate(['/notifications-admin']);
  }

  getNotificationIcon(type: string): string {
    const icons = {
      message: 'chat',
      event: 'event',
      system: 'info',
      achievement: 'emoji_events',
    };
    return icons[type as keyof typeof icons] || 'notifications';
  }

  getNotificationIconClass(type: string): string {
    const classes = {
      message: 'bg-blue-100 text-blue-600',
      event: 'bg-green-100 text-green-600',
      system: 'bg-gray-100 text-gray-600',
      achievement: 'bg-yellow-100 text-yellow-600',
    };
    return classes[type as keyof typeof classes] || 'bg-gray-100 text-gray-600';
  }

  getUserInitials(): string {
    const name = this.userService.user?.persons.name || 'U';
    return name
      .split(' ')
      .map((n: any) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getUserRole(): string {
    // Implementa lógica para obtener el rol del usuario
    return 'Usuario Premium';
  }

  getUserEmail(): string {
    return this.userService.user?.email || 'usuario@ejemplo.com';
  }

  openSettings(): void {
    this.optionsOpen = false;
    this.router.navigate(['/settings']);
  }

  toggleThemeMenu(): void {
    // Implementa lógica para abrir menú de temas
    this.optionsOpen = false;
    // Puedes abrir un modal o navegar a la página de temas
    this.router.navigate(['/settings'], { queryParams: { tab: 'theme' } });
  }

  // Asegúrate de cerrar todos los dropdowns al hacer clic fuera
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.relative')) {
      this.showSearchBar = false;
      this.showCalendarDropdown = false;
      this.showNotificationsDropdown = false;
      this.optionsOpen = false;
    }
  }

  getData() {
    const url: string = endpoint + 'systems/uid/' + this.userService.user?.id;
    this.baseService
      .getItems(url)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.userService.system = resp;
          this.today = this.userService.system.actualityAt;
        },
        error: (error) => {},
      });
  }
  getNotifications() {
    const url: string =
      endpoint + 'notifications/unread/' + this.userService.user?.persons?.id;
    this.baseService
      .getItems(url)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.notifications = resp.notifications;
          this.unreadNotifications = this.notifications.filter(
            (n) => !n.read,
          ).length;
        },
        error: (error) => {},
      });
  }

  // Añade esta propiedad junto a las otras declaraciones
themeOptions = [
  { id: 'light', name: 'Claro', icon: 'light_mode', color: 'light' },
  { id: 'dark', name: 'Oscuro', icon: 'dark_mode', color: 'dark' },
  { id: 'indigo', name: 'Indigo Claro', icon: 'palette', color: 'indigo' },
  { id: 'indigo2', name: 'Indigo Oscuro', icon: 'palette', color: 'indigo' },
  { id: 'emerald', name: 'Emerald Claro', icon: 'palette', color: 'emerald' },
  { id: 'emerald2', name: 'Emerald Oscuro', icon: 'palette', color: 'emerald' },
  { id: 'rose', name: 'Rose Claro', icon: 'palette', color: 'rose' },
  { id: 'rose2', name: 'Rose Oscuro', icon: 'palette', color: 'rose' },
];

showThemeDropdown = false;
currentTheme = localStorage.getItem('lm_theme') || 'light';

// Añade estos métodos
toggleThemeDropdown(event: Event): void {
  event.stopPropagation();
  this.showThemeDropdown = !this.showThemeDropdown;
  if (this.showThemeDropdown) {
    this.showSearchBar = false;
    this.showCalendarDropdown = false;
    this.showNotificationsDropdown = false;
    this.optionsOpen = false;
  }
}
settings: UserSettings = {
    theme: 'light',
    notifications: true,
    compactMode: false,
    soundEnabled: true,
    autoSave: true,
    language: 'es',
    fontSize: 'medium',
  };
selectTheme(themeId: string): void {
  this.currentTheme = themeId;
  this.applyTheme(themeId);
  this.settings.theme = themeId;
    this.applyTheme(themeId);
        localStorage.setItem('userSettings', JSON.stringify(this.settings));

  this.showThemeDropdown = false;

}
getThemeIcon(): string {
  const theme = this.themeOptions.find(t => t.id === this.currentTheme);
  return theme?.icon || 'palette';
}

getThemeName(): string {
  const theme = this.themeOptions.find(t => t.id === this.currentTheme);
  return theme?.name || 'Tema';
}
}
