import { Component, OnInit, ViewChild } from '@angular/core';
import {
  CharacterExpenses,
  Education,
  FormConfig,
  ThemeOption,
  UserSettings,
} from '../../../core/interfaces';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../enviroments/environment';
import { Router } from '@angular/router';
import {
  EXPECTATIONS_DATA,
  FORMACION_PROFESIONAL,
  GENDER_OPTIONS_DATA,
  HIGH_SCHOOL,
  LIFE_GOAL_DATA_2,
  LIFE_GOALS_DATA,
  PROVINCIAS_ESPAÑA,
  SOFT_SKILLS_DATA,
  TECHNICAL_SKILLS_DATA,
} from '../../../core/constantes';
import { FormDynamicComponent } from '../../../shared/form-dynamic/form-dynamic.component';
import { CharacterPreview } from '../../../models/entities/player.model';
import { BaseService } from '../../../models/services/base/base-service.service';
import { UserService } from '../../../models/services/users/users.service';
import { Character, Stats } from '../../../models/entities/character.entity';
import { SkillState } from '../../../models/entities/skill.entity';
import { ProfileComponent } from '../../profile/profile.component';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { I18nService } from '../../../core/services/i18n.service';
import { Subscription } from 'rxjs';

const endpoint = environment.baseUrlSpring + 'characters';

@Component({
  selector: 'app-create-person',
  imports: [
    FormDynamicComponent,
    CommonModule,
    ProfileComponent,
    ModalComponent,
    TranslatePipe
  ],
  providers: [TranslatePipe],
  templateUrl: './create-person.component.html',
  styleUrl: './create-person.component.css',
})
export class CreatePersonComponent implements OnInit {
  avatars: string[] = [
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177829/esquzg9gchqja52tadtu.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fiw7cyczy4uqi4fs5kcs.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fks9zitcrxzlfrdjhlij.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/wlnyfenzatoajt5ruvkj.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/q30gt1sjifhartojrzyt.png',
  ];
  selectedAvatar: string | null = null;
  created = false;
  isLoading = false;
  character: any;
  private typingInterval: any;
  characterPreview: CharacterPreview = {
    fullName: 'Nuevo Personaje',
    avatar: '',
    age: 0,
    currentSituation: 'high_school',
    newIncome: 0,
    newExpense: 0,
    city: { label: 'Madrid', keyValue: 'madrid', avgRoomRent: 600 },
    residentialCity: 'si',
    careerInterest: 'technology',
    aspiration: 'university',
    economicSupport: 'partial_support',
    availableTime: 'full_time',
    learningResources: [],
    strengths: [],
    technicalSkills: [],
    familySituation: 'stable_family',
    familyExpectations: [],
    challenges: [],
    supportSystem: [],
    educationLevel: 'basic',
    educationField: '',
    educationSpecialization: '',
    academicPerformance: 'average',
    educationGaps: [],
    monthlyIncome: 0,
    incomeSources: [],
    incomes: { nomina: 0, educationIncome: 0, otherIncome: 0 },
    savings: 0,
    debts: 0,
    expenses: { housing: 0, food: 0, transport: 0, education: 0, other: 0 },
    gender: 'male',
    longTermGoals: [],
    shortTermGoals: [],
    academicLevel: 'LEVEL_1',
    academicXp: 0,
    workLevel: 'LEVEL_1',
    workXp: 0,
  };

  @ViewChild(FormDynamicComponent) formDynamicComponent!: FormDynamicComponent;

  characterConfig: FormConfig = {
    sections: [],
    columns: 2,
    showProgress: false,
    currentStep: 1,
    totalSteps: 9,
    showSocialLogin: false,
  };

  steps: { title: string; icon: string; config: FormConfig }[] = [];
  currentStepIndex = 0;
  formData: any = {};
  isLastStep = false;

  themes: ThemeOption[] = [
    {
      id: 'light',
      name: 'Claro',
      description: 'Tema claro por defecto',
      icon: 'light_mode',
      swatchClass: 'swatch--light',
      gradient: 'linear-gradient(90deg,#e5e7eb,#f3f4f6)',
      cssClass: 'light',
    },
    {
      id: 'dark',
      name: 'Oscuro',
      description: 'Tema oscuro por defecto',
      icon: 'dark_mode',
      swatchClass: 'swatch--dark',
      gradient: 'linear-gradient(90deg,#6366F1,#8B5CF6,#EC4899)',
      cssClass: 'dark',
    },
    {
      id: 'dark2',
      name: 'Oscuro 2',
      description: 'Tema oscuro profundo',
      icon: 'dark_mode',
      swatchClass: 'swatch--dark2',
      gradient: 'linear-gradient(90deg,#111827,#1f2933)',
      cssClass: 'dark2',
    },
    {
      id: 'indigo',
      name: 'Índigo',
      description: 'Oscuro pero brillante',
      icon: 'palette',
      swatchClass: 'swatch--indigo',
      gradient: 'linear-gradient(90deg,#4f46e5,#6366f1,#8b5cf6)',
      cssClass: 'theme-indigo',
    },
    {
      id: 'emerald',
      name: 'Esmeralda',
      description: 'Fresco y claro',
      icon: 'park',
      swatchClass: 'swatch--emerald',
      gradient: 'linear-gradient(90deg,#059669,#10b981,#34d399)',
      cssClass: 'theme-emerald',
    },
    {
      id: 'rose',
      name: 'Rosa',
      description: 'Elegante y vibrante',
      icon: 'favorite',
      swatchClass: 'swatch--rose',
      gradient: 'linear-gradient(90deg,#7f1d1d,#9f1239,#be123c)',
      cssClass: 'theme-rose',
    },
  ];

