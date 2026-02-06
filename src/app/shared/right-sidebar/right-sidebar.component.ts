import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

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
  value: string;
  icon: string;
  color: string;
  change?: string;
}

@Component({
  selector: 'app-right-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss']
})
export class RightSidebarComponent implements OnInit {
  // Estadísticas del jugador
  playerStats: StatCard[] = [
    { title: 'Nivel', value: '5', icon: 'trending_up', color: 'blue', change: '+2 este mes' },
    { title: 'Dinero', value: '€12,500', icon: 'account_balance', color: 'emerald', change: '+€1,200' },
    { title: 'Energía', value: '85/100', icon: 'bolt', color: 'amber', change: '-15 hoy' },
    { title: 'Reputación', value: '78%', icon: 'star', color: 'purple', change: '+5%' }
  ];

  // Misiones activas
  activeQuests: Quest[] = [
    { id: 'q1', title: 'Primer Empleo', description: 'Consigue tu primer trabajo', progress: 60, reward: '€1,000', status: 'active' },
    { id: 'q2', title: 'Educación Básica', description: 'Completa la educación secundaria', progress: 40, reward: 'XP +500', status: 'active' },
    { id: 'q3', title: 'Ahorro Inicial', description: 'Ahorra €5,000', progress: 25, reward: 'Bono +10%', status: 'active' },
    { id: 'q4', title: 'Red Social', description: 'Conecta con 20 personas', progress: 80, reward: 'Habilidad +1', status: 'active' }
  ];

  // Próximos eventos
  upcomingEvents = [
    { time: 'En 2 horas', title: 'Entrevista de trabajo', type: 'empleo' },
    { time: 'Mañana', title: 'Examen final', type: 'educacion' },
    { time: 'En 3 días', title: 'Reunión familiar', type: 'social' }
  ];

  // Recursos disponibles
  resources = {
    actionPoints: 5,
    skillPoints: 3,
    dailyActions: 2,
    weeklyGoals: 4
  };

  // Método para comenzar juego
  startGame(): void {
    console.log('¡Comenzando juego!');
    // Aquí iría la lógica para comenzar el juego
    // Por ejemplo: navegar a la siguiente escena, cargar contenido, etc.
    alert('¡El juego comienza ahora!');
  }

  // Método para completar misión
  completeQuest(questId: string): void {
    const quest = this.activeQuests.find(q => q.id === questId);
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
      green: 'text-green-500 bg-green-500/10'
    };
    return colorMap[color] || 'text-gray-500 bg-gray-500/10';
  }

  // Obtener clase para el tipo de evento
  getEventTypeClass(type: string): string {
    const typeMap: { [key: string]: string } = {
      empleo: 'bg-blue-500/20 text-blue-300',
      educacion: 'bg-purple-500/20 text-purple-300',
      social: 'bg-amber-500/20 text-amber-300',
      finanzas: 'bg-emerald-500/20 text-emerald-300'
    };
    return typeMap[type] || 'bg-gray-500/20 text-gray-300';
  }

  // Obtener ícono para el tipo de evento
  getEventIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
      empleo: 'work',
      educacion: 'school',
      social: 'groups',
      finanzas: 'account_balance'
    };
    return iconMap[type] || 'event';
  }

  ngOnInit(): void {
    console.log('Right Sidebar inicializado');
  }
}
