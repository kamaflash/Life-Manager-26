import { Character } from './../../core/interfaces';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { UserService } from '../../models/services/users/users.service';
import { sumarUnDia } from '../../core/utils';
import { SpinnerComponent } from '../spinner/spinner.component';
import { Subject, takeUntil } from 'rxjs';
import { FechaEsPipe } from '../../core/pipe/fecha-es-pipe';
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
  imports: [CommonModule, SpinnerComponent, FechaEsPipe],
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss'],
})
export class RightSidebarComponent implements OnInit {
  @Input() rightPanelOpen: boolean = true; // Estado recibido del padre
  @Output() toggleRightPanel = new EventEmitter<void>(); // Evento para cambiar estado
  private destroy$ = new Subject<void>();
  pa: number = 5;
  toDay: Date = new Date();
  // Estadísticas del jugador
  playerStats: StatCard[] = [
    {
      title: 'PA',
      value: ['5'],
      icon: 'trending_up',
      color: 'blue',
      change: '+2 este mes',
    },
    {
      title: 'Balance',
      value: ['€12,500'],
      icon: 'account_balance',
      color: 'emerald',
      change: '+€1,200',
    },
    {
      title: 'Energía',
      value: ['85/100'],
      icon: 'bolt',
      color: 'amber',
      change: '-15 hoy',
    },
    {
      title: 'Reputación',
      value: ['78%'],
      icon: 'star',
      color: 'purple',
      change: '+5%',
    },
  ];

  // Misiones activas
  activeQuests: Quest[] = [
    {
      id: 'q1',
      title: 'Primer Empleo',
      description: 'Consigue tu primer trabajo',
      progress: 60,
      reward: '€1,000',
      status: 'active',
    },
    {
      id: 'q2',
      title: 'Educación Básica',
      description: 'Completa la educación secundaria',
      progress: 40,
      reward: 'XP +500',
      status: 'active',
    },
    {
      id: 'q3',
      title: 'Ahorro Inicial',
      description: 'Ahorra €5,000',
      progress: 25,
      reward: 'Bono +10%',
      status: 'active',
    },
    {
      id: 'q4',
      title: 'Red Social',
      description: 'Conecta con 20 personas',
      progress: 80,
      reward: 'Habilidad +1',
      status: 'active',
    },
  ];

  // Próximos eventos
  upcomingEvents = [
    { time: 'En 2 horas', title: 'Entrevista de trabajo', type: 'empleo' },
    { time: 'Mañana', title: 'Examen final', type: 'educacion' },
    { time: 'En 3 días', title: 'Reunión familiar', type: 'social' },
  ];

  // Recursos disponibles
  resources = {
    actionPoints: 5,
    skillPoints: 3,
    dailyActions: 2,
    weeklyGoals: 4,
  };
  isLoading: boolean = false;
  character: Character | null = null;
  constructor(
    private baseService: BaseService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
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
    this.userService.systemChange.subscribe(() => {
      if(this.userService.system.actualityAt) this.toDay = new Date(this.userService.system.actualityAt);
    }
    );
  }
  // Método para comenzar juego
  advance(): void {
    this.isLoading = true;
    const uid = this.userService.user?.id;
    const url: string = endpoint + 'systems/' + uid;
    const system: any = {
      uid,
      actualityAt: sumarUnDia(this.userService.system.actualityAt),
    };
    this.baseService.putItem(url, system).subscribe({
      next: (resp: any) => {
        this.userService.system = resp;
        setTimeout(() => {
          this.userService.pa = 5;
          this.isLoading = false;
        }, 5000);
      },
      error: (error) => {},
    });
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
    const colorMap: { [key: string]: string } = {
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
    const typeMap: { [key: string]: string } = {
      empleo: 'bg-blue-500/20 text-blue-300',
      educacion: 'bg-purple-500/20 text-purple-300',
      social: 'bg-amber-500/20 text-amber-300',
      finanzas: 'bg-emerald-500/20 text-emerald-300',
    };
    return typeMap[type] || 'bg-gray-500/20 text-gray-300';
  }

  // Obtener ícono para el tipo de evento
  getEventIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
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
        value: [this.pa],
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
        value: [this.character?.stats.energy || '100/100'],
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
}