  settings: UserSettings = {
    theme: 'light',
    notifications: true,
    compactMode: false,
    soundEnabled: true,
    autoSave: true,
    language: 'es',
    fontSize: 'medium',
  };

  showModal = true;
  private i18nSubscription?: Subscription;
  fullLines: { plain: string }[] = [];
  displayedLines: string[] = [];
  currentLineText: string | null = null;
  isTypingComplete = false;
  private currentLineIndex = 0;
  private typingSpeed = 40;
  private linePause = 800;

  constructor(
    public baseService: BaseService,
    private router: Router,
    private userService: UserService,
    public translatePipe: TranslatePipe,
    private i18nService: I18nService,
  ) {}

  ngOnInit(): void {
    const saved = localStorage.getItem('lm_theme') || 'light';
    this.applyTheme(saved);
    this.initializeFullLines();
    this.typeLine();
    this.selectedAvatar = this.avatars[0];
    this.initializeCharacterConfig();
    this.buildWizardSteps();
    this.initFormData();
    this.currentStepIndex = 0;
    this.isLastStep = this.steps.length === 1;

    this.i18nSubscription = this.i18nService
      .getCurrentLanguage$()
      .subscribe(() => {
        if (this.typingInterval) clearInterval(this.typingInterval);
        this.initializeFullLines();
        this.displayedLines = [];
        this.currentLineText = null;
        this.isTypingComplete = false;
        this.currentLineIndex = 0;
        this.typeLine();
        this.initializeCharacterConfig();
        this.buildWizardSteps();
      });
  }

  private initializeFullLines(): void {
    this.fullLines = [
      { plain: this.translatePipe.transform('createPerson.welcomeMessage1') },
      { plain: this.translatePipe.transform('createPerson.welcomeMessage2') },
      { plain: this.translatePipe.transform('createPerson.welcomeMessage3') },
      { plain: this.translatePipe.transform('createPerson.welcomeMessage4') },
      { plain: this.translatePipe.transform('createPerson.welcomeMessage5') },
    ];
  }

  private initializeCharacterConfig(): void {
    this.characterConfig = this.getCharacterConfig();
  }

