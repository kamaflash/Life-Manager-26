import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../models/services/users/users.service';
import { Account, Character, FormConfig } from '../../core/interfaces';
import { DIFFICULTY_LABEL, TRAINING_STATUS_LABEL, TRAINING_TYPE_LABEL } from '../../core/constantes';
import { ModalComponent } from "../../shared/modal/modal.component";
import { FormDynamicComponent } from "../../shared/form-dynamic/form-dynamic.component";
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
const endpoint = environment.baseUrlSpring + 'characters/';
@Component({
  selector: 'app-profile',
  imports: [CommonModule, ModalComponent, FormDynamicComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit, OnChanges {
  @Input() character!: Character;
TRAINING_TYPE_LABEL = TRAINING_TYPE_LABEL;
DIFFICULTY_LABEL = DIFFICULTY_LABEL;
TRAINING_STATUS_LABEL = TRAINING_STATUS_LABEL;
  // Sistema de pestañas
  activeTab: string = 'summary';
  tabs = [
    { id: 'summary', label: 'Resumen', icon: 'dashboard' },
    { id: 'skills', label: 'Habilidades', icon: 'psychology' },
    { id: 'finances', label: 'Finanzas', icon: 'account_balance' },
    { id: 'education', label: 'Educación', icon: 'school' },
    { id: 'work', label: 'Trabajo', icon: 'work', disabled: true },
    { id: 'relationships', label: 'Relaciones', icon: 'people', disabled: true },
    { id: 'family', label: 'Familia', icon: 'family_restroom', disabled: true },
    { id: 'inventory', label: 'Inventario', icon: 'inventory', disabled: true }
  ];
  showModal:boolean = false;
actionTitle:any = []

  // Para almacenar cálculos financieros
  financialSummary = {
    totalBalance: 0,
    totalMonthlyIncome: 0,
    totalMonthlyExpenses: 0,
    netMonthlyBalance: 0,
    totalSavings: 0,
    totalDebt: 0,
    accountsCount: 0
  };

  Math = Math;
characterConfig: FormConfig = {
    sections: [
      // Sección 1: Información Básica
      {
        fields: [
          {
            name: 'name',
            label: 'Nombre completo',
            type: 'text',
            icon: 'badge',
            placeholder: 'Ej: Carlos Rodríguez Pérez',
            required: true,
            fullWidth: true,
            max: 50,
          },
          {
            name: 'button',
            label: 'Aceptar',
            type: 'submit-button',
          },
        ],
      },
    ],

    columns: 2,
    showProgress: false,
    currentStep: 1,
    totalSteps: 9,
    showSocialLogin: false,
  };
  isLoading: boolean = false;
initialData = {
};
  constructor(private router: Router, private userService: UserService, private baseService: BaseService) {}

  ngOnInit(): void {
    if (!this.character) {
      this.loadCharacter();
    } else {
      this.calculateFinancialSummary();
    }
  }

  ngOnChanges(): void {
    if (this.character) {
      this.calculateFinancialSummary();
    }
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  // ============= CÁLCULOS FINANCIEROS =============

  private calculateFinancialSummary(): void {
    if (!this.character?.accounts) {
      this.financialSummary = {
        totalBalance: 0,
        totalMonthlyIncome: 0,
        totalMonthlyExpenses: 0,
        netMonthlyBalance: 0,
        totalSavings: 0,
        totalDebt: 0,
        accountsCount: 0
      };
      return;
    }

    let totalBalance = 0;
    let totalMonthlyIncome = 0;
    let totalMonthlyExpenses = 0;
    let totalSavings = 0;
    let totalDebt = 0;

    this.character.accounts.forEach(account => {
      // Sumar balance
      totalBalance += account.balance;

      // Sumar ahorros y deudas
      if (account.savings) totalSavings += account.savings;
      if (account.debt) totalDebt += account.debt;

      // Calcular ingresos mensuales
      account.incomes.forEach(income => {
        if (income.active) {
          totalMonthlyIncome += this.calculateMonthlyAmount(income.amount, income.frequency);
        }
      });

      // Calcular gastos mensuales
      account.expenses.forEach(expense => {
        if (expense.active) {
          totalMonthlyExpenses += this.calculateMonthlyAmount(expense.amount, expense.frequency);
        }
      });
    });

    this.financialSummary = {
      totalBalance,
      totalMonthlyIncome,
      totalMonthlyExpenses,
      netMonthlyBalance: totalMonthlyIncome - totalMonthlyExpenses,
      totalSavings,
      totalDebt,
      accountsCount: this.character.accounts.length
    };
  }

  private calculateMonthlyAmount(amount: number, frequency: string): number {
    switch (frequency) {
      case 'DAILY':
        return amount * 30;
      case 'WEEKLY':
        return amount * 4;
      case 'MONTHLY':
        return amount;
      case 'YEARLY':
        return amount / 12;
      case 'ONE_TIME':
        return amount / 12; // Distribuido en un año
      default:
        return amount;
    }
  }

  // ============= MÉTODOS DE UTILIDAD PARA DATOS =============

  getCharacterEmoji(character: Character): string {
    const emojiMap: { [key: string]: string } = {
      male: '👨',
      female: '👩',
      nonbinary: '🧑',
      unspecified: '😊'
    };
    return emojiMap[character.gender] || '👤';
  }

  getGenderLabel(gender: string): string {
    const labels: { [key: string]: string } = {
      male: 'Hombre',
      female: 'Mujer',
      nonbinary: 'No binario',
      unspecified: 'Prefiero no decirlo'
    };
    return labels[gender] || gender;
  }

  getMainStats() {
    const { intelligence, charisma, creativity, resilience, health } = this.character.stats;
    return [
      { label: 'Inteligencia', value: intelligence },
      { label: 'Carisma', value: charisma },
      { label: 'Creatividad', value: creativity },
      { label: 'Resiliencia', value: resilience },
      { label: 'Salud', value: health }
    ];
  }

  getSecondaryStats() {
    const { energy, happiness, stress, finances } = this.character.stats;
    return [
      { label: 'Energía', value: energy },
      { label: 'Felicidad', value: happiness },
      { label: 'Estrés', value: stress },
      { label: 'Finanzas', value: finances }
    ];
  }

  getStatColorClass(value: number): string {
    if (value >= 70) return 'theme-status-good-text';
    if (value >= 40) return 'theme-status-warning-text';
    return 'theme-status-bad-text';
  }

  getSkillsArray() {
    return Object.values(this.character.skills);
  }

  getSkillLabel(skillKey: string | null | undefined): string {
    if (!skillKey) {
      return '—';
    }

    const labels: { [key: string]: string } = {
      math_logic: 'Matemáticas y Lógica',
      creativity: 'Creatividad',
      responsibility: 'Responsibilidad',
      basic_computer: 'Informática Básica',
      basic_programming: 'Programación Básica',
      verbal_communication: 'Comunicación Verbal',
      teamwork: 'Trabajo en Equipo',
      adaptability: 'Adaptabilidad',
      leadership: 'Liderazgo',
      problem_solving: 'Resolución de Problemas',
      office: 'Ofimática',
      graphic_design: 'Diseño Gráfico',
      mechanics: 'Mecánica',
      electricity: 'Electricidad',
      cooking: 'Cocina',
      languages: 'Idiomas',
    };

    return labels[skillKey] || skillKey.replace(/_/g, ' ').toUpperCase();
  }

  getSkillIcon(skillKey: string): string {
    const icons: { [key: string]: string } = {
      math_logic: 'calculate',
      creativity: 'palette',
      responsibility: 'assignment_turned_in',
      basic_computer: 'computer',
      basic_programming: 'code',
      verbal_communication: 'record_voice_over',
      teamwork: 'group',
      adaptability: 'sync',
      leadership: 'star',
      problem_solving: 'psychology',
      office: 'description',
      graphic_design: 'brush',
      mechanics: 'build',
      electricity: 'bolt',
      cooking: 'restaurant',
      languages: 'translate'
    };
    return icons[skillKey] || 'psychology';
  }

  getInterestGroups() {
    const careerInterests = this.character.interests.filter(interest =>
      ['technology', 'health', 'construction', 'business', 'creative',
       'social', 'science', 'hospitality'].includes(interest)
    );

    const longTermGoals = this.character.interests.filter(interest =>
      ['stable_career', 'own_business', 'travel', 'family',
       'contribute', 'recognition', 'work_life_balance', 'financial_independence'].includes(interest)
    );

    const shortTermGoals = this.character.interests.filter(interest =>
      ['finish_studies', 'learn_skill', 'first_job', 'save_money',
       'improve_grades', 'new_friends', 'extracurricular', 'future_decisions'].includes(interest)
    );

    const groups = [];

    if (careerInterests.length > 0) {
      groups.push({
        category: 'Intereses Profesionales',
        items: careerInterests
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: 'Metas a Largo Plazo',
        items: longTermGoals
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: 'Metas Inmediatas',
        items: shortTermGoals
      });
    }

    return groups;
  }

  getInterestLabel(interestKey: string): string {
    const labels: { [key: string]: string } = {
      // Intereses profesionales
      technology: 'Tecnología',
      health: 'Salud',
      construction: 'Construcción',
      business: 'Negocios',
      creative: 'Creativo',
      social: 'Social',
      science: 'Ciencia',
      hospitality: 'Hostelería',

      // Metas a largo plazo
      stable_career: 'Carrera estable',
      own_business: 'Negocio propio',
      travel: 'Viajar',
      family: 'Formar familia',
      contribute: 'Contribuir a sociedad',
      recognition: 'Reconocimiento profesional',
      work_life_balance: 'Equilibrio vida-trabajo',
      financial_independence: 'Independencia financiera',

      // Metas inmediatas
      finish_studies: 'Terminar estudios',
      learn_skill: 'Aprender habilidad',
      first_job: 'Primer trabajo',
      save_money: 'Ahorrar dinero',
      improve_grades: 'Mejorar notas',
      new_friends: 'Nuevos amigos',
      extracurricular: 'Actividades extra',
      future_decisions: 'Decisiones futuras'
    };
    return labels[interestKey] || interestKey.replace('_', ' ');
  }

  getEducationTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      high_school: 'Secundaria',
      vocational_training: 'Formación Profesional',
      not_studying: 'Sin estudiar',
      university: 'Universidad'
    };
    return labels[type] || type;
  }

  // ============= MÉTODOS DE CÁLCULO =============

  getTotalSkills(): number {
    return Object.keys(this.character.skills).length;
  }

  getUnlockedSkills(): number {
    return Object.values(this.character.skills).filter(skill => !skill.locked).length;
  }

  getAverageSkillLevel(): number {
    const skills = Object.values(this.character.skills);
    if (skills.length === 0) return 0;
    const total = skills.reduce((sum, skill) => sum + skill.level, 0);
    return Math.round(total / skills.length);
  }

  getTotalXP(): number {
    return Object.values(this.character.skills).reduce((sum, skill) => sum + skill.xp, 0);
  }

  calculateEducationalPotential(): number {
    const educationScore = this.character.education.length > 0 ? 2 : 1;
    const intelligenceScore = Math.floor(this.character.stats.intelligence / 33);
    return Math.min(educationScore + intelligenceScore, 3);
  }

  calculateFinancialCapacity(): number {
    // Usar datos reales de finanzas
    const financeScore = Math.min(Math.floor(this.character.stats.finances / 25), 3);
    const hasBusinessSkills = Object.keys(this.character.skills).some(skill =>
      ['math_logic', 'responsibility'].includes(skill)
    );
    const skillBonus = hasBusinessSkills ? 1 : 0;
    return Math.min(financeScore + skillBonus, 3);
  }

  calculateCareerCompatibility(): number {
    let score = 5;

    const relevantSkills = Object.keys(this.character.skills).filter(skill =>
      !['basic_computer', 'basic_programming'].includes(skill)
    ).length;
    score += Math.min(relevantSkills, 3);

    if (this.character.education.length > 0) score += 2;

    const hasCareerInterests = this.character.interests.some(interest =>
      ['technology', 'health', 'construction', 'business', 'creative',
       'social', 'science', 'hospitality'].includes(interest)
    );
    if (!hasCareerInterests) score -= 2;

    return Math.min(Math.max(score, 1), 10);
  }

  // ============= MÉTODOS PARA FINANZAS =============

  getFinancialHealth(): string {
    const netBalance = this.financialSummary.netMonthlyBalance;
    const debt = this.financialSummary.totalDebt;
    const savings = this.financialSummary.totalSavings;

    if (netBalance > 1000 && debt === 0 && savings > 5000) return 'Excelente';
    if (netBalance > 0 && debt < 1000) return 'Bueno';
    if (netBalance > -500 && debt < 5000) return 'Regular';
    if (netBalance > -1000) return 'Precario';
    return 'Crítico';
  }

  getFinancialHealthColor(): string {
    const health = this.getFinancialHealth();
    const colors: { [key: string]: string } = {
      'Excelente': 'theme-status-good-text',
      'Bueno': 'theme-status-good-text',
      'Regular': 'theme-status-warning-text',
      'Precario': 'theme-status-warning-text',
      'Crítico': 'theme-status-bad-text'
    };
    return colors[health] || 'theme-text';
  }

  getPrimaryAccount(): Account | undefined {
    return this.character.accounts.find(acc => acc.ownerId === parseInt(this.character.id)) ||
           this.character.accounts[0];
  }

  // ============= MÉTODOS DE UTILIDAD =============

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  // ============= MÉTODOS DE NAVEGACIÓN Y ACCIONES =============

  goBack(): void {
    this.router.navigate(['/characters']);
  }

  editCharacter(): void {
    this.showModal=true
  }

  startGame(): void {
    this.router.navigate(['/game/start'], {
      queryParams: { characterId: this.character.id }
    });
  }

  viewChallenges(): void {
    this.router.navigate(['/challenges'], {
      queryParams: { characterId: this.character.id }
    });
  }

  shareCharacter(): void {
    console.log('Compartiendo personaje:', this.character.id);
    // Implementar lógica real aquí
  }

  saveCharacter(): void {
    console.log('Guardando personaje:', this.character.id);
    // Implementar lógica real aquí
  }

  loadCharacter(): void {
    this.character = this.userService.user?.persons || null;
    this.initialData = {
  name: this.character.name,
};
    if (this.character) {
      this.calculateFinancialSummary();
    }
  }

  viewFinancialDetails(): void {
    this.router.navigate(['/finances'], {
      queryParams: { characterId: this.character.id }
    });
  }

  viewAccountDetails(accountId: number): void {
    this.router.navigate(['/account', accountId]);
  }

  // ============= MÉTODOS PARA FUTURAS FUNCIONALIDADES =============

  getWorkExperience() {
    // Futuro: retornar experiencia laboral
    return [];
  }

  getRelationships() {
    // Futuro: retornar relaciones/amistades
    return [];
  }

  getFamilyMembers() {
    // Futuro: retornar miembros de familia
    return [];
  }

  getInventoryItems() {
    // Futuro: retornar items del inventario
    return [];
  }

  getActiveTabLabel(): string {
  const tab = this.tabs.find(t => t.id === this.activeTab);
  return tab ? tab.label : '';
}
getTopSkills(limit: number): any[] {
  const skills = this.getSkillsArray();
  if (!skills || skills.length === 0) return [];
  // Ordenar por nivel descendente y tomar los primeros 'limit'
  return skills
    .filter(s => !s.locked)       // Solo disponibles
    .sort((a, b) => b.level - a.level)
    .slice(0, limit);
}
closedModal() {
    this.userService.reloadData()
    this.showModal = false;
  }
  onFormSubmit(data: any): void {
    this.isLoading = true;
    const url:string = endpoint + this.userService.user?.persons.id
    const name = data.name
    this.baseService.putItem(url, name).subscribe((resp:any) => {
      this.character = resp
this.userService.reloadData();
setTimeout(() => {
          this.isLoading = false;
          this.showModal =false
        }, 3000);

    })
    // const character = this.mapFormToCharacter(data);
    // this.character = character;

    // this.baseService.postItem(endpoint, this.character).subscribe({
    //   next: (resp: any) => {
    //     if (resp) {
    //       if (this.userService.user) {
    //         this.userService.user.persons = resp;
    //       }
    //       this.router.navigate(['/index']);
    //     }
    //   },
    //   error: (error) => {
    //     console.log(error);
    //   },
    //   complete: () => {
    //     this.isLoading = false;
    //   },
    // });
    // console.log('Character to submit:', character);
  }
}
