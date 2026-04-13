import { Character } from './../../core/interfaces';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { UserService } from '../../models/services/users/users.service';
import { sumarUnDia } from '../../core/utils';
import { SpinnerComponent } from '../spinner/spinner.component';
import { Subject, takeUntil } from 'rxjs';
import { FechaEsPipe } from '../../core/pipe/fecha-es-pipe';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { I18nService } from '../../core/services/i18n.service';
import { ProgressModalComponent } from '../progress-modal/progress-modal.component';
import { Router } from '@angular/router';
import { DaysweekPipe } from '../../core/pipe/dayweek.pipe';
const endpoint = environment.baseUrlSpring;

interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  reward: string;
  status: 'active' | 'completed' | 'locked';
}

interface StatCard {
  title: string;
  value: any[];
  icon: string;
  color: string;
  change?: string;
}

@Component({
  selector: 'app-right-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    FechaEsPipe,
    DaysweekPipe,
    TranslatePipe,
    ProgressModalComponent,
  ],
  providers: [DatePipe],
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss'],
})
export class RightSidebarComponent implements OnInit, OnDestroy {
  @Input() rightPanelOpen = true; // Estado recibido del padre
  @Output() toggleRightPanel = new EventEmitter<void>(); // Evento para cambiar estado
  private destroy$ = new Subject<void>();
  pa = 5;
  toDay: Date = new Date();
  // Estadísticas del jugador
  playerStats: StatCard[] = [];

  // Misiones activas
  activeQuests: Quest[] = [];

  // Próximos eventos
  upcomingEvents: { time: string; title: string; type: string }[] = [];