  private getCharacterConfig(): FormConfig {
    return {
      sections: [
        {
          title: this.translatePipe.transform('createPerson.personalInfoTitle'),
          icon: 'person',
          description: this.translatePipe.transform(
            'createPerson.personalInfoDescription',
          ),
          fields: [
            {
              name: 'avatar',
              label: this.translatePipe.transform('createPerson.avatarLabel'),
              type: 'image-selector',
              required: true,
              buttons: this.getAvatarButtons(),
              fullWidth: true,
            },
            {
              name: 'fullName',
              label: this.translatePipe.transform('createPerson.fullNameLabel'),
              type: 'text',
              icon: 'badge',
              placeholder: this.translatePipe.transform(
                'createPerson.fullNamePlaceholder',
              ),
              required: true,
              fullWidth: true,
              max: 50,
            },
            {
              name: 'birthDate',
              label: this.translatePipe.transform(
                'createPerson.birthDateLabel',
              ),
              type: 'date',
              icon: 'cake',
              placeholder: this.translatePipe.transform(
                'createPerson.birthDatePlaceholder',
              ),
              required: true,
              fullWidth: false,
              minDate: this.getMinBirthDate(),
              maxDate: this.getMaxBirthDate(),
            },
            {
              name: 'gender',
              label: this.translatePipe.transform('createPerson.genderLabel'),
              type: 'select',
              icon: 'wc',
              required: true,
              fullWidth: false,
              options: GENDER_OPTIONS_DATA,
            },
            {
              name: 'residentialCity',
              label: this.translatePipe.transform(
                'createPerson.residentialCityLabel',
              ),
              type: 'select',
              icon: 'home',
              required: true,
              fullWidth: false,
              options: [
                {
                  label: this.translatePipe.transform(
                    'createPerson.withFamilyLabel',
                  ),
                  keyValue: 'si',
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.rentRoomLabel',
                  ),
                  keyValue: 'no',
                },
              ],
            },
          ],
        },
        {
          title: this.translatePipe.transform(
            'createPerson.educationalSituationTitle',
          ),
          icon: 'school',
          description: this.translatePipe.transform(
            'createPerson.educationalSituationDescription',
          ),
          fields: [
            {
              name: 'currentSituation',
              label: this.translatePipe.transform(
                'createPerson.currentSituationLabel',
              ),
              type: 'difficulty-selector',
              icon: 'calendar_month',
              required: true,
              fullWidth: true,
              buttons: this.getSituationButtons(),
            },
            {
              name: 'educationLevel',
              label: this.translatePipe.transform(
                'createPerson.educationLevelLabel',
              ),
              type: 'select',
              icon: 'menu_book',
              required: true,
              fullWidth: true,
              options: [
                {
                  label: this.translatePipe.transform('createPerson.yesLabel'),
                  keyValue: 'basic',
                },
                {
                  label: this.translatePipe.transform('createPerson.noLabel'),
                  keyValue: 'none',
                },
              ],
            },
            {
              name: 'academicPerformance',
              label: this.translatePipe.transform(
                'createPerson.academicPerformanceLabel',
              ),
              type: 'select',
              icon: 'trending_up',
              required: false,
              fullWidth: false,
              options: [
                {
                  label: this.translatePipe.transform('createPerson.lowLabel'),
                  keyValue: 'low',
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.averageLabel',
                  ),
                  keyValue: 'average',
                },
                {
                  label: this.translatePipe.transform('createPerson.highLabel'),
                  keyValue: 'high',
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.excellentLabel',
                  ),
                  keyValue: 'excellent',
                },
              ],
            },
          ],
        },
        {
          title: this.translatePipe.transform(
            'createPerson.interestsAspirationsTitle',
          ),
          icon: 'track_changes',
          description: this.translatePipe.transform(
            'createPerson.interestsAspirationsDescription',
          ),
          fields: [
            {
              name: 'careerInterest',
              label: this.translatePipe.transform(
                'createPerson.careerInterestLabel',
              ),
              type: 'difficulty-selector',
              icon: 'work',
              required: true,
              fullWidth: true,
              buttons: this.getCareerButtons(),
            },
          ],
        },
        {
          title: this.translatePipe.transform(
            'createPerson.personalSkillsTitle',
          ),
          icon: 'psychology',
          description: this.translatePipe.transform(
            'createPerson.personalSkillsDescription',
          ),
          fields: [
            {
              name: 'strengths',
              label: this.translatePipe.transform(
                'createPerson.strengthsLabel',
              ),
              type: 'checkbox-group',
              icon: 'star',
              required: false,
              fullWidth: true,
              maxSelections: 3,
              options: SOFT_SKILLS_DATA,
            },
            {
              name: 'technicalSkills',
              label: this.translatePipe.transform(
                'createPerson.technicalSkillsLabel',
              ),
              type: 'checkbox-group',
              icon: 'build',
              required: false,
              fullWidth: true,
              maxSelections: 2,
              options: TECHNICAL_SKILLS_DATA,
            },
          ],
        },
        {
          title: this.translatePipe.transform(
            'createPerson.familyEconomicContextTitle',
          ),
          icon: 'family_restroom',
          description: this.translatePipe.transform(
            'createPerson.familyEconomicContextDescription',
          ),
          fields: [
            {
              name: 'familySituation',
              label: this.translatePipe.transform(
                'createPerson.familySituationLabel',
              ),
              type: 'select',
              icon: 'home',
              required: true,
              fullWidth: true,
              options: [
                {
                  label: this.translatePipe.transform(
                    'createPerson.workingFamilyLabel',
                  ),
                  keyValue: 'working_family',
                  description: this.translatePipe.transform(
                    'createPerson.workingFamilyDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.stableFamilyLabel',
                  ),
                  keyValue: 'stable_family',
                  description: this.translatePipe.transform(
                    'createPerson.stableFamilyDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.difficultSituationLabel',
                  ),
                  keyValue: 'difficult_situation',
                  description: this.translatePipe.transform(
                    'createPerson.difficultSituationDescription',
                  ),
                },
              ],
            },
            {
              name: 'familyExpectations',
              label: this.translatePipe.transform(
                'createPerson.familyExpectationsLabel',
              ),
              type: 'checkbox-group',
              icon: 'theater_comedy',
              required: false,
              fullWidth: true,
              options: EXPECTATIONS_DATA,
            },
          ],
        },
        {
          title: this.translatePipe.transform('createPerson.finalGoalsTitle'),
          icon: 'flag',
          description: this.translatePipe.transform(
            'createPerson.finalGoalsDescription',
          ),
          fields: [
            {
              name: 'longTermGoals',
              label: this.translatePipe.transform(
                'createPerson.longTermGoalsLabel',
              ),
              type: 'checkbox-group',
              icon: 'target',
              required: false,
              fullWidth: true,
              maxSelections: 2,
              options: LIFE_GOALS_DATA,
            },
            {
              name: 'shortTermGoals',
              label: this.translatePipe.transform(
                'createPerson.shortTermGoalsLabel',
              ),
              type: 'checkbox-group',
              icon: 'calendar_month',
              required: false,
              fullWidth: true,
              maxSelections: 3,
              options: LIFE_GOAL_DATA_2,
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
  }

  private getAvatarButtons(): any[] {
    return this.avatars.map((avatar, index) => ({
      value: avatar,
      label: this.translatePipe.transform(
        `createPerson.avatar${index + 1}Label`,
      ),
      image: avatar,
    }));
  }

  private getSituationButtons(): any[] {
    return [
      {
        label: this.translatePipe.transform('createPerson.highSchoolLabel'),
        value: 'high_school',
        icon: 'menu_book',
        description: this.translatePipe.transform(
          'createPerson.highSchoolDescription',
        ),
      },
      {
        label: this.translatePipe.transform(
          'createPerson.vocationalTrainingLabel',
        ),
        value: 'vocational_training',
        icon: 'settings',
        description: this.translatePipe.transform(
          'createPerson.vocationalTrainingDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.notStudyingLabel'),
        value: 'not_studying',
        icon: 'home',
        description: this.translatePipe.transform(
          'createPerson.notStudyingDescription',
        ),
      },
    ];
  }

  private getCareerButtons(): any[] {
    return [
      {
        label: this.translatePipe.transform('createPerson.technologyLabel'),
        value: 'technology',
        icon: 'computer',
        description: this.translatePipe.transform(
          'createPerson.technologyDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.healthLabel'),
        value: 'health',
        icon: 'medical_services',
        description: this.translatePipe.transform(
          'createPerson.healthDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.constructionLabel'),
        value: 'construction',
        icon: 'construction',
        description: this.translatePipe.transform(
          'createPerson.constructionDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.businessLabel'),
        value: 'business',
        icon: 'trending_up',
        description: this.translatePipe.transform(
          'createPerson.businessDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.creativeLabel'),
        value: 'creative',
        icon: 'palette',
        description: this.translatePipe.transform(
          'createPerson.creativeDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.socialLabel'),
        value: 'social',
        icon: 'groups',
        description: this.translatePipe.transform(
          'createPerson.socialDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.scienceLabel'),
        value: 'science',
        icon: 'science',
        description: this.translatePipe.transform(
          'createPerson.scienceDescription',
        ),
      },
      {
        label: this.translatePipe.transform('createPerson.hospitalityLabel'),
        value: 'hospitality',
        icon: 'restaurant',
        description: this.translatePipe.transform(
          'createPerson.hospitalityDescription',
        ),
      },
    ];
  }

  private buildWizardSteps(): void {
    this.steps = this.characterConfig.sections.map((section, index) => ({
      title: section.title || 'Sin título',
      icon: section.icon || 'default',
      config: {
        sections: [section],
        columns: this.characterConfig.columns ?? 2,
        showProgress: false,
        currentStep: index + 1,
        totalSteps: this.characterConfig.sections.length,
        showSocialLogin: false,
      },
    }));
    this.isLastStep = this.currentStepIndex === this.steps.length - 1;
  }

  private initFormData(): void {
    this.formData = {
      avatar: this.avatars[0],
      fullName: '',
      birthDate: this.getMaxBirthDate(),
      gender: 'male',
      city: PROVINCIAS_ESPAÑA[0]?.keyValue || 'madrid',
      residentialCity: 'si',
      currentSituation: 'high_school',
      educationLevel: 'basic',
      academicPerformance: 'average',
      careerInterest: 'technology',
      strengths: [],
      technicalSkills: [],
      familySituation: 'stable_family',
      familyExpectations: [],
      longTermGoals: [],
      shortTermGoals: [],
    };
    this.updateCharacterPreview(this.formData);
  }

  nextStep(): void {
    if (this.isCurrentStepValid()) {
      this.saveCurrentStepData();
      if (this.currentStepIndex < this.steps.length - 1) {
        this.currentStepIndex++;
        this.isLastStep = this.currentStepIndex === this.steps.length - 1;
      } else {
        this.submitForm();
      }
    }
  }

  previousStep(): void {
    if (this.currentStepIndex > 0) {
      this.saveCurrentStepData();
      this.currentStepIndex--;
      this.isLastStep = false;
    }
  }

  private isCurrentStepValid(): boolean {
    if (this.formDynamicComponent) {
      const formGroup = this.formDynamicComponent.getForm();
      if (formGroup) {
        formGroup.updateValueAndValidity();
        return formGroup.valid;
      }
    }
    return true;
  }

  private saveCurrentStepData(): void {
    if (this.formDynamicComponent) {
      const currentData = this.formDynamicComponent.getForm().value;
      this.formData = { ...this.formData, ...currentData };
      this.updateCharacterPreview(this.formData);
    }
  }

  onStepChange(data: any): void {
    this.formData = { ...this.formData, ...data };
    this.updateCharacterPreview(this.formData);
  }

  onStepSubmit(data: any): void {
    this.formData = { ...this.formData, ...data };
    this.updateCharacterPreview(this.formData);
  }

  private submitForm(): void {
    this.isLoading = true;
    const character = this.mapFormToCharacter(this.formData);
    this.character = character;
    this.character.city = 'Valdenia';
    this.baseService.postItem(endpoint, this.character).subscribe({
      next: (resp: any) => {
        if (resp && this.userService.user) {
          this.userService.user.persons = resp;
          this.router.navigate(['/index']);
        }
      },
      error: (error) => console.log(error),
      complete: () => (this.isLoading = false),
    });
  }

  private mapFormToCharacter(formValue: any): Character {
    const now = new Date().toISOString().split('.')[0];
    const birthDate = new Date(formValue.birthDate);
    const age = this.calculateAge(birthDate);

    return {
      name: formValue.fullName,
      avatar: formValue.avatar,
      age: age,
      birthDate: birthDate.toISOString().split('.')[0],
      newIncome: this.formatCurrencyEconomy(formValue.familySituation, true),
      newExpense: this.getMonthlyExpensesSummary().reduce(
        (sum, expense) => sum + expense.amount,
        0,
      ),
      city: formValue.city,
      residentialCity: formValue.residentialCity,
      gender: formValue.gender,
      uid: Number(this.userService.user?.id) || 1,
      stats: this.calculateStats(formValue),
      skills: this.mapSkills(formValue),
      interests: this.mapInterests(formValue),
      education: this.setFormationForms(formValue.currentSituation),
      jobs: [],
      social: [],
      friends: [],
      partnerId: undefined,
      familyIds: [],
      relationships: [],
      inventory: [],
      createdAt: now,
      updatedAt: now,
      xpAcademy: this.calculateXpAcademy(
        formValue.educationLevel,
        formValue.academicPerformance,
      ),
      xpJobs: 0,
    };
  }

  private calculateStats(formValue: any): Stats {
    const base = {
      intelligence: 0,
      charisma: 0,
      creativity: 0,
      resilience: 0,
      health: 100,
      energy: 100,
      happiness: 55,
      stress: 50,
      finances: 0,
    };
    if (formValue.currentSituation === 'high_school') base.intelligence += 10;
    if (formValue.currentSituation === 'vocational_training')
      base.intelligence += 8;
    const performanceMap: Record<string, number> = {
      low: -5,
      average: 0,
      high: 5,
      excellent: 10,
    };
    base.intelligence += performanceMap[formValue.academicPerformance] ?? 0;
    if (formValue.careerInterest === 'technology') base.intelligence += 5;
    if (formValue.careerInterest === 'creative') base.creativity += 10;
    if (formValue.careerInterest === 'social') base.charisma += 10;
    if (formValue.familySituation === 'difficult_situation')
      base.resilience += 15;
    if (formValue.familySituation === 'working_family') base.finances += 10;
    return this.clampStats(base);
  }

  private clampStats(stats: Stats): Stats {
    const clamped = {} as Stats;
    (Object.keys(stats) as (keyof Stats)[]).forEach(
      (key) => (clamped[key] = Math.max(0, Math.min(100, stats[key]))),
    );
    return clamped;
  }

  private mapSkills(formValue: any): Record<string, SkillState> {
    const skills: Record<string, SkillState> = {};
    [
      ...(formValue.strengths ?? []),
      ...(formValue.technicalSkills ?? []),
    ].forEach((skill) => {
      skills[skill] = { keyValue: skill, level: 1, xp: 50, locked: false };
    });
    return skills;
  }

  private mapInterests(formValue: any): string[] {
    return [
      formValue.careerInterest,
      ...(formValue.longTermGoals ?? []),
      ...(formValue.shortTermGoals ?? []),
    ].filter(Boolean);
  }

  private setFormationForms(tipe: string): any[] {
    const formations: Record<string, any> = {
      high_school: HIGH_SCHOOL,
      vocational_training: FORMACION_PROFESIONAL,
    };
    const formation = formations[tipe];
    return formation ? [this.mapperEducation(formation)] : [];
  }

  private mapperEducation(formation: any): Education {
    return {
      id: 0,
      characterId: 0,
      trainingId: formation.id,
      trainingName: formation.name,
      trainingType: formation.type,
      trainingDifficulty: formation.difficulty,
      status: 'AVAILABLE',
      progress: 0,
      investedHours: 0,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      academicXpGained: formation.xp,
      applied: false,
    };
  }

  private calculateXpAcademy(
    education: string,
    academicPerformance: string,
  ): number {
    const performanceMap: Record<string, number> = {
      average: 10,
      high: 15,
      excellent: 20,
    };
    return education === 'basic'
      ? 5 + (performanceMap[academicPerformance] || 0)
      : 0;
  }

  /**
   * Fecha máxima (más reciente): 10 de septiembre de hace 16 años
   */
  private getMaxBirthDate(): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 16);
    date.setMonth(8); // Septiembre
    date.setDate(10);
    return date.toISOString().split('T')[0];
  }

  /**
   * Fecha mínima (más antigua): 11 de septiembre de hace 17 años
   */
  private getMinBirthDate(): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 17);
    date.setMonth(8); // Septiembre
    date.setDate(11);
    return date.toISOString().split('T')[0];
  }

  /**
   * Calcula la edad del personaje el 10 de septiembre del año actual
   */
  private calculateAge(birthDate: Date): number {
    const gameStart = new Date(new Date().getFullYear(), 8, 10); // 10 de septiembre
    let age = gameStart.getFullYear() - birthDate.getFullYear();
    const monthDiff = gameStart.getMonth() - birthDate.getMonth();
    const dayDiff = gameStart.getDate() - birthDate.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }
    return Math.max(0, age);
  }

  applyTheme(themeId: string): void {
    const theme = this.themes.find((t) => t.id === themeId);
    if (!theme) return;
    [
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
    ].forEach((cls) => document.documentElement.classList.remove(cls));
    if (themeId !== 'light')
      document.documentElement.classList.add(theme.cssClass);
    localStorage.setItem('lm_theme', themeId);
  }

  // ========== MÉTODOS USADOS EN EL TEMPLATE ==========

  getEducationLevelLabel(level: string): string {
    const levels: Record<string, string> = {
      none: 'Sin estudios',
      basic: 'Educación básica',
      highschool: 'Bachillerato',
      technical: 'Técnico/FP',
      university: 'Universitario',
    };
    return levels[level] || 'No especificado';
  }

  getEducationFieldLabel(field: string): string {
    const fields: Record<string, string> = {
      stem: 'STEM (Ciencias/Tecnología)',
      humanities: 'Humanidades',
      social: 'Ciencias Sociales',
      arts: 'Artes',
      business: 'Negocios',
      health: 'Salud',
      technical_field: 'Técnico/Industrial',
    };
    return fields[field] || field;
  }

  getAcademicPerformanceLabel(performance: string): string {
    const performances: Record<string, string> = {
      low: 'Bajo',
      average: 'Promedio',
      high: 'Alto',
      excellent: 'Excelente',
    };
    return performances[performance] || 'No evaluado';
  }

  getEducationGapLabel(gap: string): string {
    const gaps: Record<string, string> = {
      math: 'Matemáticas',
      language: 'Lenguaje',
      english: 'Inglés',
      digital: 'Competencias digitales',
      science: 'Ciencias básicas',
    };
    return gaps[gap] || gap;
  }

  getCareerInterestLabel(interest: string): string {
    const interests: Record<string, string> = {
      technology: 'Tecnología',
      health: 'Salud',
      construction: 'Construcción',
      business: 'Negocios',
      creative: 'Creativo',
      social: 'Social',
      science: 'Ciencia',
      hospitality: 'Hostelería',
    };
    return interests[interest] || interest;
  }

  getAspirationLabel(aspiration: string): string {
    const aspirations: Record<string, string> = {
      university: 'Universidad',
      fp_superior: 'FP Superior',
      entrepreneurship: 'Emprender',
      technical: 'Oficio técnico',
      artistic: 'Arte',
      sports: 'Deporte',
      unsure: 'Indeciso',
    };
    return aspirations[aspiration] || aspiration;
  }

  getSituationLabel(situation: string): string {
    const labels: Record<string, string> = {
      high_school: 'Estudiante de Secundaria',
      vocational_training: 'Estudiante de FP',
      not_studying: 'Sin estudios actuales',
    };
    return labels[situation] || 'Nueva situación';
  }

  getCurrentSituationLabel(situation: string): string {
    const labels: Record<string, string> = {
      high_school: '🎓 ESO/Bachillerato',
      vocational_training: '🔧 FP Básica/Media',
      not_studying: '🏠 Sin estudios',
    };
    return labels[situation] || situation;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }

  formatCurrencyEconomy(familySituation: string, onlyNumber = false): any {
    const amount =
      { stable_family: 1000, working_family: 400, difficult_situation: 0 }[
        familySituation
      ] || 0;
    return onlyNumber
      ? amount
      : new Intl.NumberFormat('es-ES', {
          style: 'currency',
          currency: 'EUR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(amount);
  }

  calculateIncomeLevel(): string {
    const levels: Record<string, string> = {
      stable_family: 'medium',
      working_family: 'high',
      difficult_situation: 'low',
    };
    return levels[this.characterPreview.familySituation] || 'low';
  }

  getIncomeLevelLabel(level: string): string {
    const levels: Record<string, string> = {
      low: 'Bajos ingresos',
      medium: 'Ingresos medios',
      high: 'Buenos ingresos',
    };
    return levels[level] || 'No especificado';
  }

  getIncomeSourceLabel(source: string): string {
    const sources: Record<string, string> = {
      salary: 'Salario fijo',
      freelance: 'Trabajo freelance',
      business: 'Negocio propio',
      scholarship_income: 'Beca',
      family: 'Apoyo familiar',
      part_time_job: 'Tiempo parcial',
    };
    return sources[source] || source;
  }

  getMonthlyExpensesSummary(): { category: string; amount: number }[] {
    const expenses = [];
    if (this.characterPreview.residentialCity === 'no')
      expenses.push({
        category: 'Vivienda',
        amount: this.characterPreview.city.avgRoomRent || 0,
      });
    else expenses.push({ category: 'Vivienda', amount: 0 });
    if (this.characterPreview.expenses.education > 0)
      expenses.push({
        category: 'Educación',
        amount: this.characterPreview.expenses.education,
      });
    if (this.characterPreview.expenses.other > 0)
      expenses.push({
        category: 'Otros',
        amount: this.characterPreview.expenses.other,
      });
    return expenses;
  }

  calculateMonthlyBalance(): number {
    const income =
      { stable_family: 1000, working_family: 400, difficult_situation: 0 }[
        this.characterPreview.familySituation
      ] || 0;
    return (
      income -
      this.getMonthlyExpensesSummary().reduce(
        (sum, expense) => sum + expense.amount,
        0,
      )
    );
  }

  getBalanceStatusLabel(balance: number): string {
    if (balance < 0) return 'Déficit mensual';
    if (balance < 100) return 'Ajustado justo';
    if (balance < 500) return 'Con capacidad de ahorro';
    return 'Buen margen financiero';
  }

  calculateEducationInvestmentCapacity(): string {
    const balance = this.calculateMonthlyBalance();
    const savings = this.characterPreview.savings || 0;
    if (balance < 0 || savings < 100) return 'none';
    if (balance < 100 && savings < 500) return 'low';
    if (balance < 300 && savings < 1000) return 'medium';
    return 'high';
  }

  getInvestmentCapacityLabel(capacity: string): string {
    const capacities: Record<string, string> = {
      none: 'Muy limitada',
      low: 'Limitada',
      medium: 'Moderada',
      high: 'Buena',
    };
    return capacities[capacity] || 'No evaluada';
  }

  calculateEducationalPotential(): number {
    let potential = 1;
    const levelScore: Record<string, number> = {
      university: 2,
      highschool: 1,
      technical: 1,
    };
    potential += levelScore[this.characterPreview.educationLevel] || 0;
    if (
      ['high', 'excellent'].includes(this.characterPreview.academicPerformance)
    )
      potential += 1;
    return Math.max(1, Math.min(potential, 3));
  }

  calculateEducationCareerCompatibility(): number {
    let score = 5;
    if (
      this.characterPreview.educationLevel === 'technical' &&
      ['technology', 'construction'].includes(
        this.characterPreview.careerInterest,
      )
    )
      score += 3;
    if (
      ['high', 'excellent'].includes(
        this.characterPreview.academicPerformance,
      ) &&
      this.characterPreview.aspiration === 'university'
    )
      score += 2;
    if ((this.characterPreview.educationGaps?.length || 0) > 2) score -= 2;
    return Math.max(1, Math.min(score, 10));
  }

  calculateFinancialCapacity(): number {
    let capacity = 1;
    const incomeLevel = this.calculateIncomeLevel();
    if (incomeLevel === 'medium') capacity++;
    if (incomeLevel === 'high') capacity += 2;
    if ((this.characterPreview.savings || 0) > 1000) capacity++;
    if (this.calculateMonthlyBalance() > 200) capacity++;
    return Math.max(1, Math.min(capacity, 3));
  }

  getPotentialScore(): number {
    let score = 3;
    if (this.characterPreview.economicSupport === 'full_support') score++;
    if (this.characterPreview.availableTime === 'full_time') score++;
    if ((this.characterPreview.learningResources?.length || 0) >= 3) score++;
    if ((this.characterPreview.strengths?.length || 0) >= 2) score++;
    if ((this.characterPreview.technicalSkills?.length || 0) >= 2) score++;
    if (
      ['technical', 'university'].includes(this.characterPreview.educationLevel)
    )
      score++;
    if (
      ['high', 'excellent'].includes(this.characterPreview.academicPerformance)
    )
      score++;
    if (this.calculateIncomeLevel() === 'high') score++;
    if ((this.characterPreview.savings || 0) > 1000) score++;
    if ((this.characterPreview.challenges?.length || 0) >= 2) score--;
    if (this.characterPreview.familySituation === 'difficult_situation')
      score--;
    if ((this.characterPreview.educationGaps?.length || 0) >= 3) score--;
    if ((this.characterPreview.debts || 0) > 2000) score--;
    return Math.max(1, Math.min(5, score));
  }

  updateCharacterPreview(data: any): void {
    const birthDate = new Date(data.birthDate);
    const age = this.calculateAge(birthDate);
    this.selectedAvatar = data.avatar;
    this.characterPreview = {
      ...this.characterPreview,
      avatar: data.avatar,
      fullName: data.fullName || 'Nuevo Personaje',
      age: age,
      newIncome: this.formatCurrencyEconomy(data.familySituation, true),
      newExpense: this.getMonthlyExpensesSummary().reduce(
        (sum, expense) => sum + expense.amount,
        0,
      ),
      currentSituation: data.currentSituation || 'high_school',
      city: PROVINCIAS_ESPAÑA.find(
        (p) => p.keyValue.toLowerCase() === data.city?.toLowerCase(),
      ) || { label: 'Madrid', keyValue: 'madrid', avgRoomRent: 600 },
      residentialCity: data.residentialCity || 'si',
      careerInterest: data.careerInterest || 'technology',
      aspiration: data.aspiration || 'university',
      economicSupport: data.economicSupport || 'partial_support',
      availableTime: data.availableTime || 'full_time',
      learningResources: data.learningResources || [],
      strengths: data.strengths || [],
      technicalSkills: data.technicalSkills || [],
      familySituation: data.familySituation || 'stable_family',
      familyExpectations: data.familyExpectations || [],
      challenges: data.challenges || [],
      supportSystem: data.supportSystem || [],
      educationLevel: data.educationLevel || 'basic',
      educationField: data.educationField || '',
      educationSpecialization: data.educationSpecialization || '',
      academicPerformance: data.academicPerformance || 'average',
      educationGaps: data.educationGaps || [],
      monthlyIncome: data.monthlyIncome || 0,
      incomeSources: data.incomeSources || [],
      incomes: data.incomes || {
        nomina: 0,
        educationIncome: 0,
        otherIncome: 0,
      },
      savings: data.savings || 0,
      debts: data.debts || 0,
      expenses: {
        housing: data.housingExpense || 0,
        food: data.foodExpense || 200,
        transport: data.transportExpense || 50,
        education: data.educationExpense || 0,
        other: data.otherExpense || 0,
      },
      gender: data.gender || 'male',
      longTermGoals: data.longTermGoals || [],
      shortTermGoals: data.shortTermGoals || [],
      academicLevel: data.educationLevel || 'basic',
      academicXp: data.academicPerformance || 'average',
      workLevel: 'LEVEL_1',
      workXp: 0,
    };
  }

  calculateYearsDifference(
    date1: Date | string,
    date2: Date | string = new Date(),
  ): number {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    let years = d2.getFullYear() - d1.getFullYear();
    if (
      d2.getMonth() < d1.getMonth() ||
      (d2.getMonth() === d1.getMonth() && d2.getDate() < d1.getDate())
    )
      years--;
    return Math.max(0, years);
  }

  typeLine(): void {
    if (this.currentLineIndex >= this.fullLines.length) {
      this.isTypingComplete = true;
      this.currentLineText = null;
      return;
    }
    const plainText = this.fullLines[this.currentLineIndex].plain;
    let charIndex = 0;
    this.currentLineText = '';
    if (this.typingInterval) clearInterval(this.typingInterval);
    this.typingInterval = setInterval(() => {
      if (charIndex < plainText.length) {
        this.currentLineText = plainText.substring(0, charIndex + 1);
        charIndex++;
      } else {
        clearInterval(this.typingInterval);
        this.displayedLines.push(plainText);
        this.currentLineText = null;
        this.currentLineIndex++;
        setTimeout(() => this.typeLine(), this.linePause);
      }
    }, this.typingSpeed);
  }

  changeAvatar(): void {
    const currentIndex = this.avatars.indexOf(this.selectedAvatar!);
    this.selectedAvatar =
      this.avatars[(currentIndex + 1) % this.avatars.length];
  }

  onActionClick(action: string): void {
    if (action === 'clear' && this.formDynamicComponent)
      this.formDynamicComponent.resetForm();
  }

  onFormChange(data: any): void {
    this.updateCharacterPreview(data);
  }
}