  // Recursos disponibles
  resources = {
    actionPoints: 5,
    skillPoints: 3,
    dailyActions: 2,
    weeklyGoals: 4,
  };
  isLoading = false;
  character: Character | null = null;
  progress = false;
  constructor(
    private baseService: BaseService,
    private userService: UserService,
    private translateService: I18nService,
    private datePipe: DatePipe,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.userService.system?.actualityAt) {
      this.toDay = new Date(this.userService.system.actualityAt);
    }
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons || null;
        this.updateStats(); // 👈 clave
      });

    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 5;
      this.updateStats(); // 👈 también aquí
    });
    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.userService.system?.actualityAt) {
          this.toDay = new Date(this.userService.system.actualityAt);
          this.updateStats(); // 👈 importante para refrescar UI
        }
      });
    this.initializeTranslations();

    // Suscribirse a cambios de idioma para actualizar traducciones
    this.translateService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.initializeTranslations();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeTranslations(): void {
    this.playerStats = [
      {
        title: this.translateService.translate('rightSidebar.hour'),
        value: [this.datePipe.transform(this.toDay, 'HH:mm')],
        icon: 'trending_up',
        color: 'blue',
        change: this.translateService.translate('rightSidebar.paChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.balance'),
        value: ['€12,500'],
        icon: 'account_balance',
        color: 'emerald',
        change: this.translateService.translate('rightSidebar.balanceChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.energy'),
        value: ['85/100'],
        icon: 'bolt',
        color: 'amber',
        change: this.translateService.translate('rightSidebar.energyChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.stress'),
        value: ['78%'],
        icon: 'star',
        color: 'purple',
        change: this.translateService.translate('rightSidebar.stressChange'),
      },
    ];

    this.activeQuests = [
      {
        id: 'q1',
        title: this.translateService.translate('rightSidebar.firstJob'),
        description: this.translateService.translate(
          'rightSidebar.firstJobDesc',
        ),
        progress: 60,
        reward: '€1,000',
        status: 'active',
      },
      {
        id: 'q2',
        title: this.translateService.translate('rightSidebar.basicEducation'),
        description: this.translateService.translate(
          'rightSidebar.basicEducationDesc',
        ),
        progress: 40,
        reward: 'XP +500',
        status: 'active',
      },
      {
        id: 'q3',
        title: this.translateService.translate('rightSidebar.initialSavings'),
        description: this.translateService.translate(
          'rightSidebar.initialSavingsDesc',
        ),
        progress: 25,
        reward: 'Bono +10%',
        status: 'active',
      },
      {
        id: 'q4',
        title: this.translateService.translate('rightSidebar.socialNetwork'),
        description: this.translateService.translate(
          'rightSidebar.socialNetworkDesc',
        ),
        progress: 80,
        reward: 'Habilidad +1',
        status: 'active',
      },
    ];

    this.upcomingEvents = [
      {
        time: this.translateService.translate('rightSidebar.in2Hours'),
        title: this.translateService.translate('rightSidebar.jobInterview'),
        type: 'empleo',
      },
      {
        time: this.translateService.translate('rightSidebar.tomorrow'),
        title: this.translateService.translate('rightSidebar.finalExam'),
        type: 'educacion',
      },
      {
        time: this.translateService.translate('rightSidebar.in3Days'),
        title: this.translateService.translate('rightSidebar.familyMeeting'),
        type: 'social',
      },
    ];
  }
  // Método para comenzar juego
  advance(): void {
    this.isLoading = true;
    this.progress = true;
    // const uid = this.userService.user?.id;
    // const url: string = endpoint + 'systems/' + uid;
    // const system: any = {
    //   uid,
    //   actualityAt: sumarUnDia(this.userService.system.actualityAt),
    // };
    // this.baseService.putItem(url, system).subscribe({
    //   next: (resp: any) => {
    //     this.userService.system = resp;
    //     setTimeout(() => {
    //       this.userService.pa = 5;
    //       this.isLoading = false;
    //     }, 5000);
    //   },
    //   error: (error) => {},
    // });
  }

  // Método para completar misión
  completeQuest(questId: string): void {
    const quest = this.activeQuests.find((q) => q.id === questId);
    if (quest && quest.status === 'active') {
      quest.status = 'completed';
      quest.progress = 100;
      console.log(`Misión completada: ${quest.title}`);
    }
  }

  // Método para ver detalles de misión
  viewQuestDetails(quest: Quest): void {
    console.log('Detalles de misión:', quest);
    // Aquí podrías abrir un modal o navegar a una página de detalles
  }

  // Método para formatear porcentaje
  formatPercentage(value: number): string {
    return `${value}%`;
  }

  // Obtener clase CSS para el color
  getColorClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'text-blue-500 bg-blue-500/10',
      emerald: 'text-emerald-500 bg-emerald-500/10',
      amber: 'text-amber-500 bg-amber-500/10',
      purple: 'text-purple-500 bg-purple-500/10',
      red: 'text-red-500 bg-red-500/10',
      green: 'text-green-500 bg-green-500/10',
    };
    return colorMap[color] || 'text-gray-500 bg-gray-500/10';
  }

  // Obtener clase para el tipo de evento
  getEventTypeClass(type: string): string {
    const typeMap: Record<string, string> = {
      empleo: 'bg-blue-500/20 text-blue-300',
      educacion: 'bg-purple-500/20 text-purple-300',
      social: 'bg-amber-500/20 text-amber-300',
      finanzas: 'bg-emerald-500/20 text-emerald-300',
    };
    return typeMap[type] || 'bg-gray-500/20 text-gray-300';
  }

  // Obtener ícono para el tipo de evento
  getEventIcon(type: string): string {
    const iconMap: Record<string, string> = {
      empleo: 'work',
      educacion: 'school',
      social: 'groups',
      finanzas: 'account_balance',
    };
    return iconMap[type] || 'event';
  }

  private updateStats(): void {
    this.playerStats = [
      {
        title: 'PA',
        value: [this.datePipe.transform(this.toDay, 'HH:mm')],
        icon: 'trending_up',
        color: 'blue',
        change: '+2 este mes',
      },
      {
        title: 'Balance',
        value: [this.character?.accounts[0]?.balance + ' €' || '€0'],
        icon: 'account_balance',
        color: 'emerald',
        change: '+€1,200',
      },
      {
        title: 'Energía',
        value: [`${this.character?.stats.energy}/100`],
        icon: 'bolt',
        color: 'amber',
        change: '-15 hoy',
      },
      {
        title: 'Estrés',
        value: [this.character?.stats.stress || '100/100'],
        icon: 'star',
        color: 'purple',
        change: '+5%',
      },
    ];
  }

  closeProgress(): void {
    this.userService.reloadData();
    setTimeout(() => {
      this.progress = false;
    }, 1000);
  }

  getPa(): number {
    return this.userService.system.pa ?? 0;
  }
}
