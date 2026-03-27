import { Component, Inject, OnInit, ViewChild, OnDestroy } from '@angular/core';
import {
  CharacterExpenses,
  Education,
  Formation,
  FormConfig,
  ThemeOption,
  UserSettings,
} from '../../../core/interfaces';
import { CommonModule, DOCUMENT } from '@angular/common';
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
  ],
  providers: [TranslatePipe],
  templateUrl: './create-person.component.html',
  styleUrl: './create-person.component.css',
})
export class CreatePersonComponent implements OnInit {
  avatars: string[] = [
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fiw7cyczy4uqi4fs5kcs.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fks9zitcrxzlfrdjhlij.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/wlnyfenzatoajt5ruvkj.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/q30gt1sjifhartojrzyt.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fiw7cyczy4uqi4fs5kcs.png',
    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/ecuyv45dasif1kidyfey.png',
  ];
  selectedAvatar: string | null = null;
  created: boolean = false;
  isLoading: boolean = false;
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
    learningResources: [] as string[],
    strengths: [] as string[],
    technicalSkills: [] as string[],
    familySituation: 'stable_family',
    familyExpectations: [] as string[],
    challenges: [] as string[],
    supportSystem: [] as string[],
    // Nuevas propiedades añadidas
    educationLevel: 'basic' as CharacterPreview['educationLevel'],
    educationField: '' as string,
    educationSpecialization: '' as string,
    academicPerformance: 'average' as CharacterPreview['academicPerformance'],
    educationGaps: [] as string[],
    monthlyIncome: 0 as number,
    incomeSources: [] as string[],
    incomes: {
      nomina: 0,
      educationIncome: 0,
      otherIncome: 0,
    },
    savings: 0 as number,
    debts: 0 as number,
    expenses: {
      housing: 0,
      food: 0,
      transport: 0,
      education: 0,
      other: 0,
    },
    gender: 'male',
    longTermGoals: [],
    shortTermGoals: [],
    academicLevel: 'LEVEL_1',
    academicXp: 0,
    workLevel: 'LEVEL_1',
    workXp: 0,
  };

  @ViewChild(FormDynamicComponent) formDynamicComponent!: FormDynamicComponent;

  // Configuración del formulario de creación de personaje
  characterConfig: FormConfig = {
    sections: [],
    columns: 2,
    showProgress: false,
    currentStep: 1,
    totalSteps: 9,
    showSocialLogin: false,
  };

  // ---------- Wizard ----------
  steps: { title: string; icon: string; config: FormConfig }[] = [];
  currentStepIndex = 0;
  formData: any = {}; // Acumulador de todos los datos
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
      id: 'indigo2',
      name: 'Índigo 2',
      description: 'Variante más oscura',
      icon: 'palette',
      swatchClass: 'swatch--indigo2',
      gradient: 'linear-gradient(90deg,#1e3a8a,#1d4ed8,#2563eb)',
      cssClass: 'theme-indigo2',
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
      id: 'emerald2',
      name: 'Esmeralda 2',
      description: 'Variante más suave',
      icon: 'park',
      swatchClass: 'swatch--emerald2',
      gradient: 'linear-gradient(90deg,#065f46,#047857,#059669)',
      cssClass: 'theme-emerald2',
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
    {
      id: 'rose2',
      name: 'Rosa 2',
      description: 'Variante más intensa',
      icon: 'favorite',
      swatchClass: 'swatch--rose2',
      gradient: 'linear-gradient(90deg,#7f1d1d,#9f1239,#be123c)',
      cssClass: 'theme-rose2',
    },
    {
      id: 'sapphire',
      name: 'Zafiro',
      description: 'Luminoso y limpio',
      icon: 'water_drop',
      swatchClass: 'swatch--sapphire',
      gradient: 'linear-gradient(90deg,#3b82f6,#60a5fa,#93c5fd)',
      cssClass: 'theme-sapphire',
    },
    {
      id: 'sapphire2',
      name: 'Zafiro 2',
      description: 'Variante más oscura',
      icon: 'water_drop',
      swatchClass: 'swatch--sapphire2',
      gradient: 'linear-gradient(90deg,#1e293b,#334155)',
      cssClass: 'theme-sapphire2',
    },
    {
      id: 'teal',
      name: 'Verde Azulado',
      description: 'Oscuro y moderno',
      icon: 'waves',
      swatchClass: 'swatch--teal',
      gradient: 'linear-gradient(90deg,#064e3b,#0f766e,#14b8a6)',
      cssClass: 'theme-teal',
    },
    {
      id: 'amber',
      name: 'Ámbar',
      description: 'Cálido y suave',
      icon: 'wb_sunny',
      swatchClass: 'swatch--amber',
      gradient: 'linear-gradient(90deg,#fbbf24,#f59e0b,#f97316)',
      cssClass: 'theme-amber',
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

  showModal: boolean = true;
  private i18nSubscription?: Subscription;

  constructor(
    public baseService: BaseService,
    private router: Router,
    private userService: UserService,
    public translatePipe: TranslatePipe,
    private i18nService: I18nService,
  ) {
    if (localStorage.getItem('lm_compact') === '1')
      document.body.classList.add('compact');
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('lm_theme') || 'light';
    this.applyTheme(saved);
    this.initializeFullLines();
    this.typeLine();
    this.selectedAvatar = this.avatars[0];
    this.initializeCharacterConfig();

    // Inicializar wizard
    this.buildWizardSteps();
    this.initFormData(); // Inicializa formData con valores por defecto
    this.currentStepIndex = 0;
    this.isLastStep = this.steps.length === 1;

    // Suscribirse a cambios de idioma para reactivar el fullLines y actualizar wizard
    this.i18nSubscription = this.i18nService
      .getCurrentLanguage$()
      .subscribe(() => {
        // 🔴 limpiar estado completo
        if (this.typingInterval) {
          clearInterval(this.typingInterval);
        }

        this.initializeFullLines();
        this.displayedLines = [];
        this.currentLineText = null;
        this.isTypingComplete = false;
        this.currentLineIndex = 0;
        this.typeLine();

        // Reconstruir wizard para actualizar textos
        this.initializeCharacterConfig(); // Recarga la configuración con los nuevos textos
        this.buildWizardSteps(); // Reconstruye los pasos
      });
  }

  private initializeFullLines(): void {
    this.fullLines = [];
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
        // Sección 1: Información Básica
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
              buttons: [
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177829/esquzg9gchqja52tadtu.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar1Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177829/esquzg9gchqja52tadtu.png',
                },
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fks9zitcrxzlfrdjhlij.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar2Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fks9zitcrxzlfrdjhlij.png',
                },
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/wlnyfenzatoajt5ruvkj.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar3Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/wlnyfenzatoajt5ruvkj.png',
                },
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/q30gt1sjifhartojrzyt.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar4Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/q30gt1sjifhartojrzyt.png',
                },
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fiw7cyczy4uqi4fs5kcs.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar5Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/fiw7cyczy4uqi4fs5kcs.png',
                },
                {
                  value:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/ecuyv45dasif1kidyfey.png',
                  label: this.translatePipe.transform(
                    'createPerson.avatar6Label',
                  ),
                  image:
                    'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773177720/ecuyv45dasif1kidyfey.png',
                },
              ],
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
              minDate: this.getDateYearsAgo(17),
              maxDate: this.getDateYearsAgo(16),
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
              name: 'city',
              label: this.translatePipe.transform('createPerson.cityLabel'),
              type: 'select',
              icon: 'location_city',
              required: true,
              fullWidth: false,
              options: PROVINCIAS_ESPAÑA,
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

        // Sección 2: Situación Educativa/Profesional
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
              buttons: [
                {
                  label: this.translatePipe.transform(
                    'createPerson.highSchoolLabel',
                  ),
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
                  label: this.translatePipe.transform(
                    'createPerson.notStudyingLabel',
                  ),
                  value: 'not_studying',
                  icon: 'home',
                  description: this.translatePipe.transform(
                    'createPerson.notStudyingDescription',
                  ),
                },
              ],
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

        // Sección 3: Intereses Profesionales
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
              buttons: [
                {
                  label: this.translatePipe.transform(
                    'createPerson.technologyLabel',
                  ),
                  value: 'technology',
                  icon: 'computer',
                  description: this.translatePipe.transform(
                    'createPerson.technologyDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.healthLabel',
                  ),
                  value: 'health',
                  icon: 'medical_services',
                  description: this.translatePipe.transform(
                    'createPerson.healthDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.constructionLabel',
                  ),
                  value: 'construction',
                  icon: 'construction',
                  description: this.translatePipe.transform(
                    'createPerson.constructionDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.businessLabel',
                  ),
                  value: 'business',
                  icon: 'trending_up',
                  description: this.translatePipe.transform(
                    'createPerson.businessDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.creativeLabel',
                  ),
                  value: 'creative',
                  icon: 'palette',
                  description: this.translatePipe.transform(
                    'createPerson.creativeDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.socialLabel',
                  ),
                  value: 'social',
                  icon: 'groups',
                  description: this.translatePipe.transform(
                    'createPerson.socialDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.scienceLabel',
                  ),
                  value: 'science',
                  icon: 'science',
                  description: this.translatePipe.transform(
                    'createPerson.scienceDescription',
                  ),
                },
                {
                  label: this.translatePipe.transform(
                    'createPerson.hospitalityLabel',
                  ),
                  value: 'hospitality',
                  icon: 'restaurant',
                  description: this.translatePipe.transform(
                    'createPerson.hospitalityDescription',
                  ),
                },
              ],
            },
          ],
        },

        // Sección 4: Habilidades y Competencias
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

        // Sección 5: Contexto Familiar y Económico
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
                    'createPerson.stableFamilyLabel',
                  ),
                  keyValue: 'stable_family',
                  description: this.translatePipe.transform(
                    'createPerson.stableFamilyDescription',
                  ),
                },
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

        // Sección 9: Confirmación y Metas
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
            {
              name: 'submit',
              label: this.translatePipe.transform('createPerson.submitLabel'),
              type: 'submit-button',
              icon: 'rocket_launch',
              fullWidth: true,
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

  // ---------- Métodos del Wizard ----------
  private buildWizardSteps(): void {
    const sections = this.characterConfig.sections;
    this.steps = sections.map((section, index) => ({
      title: section.title || 'Sin título',
      icon: section.icon || 'default',
      config: {
        sections: [section],
        columns: this.characterConfig.columns ?? 2,
        showProgress: false,
        currentStep: index + 1,
        totalSteps: sections.length,
        showSocialLogin: false,
      },
    }));
    this.isLastStep = this.currentStepIndex === this.steps.length - 1;
  }

  private initFormData(): void {
    // Valores por defecto (ajustar según tus necesidades)
    this.formData = {
      avatar: this.avatars[0],
      fullName: '',
      birthDate: this.getDateYearsAgo(16),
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
        // Último paso: enviar todo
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
      // Opcional: guardar en localStorage
      // localStorage.setItem('wizardData', JSON.stringify(this.formData));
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

    this.baseService.postItem(endpoint, this.character).subscribe({
      next: (resp: any) => {
        if (resp) {
          if (this.userService.user) {
            this.userService.user.persons = resp;
          }
          this.router.navigate(['/index']);
        }
      },
      error: (error) => {
        console.log(error);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
    console.log('Character to submit:', character);
  }

  // ---------- Métodos existentes (sin cambios) ----------
  loadSettings(): void {
    const saved = localStorage.getItem('userSettings');
    if (saved) {
      this.settings = { ...this.settings, ...JSON.parse(saved) };
    }
    if (!saved) {
      this.settings.theme = 'light';
    }
    this.applyTheme(this.settings.theme);
  }

  private getDateYearsAgo(years: number): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date.toISOString().split('T')[0];
  }

  loadPredefinedCharacter(type: string): void {
    let character: any = {};

    switch (type) {
      case 'student':
        character = {
          fullName: 'Ana Martínez López',
          birthDate: this.getDateYearsAgo(16),
          gender: 'female',
          city: { label: 'Madrid', keyValue: 'madrid', avgRoomRent: 600 },
          currentSituation: 'high_school',
          educationLevel: 'highschool',
          academicPerformance: 'high',
          careerInterest: 'technology',
          aspiration: 'university',
          familySituation: 'academic_family',
          economicSupport: 'full_support',
          monthlyIncome: 0,
          savings: 1000,
          debts: 0,
          availableTime: 'full_time',
          strengths: ['math_logic', 'creativity'],
          learningResources: ['internet', 'computer', 'library'],
        };
        break;

      case 'worker':
        character = {
          fullName: 'Juan García Fernández',
          birthDate: this.getDateYearsAgo(18),
          gender: 'male',
          city: 'barcelona',
          currentSituation: 'vocational_training',
          educationLevel: 'technical',
          academicPerformance: 'average',
          careerInterest: 'construction',
          aspiration: 'technical',
          familySituation: 'working_family',
          economicSupport: 'partial_support',
          monthlyIncome: 800,
          savings: 200,
          debts: 500,
          availableTime: 'part_time',
          technicalSkills: ['mechanics', 'electricity'],
          workExperience: ['summer_job'],
        };
        break;

      case 'entrepreneur':
        character = {
          fullName: 'Sofía Chen Wang',
          birthDate: this.getDateYearsAgo(17),
          gender: 'female',
          city: { label: 'Álava', keyValue: 'alava', avgRoomRent: 450 },
          currentSituation: 'high_school',
          educationLevel: 'highschool',
          academicPerformance: 'excellent',
          careerInterest: 'business',
          aspiration: 'entrepreneurship',
          familySituation: 'entrepreneur_family',
          economicSupport: 'full_support',
          monthlyIncome: 300,
          savings: 2000,
          debts: 0,
          availableTime: 'full_time',
          strengths: ['leadership', 'problem_solving'],
          incomeSources: ['family'],
          incomes: {
            nomina: 0,
            education: 0,
            other: 0,
          },
        };
        break;

      case 'unsure':
        character = {
          fullName: 'Alex Torres Ruiz',
          birthDate: this.getDateYearsAgo(16),
          gender: 'nonbinary',
          city: { label: 'Álava', keyValue: 'alava', avgRoomRent: 450 },
          currentSituation: 'high_school',
          educationLevel: 'basic',
          academicPerformance: 'average',
          careerInterest: 'social',
          aspiration: 'unsure',
          familySituation: 'stable_family',
          economicSupport: 'partial_support',
          monthlyIncome: 0,
          savings: 100,
          debts: 0,
          availableTime: 'full_time',
          challenges: ['indecision', 'motivation'],
        };
        break;
    }

    if (Object.keys(character).length > 0) {
      this.formDynamicComponent.setFormValues(character);
      this.updateCharacterPreview(character);
    }
  }

  mapFormToCharacter(formValue: any): Character {
    const now = new Date().toISOString().split('.')[0];

    return {
      name: formValue.fullName,
      avatar: formValue.avatar,
      age: 16,
      birthDate: new Date(formValue.birthDate).toISOString().split('.')[0],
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

    switch (formValue.currentSituation) {
      case 'high_school':
        base.intelligence += 10;
        base.stress += 5;
        break;
      case 'vocational_training':
        base.intelligence += 8;
        base.finances += 5;
        break;
      case 'not_studying':
        base.stress += 10;
        base.happiness -= 5;
        break;
    }

    if (formValue.academicPerformance) {
      const map: Record<string, number> = {
        low: -5,
        average: 0,
        high: 5,
        excellent: 10,
      };
      base.intelligence += map[formValue.academicPerformance] ?? 0;
    }

    if (formValue.careerInterest === 'technology') {
      base.intelligence += 5;
    }
    if (formValue.careerInterest === 'creative') {
      base.creativity += 10;
    }
    if (formValue.careerInterest === 'social') {
      base.charisma += 10;
    }

    if (formValue.familySituation === 'difficult_situation') {
      base.resilience += 15;
      base.stress += 10;
    }
    if (formValue.familySituation === 'working_family') {
      base.finances += 10;
    }

    return this.clampStats(base);
  }

  private clampStats(stats: Stats): Stats {
    const clamped = {} as Stats;
    (Object.keys(stats) as (keyof Stats)[]).forEach((key) => {
      clamped[key] = Math.max(0, Math.min(100, stats[key]));
    });
    return clamped;
  }

  private mapSkills(formValue: any): Record<string, SkillState> {
    const skills: Record<string, SkillState> = {};
    const allSkills = [
      ...(formValue.strengths ?? []),
      ...(formValue.technicalSkills ?? []),
    ];
    allSkills.forEach((skill) => {
      skills[skill] = {
        keyValue: skill,
        level: 1,
        xp: 50,
        locked: false,
      };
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

  private mapInstitution(formValue: any): string {
    switch (formValue.currentSituation) {
      case 'high_school':
        return 'Centro de Educación Secundaria';
      case 'vocational_training':
        return 'Centro de Formación Profesional';
      case 'not_studying':
        return 'Sin institución educativa';
      default:
        return 'Institución desconocida';
    }
  }

  private mapCourseName(formValue: any): string {
    switch (formValue.currentSituation) {
      case 'high_school':
        return 'Educación Secundaria';
      case 'vocational_training':
        return 'Formación Profesional';
      case 'not_studying':
        return 'Sin estudios actuales';
      default:
        return 'No especificado';
    }
  }

  private mapPerformance(value: any): number | undefined {
    const map: Record<string, number> = {
      low: 40,
      average: 60,
      high: 80,
      excellent: 95,
    };
    return map[value];
  }

  private calculateAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  }

  private getNationalityLabel(value: string): string {
    const nationalities: { [key: string]: string } = {
      es: 'Español 🇪🇸',
      us: 'Estadounidense 🇺🇸',
      gb: 'Británico 🇬🇧',
    };
    return nationalities[value] || value;
  }

  getBackgroundLabel(value: string): string {
    const backgrounds: { [key: string]: string } = {
      graduate: 'Recién Graduado Universitario 🎓',
      professional: 'Profesional con Experiencia 💼',
    };
    return backgrounds[value] || value;
  }

  getCityLabel(value: string): string {
    const cities: { [key: string]: string } = {
      madrid: 'Madrid 🏙️',
      barcelona: 'Barcelona 🌉',
    };
    return cities[value] || value;
  }

  getCareerLabel(value: string): string {
    const careers: { [key: string]: string } = {
      software: 'Desarrollo de Software 💻',
      data: 'Análisis de Datos 📊',
    };
    return careers[value] || value;
  }

  onActionClick(action: string): void {
    switch (action) {
      case 'random':
        this.generateRandomCharacter();
        break;
      case 'clear':
        this.clearForm();
        break;
      case 'preview':
        this.showCurrentPreview();
        break;
      case 'saveTemplate':
        this.saveAsTemplate();
        break;
    }
  }

  generateRandomCharacter(): void {
    const firstNames = [
      'Carlos',
      'Ana',
      'Juan',
      'Sofía',
      'Alex',
      'María',
      'David',
      'Laura',
    ];
    const lastNames = [
      'Rodríguez',
      'Martínez',
      'García',
      'López',
      'Fernández',
      'González',
      'Pérez',
      'Sánchez',
    ];

    const randomCharacter = {
      fullName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      birthDate: this.getRandomDate(2005, 2007),
      gender: ['male', 'female', 'nonbinary'][Math.floor(Math.random() * 3)],
      city: PROVINCIAS_ESPAÑA[Math.floor(Math.random() * 4)],
      currentSituation: ['high_school', 'vocational_training', 'not_studying'][
        Math.floor(Math.random() * 3)
      ],
      educationLevel: ['none', 'basic', 'highschool', 'technical'][
        Math.floor(Math.random() * 4)
      ],
      academicPerformance: ['low', 'average', 'high', 'excellent'][
        Math.floor(Math.random() * 4)
      ],
      careerInterest: ['technology', 'health', 'business', 'creative'][
        Math.floor(Math.random() * 4)
      ],
      aspiration: ['university', 'fp_superior', 'entrepreneurship', 'unsure'][
        Math.floor(Math.random() * 4)
      ],
      familySituation: [
        'stable_family',
        'working_family',
        'entrepreneur_family',
      ][Math.floor(Math.random() * 3)],
      economicSupport: ['full_support', 'partial_support', 'minimal_support'][
        Math.floor(Math.random() * 3)
      ],
      monthlyIncome: Math.floor(Math.random() * 1000),
      savings: Math.floor(Math.random() * 2000),
      debts: Math.floor(Math.random() * 1000),
      gameDifficulty: ['simulation', 'realistic', 'challenging'][
        Math.floor(Math.random() * 3)
      ],
      gameFocus: ['strategic', 'narrative', 'professional'][
        Math.floor(Math.random() * 3)
      ],
      terms: true,
    };

    this.formDynamicComponent.setFormValues(randomCharacter);
    this.updateCharacterPreview(randomCharacter);
    alert('¡Personaje aleatorio generado!');
  }

  private getRandomDate(startYear: number, endYear: number): string {
    const year =
      Math.floor(Math.random() * (endYear - startYear + 1)) + startYear;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  }

  clearForm(): void {
    if (this.formDynamicComponent) {
      this.formDynamicComponent.resetForm();
    }
  }

  showCurrentPreview(): void {
    if (this.formDynamicComponent) {
      const data = this.formDynamicComponent.getForm().value;
      this.updateCharacterPreview(data);
    }
  }

  saveAsTemplate(): void {
    if (this.formDynamicComponent) {
      const data = this.formDynamicComponent.getForm().value;
      const templateName = prompt(
        'Nombre para la plantilla:',
        `Plantilla ${new Date().toLocaleDateString()}`,
      );
      if (templateName) {
        console.log('Guardando plantilla:', templateName, data);
        alert(`Plantilla "${templateName}" guardada exitosamente`);
      }
    }
  }

  onFormChange(data: any): void {
    this.updateCharacterPreview(data);
  }

  // Métodos para la sección educativa y económica
  getEducationLevelLabel(level: string): string {
    const levels: { [key: string]: string } = {
      none: 'Sin estudios formales',
      basic: 'Educación básica',
      highschool: 'Bachillerato/Preparatoria',
      technical: 'Técnico/FP',
      university: 'Universitario',
    };
    return levels[level] || 'No especificado';
  }

  getEducationFieldLabel(field: string): string {
    const fields: { [key: string]: string } = {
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
    const performances: { [key: string]: string } = {
      low: 'Bajo',
      average: 'Promedio',
      high: 'Alto',
      excellent: 'Excelente',
    };
    return performances[performance] || 'No evaluado';
  }

  getEducationGapLabel(gap: string): string {
    const gaps: { [key: string]: string } = {
      math: 'Matemáticas',
      language: 'Lenguaje',
      english: 'Inglés',
      digital: 'Competencias digitales',
      science: 'Ciencias básicas',
    };
    return gaps[gap] || gap;
  }

  calculateEducationalPotential(): number {
    let potential = 1;
    const levelScore: { [key: string]: number } = {
      none: 0,
      basic: 0,
      highschool: 1,
      technical: 1,
      university: 2,
    };
    potential += levelScore[this.characterPreview.educationLevel] || 0;
    if (
      this.characterPreview.academicPerformance === 'high' ||
      this.characterPreview.academicPerformance === 'excellent'
    ) {
      potential += 1;
    }
    return Math.max(1, Math.min(potential, 3));
  }

  formatCurrency(amount: number): string {
    if (amount === undefined || amount === null) amount = 0;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  formatCurrencyEconomy(
    familySituation: string,
    onlyNumber: boolean = false,
  ): any {
    let amount = 0;
    switch (familySituation) {
      case 'stable_family':
        amount = 400;
        break;
      case 'working_family':
        amount = 1000;
        break;
      case 'difficult_situation':
        amount = 0;
        break;
      default:
        amount = 0;
        break;
    }
    if (amount === undefined || amount === null) amount = 0;
    if (onlyNumber) return amount;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  calculateIncomeLevel(): string {
    switch (this.characterPreview.familySituation) {
      case 'stable_family':
        return 'medium';
      case 'working_family':
        return 'high';
      case 'difficult_situation':
        return 'low';
      default:
        return 'low';
    }
  }

  getIncomeLevelLabel(level: string): string {
    const levels: { [key: string]: string } = {
      low: 'Bajos ingresos',
      medium: 'Ingresos medios',
      high: 'Buenos ingresos',
    };
    return levels[level] || 'No especificado';
  }

  getIncomeSourceLabel(source: string): string {
    const sources: { [key: string]: string } = {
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
    if (this.characterPreview.residentialCity === 'no') {
      expenses.push({
        category: 'Vivienda',
        amount: this.characterPreview.city.avgRoomRent || 0,
      });
    } else {
      expenses.push({ category: 'Vivienda', amount: 0 });
    }
    if (this.characterPreview.expenses.education > 0) {
      expenses.push({
        category: 'Educación',
        amount: this.characterPreview.expenses.education,
      });
    }
    if (this.characterPreview.expenses.other > 0) {
      expenses.push({
        category: 'Otros',
        amount: this.characterPreview.expenses.other,
      });
    }
    return expenses;
  }

  getMonthlyExpensesSummaryBack(): CharacterExpenses {
    const expenses: CharacterExpenses = {
      housing: 0,
      food: 0,
      transport: 0,
      education: 0,
      other: 0,
    };
    if (this.characterPreview.residentialCity === 'no') {
      expenses.housing = this.characterPreview.city?.avgRoomRent || 0;
    }
    expenses.food = this.characterPreview.expenses?.food || 200;
    expenses.transport = this.characterPreview.expenses?.transport || 50;
    if ((this.characterPreview.expenses?.education || 0) > 0) {
      expenses.education = this.characterPreview.expenses.education;
    }
    if ((this.characterPreview.expenses?.other || 0) > 0) {
      expenses.other = this.characterPreview.expenses.other;
    }
    return expenses;
  }

  getMonthlyIncomesSummary(): { category: string; amount: number } {
    const incomes = {
      category: 'Familia',
      amount: this.formatCurrencyEconomy(
        this.characterPreview.familySituation,
        true,
      ),
    };
    return incomes;
  }

  calculateMonthlyBalance(): number {
    let income = 0;
    switch (this.characterPreview.familySituation) {
      case 'stable_family':
        income = 400;
        break;
      case 'working_family':
        income = 1000;
        break;
      case 'difficult_situation':
        income = 0;
        break;
      default:
        income = 0;
        break;
    }
    const totalExpenses = this.getMonthlyExpensesSummary().reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    return income - totalExpenses;
  }

  getBalanceStatusLabel(balance: number): string {
    if (balance < 0) return 'Déficit mensual';
    if (balance < 100) return 'Ajustado justo';
    if (balance < 500) return 'Con capacidad de ahorro';
    return 'Buen margen financiero';
  }

  getSavingsLevelLabel(savings: number): string {
    if (!savings || savings === 0) return 'Sin ahorros';
    if (savings < 500) return 'Ahorros básicos';
    if (savings < 2000) return 'Colchón moderado';
    return 'Buena reserva financiera';
  }

  getDebtLevelLabel(debt: number): string {
    if (!debt || debt === 0) return 'Sin deudas';
    if (debt < 1000) return 'Deuda manejable';
    if (debt < 5000) return 'Deuda significativa';
    return 'Deuda elevada';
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
    const capacities: { [key: string]: string } = {
      none: 'Muy limitada',
      low: 'Limitada',
      medium: 'Moderada',
      high: 'Buena',
    };
    return capacities[capacity] || 'No evaluada';
  }

  calculateEducationCareerCompatibility(): number {
    let score = 5;
    if (
      this.characterPreview.educationLevel === 'technical' &&
      (this.characterPreview.careerInterest === 'technology' ||
        this.characterPreview.careerInterest === 'construction')
    ) {
      score += 3;
    }
    if (
      this.characterPreview.academicPerformance === 'high' ||
      this.characterPreview.academicPerformance === 'excellent'
    ) {
      if (this.characterPreview.aspiration === 'university') {
        score += 2;
      }
    }
    if (
      this.characterPreview.educationGaps &&
      this.characterPreview.educationGaps.length > 2
    ) {
      score -= 2;
    }
    return Math.max(1, Math.min(score, 10));
  }

  calculateFinancialCapacity(): number {
    let capacity = 1;
    const incomeLevel = this.calculateIncomeLevel();
    if (incomeLevel === 'medium') capacity += 1;
    if (incomeLevel === 'high') capacity += 2;
    if ((this.characterPreview.savings || 0) > 1000) capacity += 1;
    if (this.calculateMonthlyBalance() > 200) capacity += 1;
    return Math.max(1, Math.min(capacity, 3));
  }

  getAvatarByAgeAndSituation(age: number, situation: string): string {
    const avatars: { [key: string]: string } = {
      high_school: '👨‍🎓',
      vocational_training: '🔧',
      not_studying: '🏠',
    };
    return avatars[situation] || (age < 18 ? '👦' : '👤');
  }

  getSituationLabel(situation: string): string {
    const labels: { [key: string]: string } = {
      high_school: 'Estudiante de Secundaria',
      vocational_training: 'Estudiante de FP',
      not_studying: 'Sin estudios actuales',
    };
    return labels[situation] || 'Nueva situación';
  }

  getCurrentSituationLabel(situation: string): string {
    const labels: { [key: string]: string } = {
      high_school: '🎓 ESO/Bachillerato',
      vocational_training: '🔧 FP Básica/Media',
      not_studying: '🏠 Sin estudios',
    };
    return labels[situation] || situation;
  }

  getCityName(city: string): string {
    const cities: { [key: string]: string } = {
      madrid: 'Madrid',
      barcelona: 'Barcelona',
      valencia: 'Valencia',
      sevilla: 'Sevilla',
      bilbao: 'Bilbao',
      malaga: 'Málaga',
      zaragoza: 'Zaragoza',
      murcia: 'Murcia',
      palma: 'Palma',
      granada: 'Granada',
    };
    return cities[city] || city;
  }

  getCareerInterestLabel(interest: string): string {
    const interests: { [key: string]: string } = {
      technology: '💻 Tecnología',
      health: '🏥 Salud',
      construction: '🏗️ Construcción',
      business: '📊 Negocios',
      creative: '🎨 Creativo',
      social: '⚖️ Social',
      science: '🔬 Ciencia',
      hospitality: '🍽️ Hostelería',
    };
    return interests[interest] || interest;
  }

  getAspirationLabel(aspiration: string): string {
    const aspirations: { [key: string]: string } = {
      university: '👨‍🎓 Universidad',
      fp_superior: '🔧 FP Superior',
      entrepreneurship: '🚀 Emprender',
      technical: '👷‍♀️ Oficio técnico',
      artistic: '🎭 Arte',
      sports: '⚽ Deporte',
      unsure: '🤔 Indeciso',
    };
    return aspirations[aspiration] || aspiration;
  }

  getEconomicSupportLabel(support: string): string {
    const supports: { [key: string]: string } = {
      full_support: 'Completo',
      partial_support: 'Parcial',
      minimal_support: 'Mínimo',
      no_support: 'Ninguno',
    };
    return supports[support] || support;
  }

  getAvailableTimeLabel(time: string): string {
    const times: { [key: string]: string } = {
      full_time: 'Tiempo completo',
      part_time: 'Medio tiempo',
      weekends: 'Fines de semana',
      limited: 'Muy limitado',
    };
    return times[time] || time;
  }

  getResourceLabel(resource: string): string {
    const resources: { [key: string]: string } = {
      internet: '🌐',
      computer: '💻',
      library: '📚',
      free_courses: '🎓',
      mentor: '👨‍🏫',
      scholarship: '💰',
    };
    return resources[resource] || resource;
  }

  getStrengthLabel(strength: string): string {
    const strengths: { [key: string]: string } = {
      math_logic: 'Matemáticas',
      verbal_communication: 'Comunicación',
      creativity: 'Creatividad',
      teamwork: 'Equipo',
      responsibility: 'Responsabilidad',
      adaptability: 'Adaptabilidad',
      leadership: 'Liderazgo',
      problem_solving: 'Problemas',
    };
    return strengths[strength] || strength;
  }

  getTechnicalSkillLabel(skill: string): string {
    const skills: { [key: string]: string } = {
      basic_computer: 'Informática',
      office: 'Ofimática',
      basic_programming: 'Programación',
      graphic_design: 'Diseño',
      mechanics: 'Mecánica',
      electricity: 'Electricidad',
      cooking: 'Cocina',
      languages: 'Idiomas',
    };
    return skills[skill] || skill;
  }

  getFamilySituationLabel(situation: string): string {
    const situations: { [key: string]: string } = {
      stable_family: 'Estable',
      working_family: 'Trabajadora',
      entrepreneur_family: 'Emprendedora',
      academic_family: 'Académica',
      difficult_situation: 'Complicada',
    };
    return situations[situation] || situation;
  }

  getFamilyExpectationLabel(expectation: string): string {
    const expectations: { [key: string]: string } = {
      expect_university: 'Estudiar',
      expect_trade: 'Oficio',
      expect_family_business: 'Negocio',
      expect_work: 'Trabajar',
      expect_independence: 'Independencia',
    };
    return expectations[expectation] || expectation;
  }

  getChallengeLabel(challenge: string): string {
    const challenges: { [key: string]: string } = {
      financial: 'Dificultades económicas',
      family_issues: 'Problemas familiares',
      academic: 'Dificultades académicas',
      health_issues: 'Problemas de salud',
      motivation: 'Falta de motivación',
      indecision: 'Dificultad para decidir',
      social_pressure: 'Presión social',
      distance: 'Distancia a centros',
    };
    return challenges[challenge] || challenge;
  }

  getSupportLabel(support: string): string {
    const supports: { [key: string]: string } = {
      family_support: 'Familia',
      friends_support: 'Amigos',
      teachers_support: 'Profesores',
      counselor_support: 'Orientador',
      community_support: 'Comunidad',
      support_groups: 'Grupos',
    };
    return supports[support] || support;
  }

  getGameDifficultyLabel(difficulty: string): string {
    const difficulties: { [key: string]: string } = {
      simulation: 'Simulación',
      realistic: 'Realista',
      challenging: 'Desafiante',
      survival: 'Supervivencia',
    };
    return difficulties[difficulty] || difficulty;
  }

  getGameFocusLabel(focus: string): string {
    const focuses: { [key: string]: string } = {
      narrative: 'Narrativo',
      strategic: 'Estratégico',
      social: 'Social',
      professional: 'Profesional',
    };
    return focuses[focus] || focus;
  }

  getPotentialScore(): number {
    let score = 3;
    if (this.characterPreview.economicSupport === 'full_support') score++;
    if (this.characterPreview.availableTime === 'full_time') score++;
    if (
      this.characterPreview.learningResources &&
      this.characterPreview.learningResources.length >= 3
    )
      score++;
    if (
      this.characterPreview.strengths &&
      this.characterPreview.strengths.length >= 2
    )
      score++;
    if (
      this.characterPreview.technicalSkills &&
      this.characterPreview.technicalSkills.length >= 2
    )
      score++;
    if (
      this.characterPreview.educationLevel === 'technical' ||
      this.characterPreview.educationLevel === 'university'
    )
      score++;
    if (
      this.characterPreview.academicPerformance === 'high' ||
      this.characterPreview.academicPerformance === 'excellent'
    )
      score++;
    if (this.calculateIncomeLevel() === 'high') score++;
    if ((this.characterPreview.savings || 0) > 1000) score++;
    if (
      this.characterPreview.challenges &&
      this.characterPreview.challenges.length >= 2
    )
      score--;
    if (this.characterPreview.familySituation === 'difficult_situation')
      score--;
    if (
      this.characterPreview.educationGaps &&
      this.characterPreview.educationGaps.length >= 3
    )
      score--;
    if ((this.characterPreview.debts || 0) > 2000) score--;
    return Math.max(1, Math.min(5, score));
  }

  updateCharacterPreview(data: any): void {
    const age = this.calculateYearsDifference(data.birthDate);
    this.selectedAvatar = data.avatar;
    this.characterPreview = {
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
      learningResources: Array.isArray(data.learningResources)
        ? data.learningResources
        : [],
      strengths: Array.isArray(data.strengths) ? data.strengths : [],
      technicalSkills: Array.isArray(data.technicalSkills)
        ? data.technicalSkills
        : [],
      familySituation: data.familySituation || 'stable_family',
      familyExpectations: Array.isArray(data.familyExpectations)
        ? data.familyExpectations
        : [],
      challenges: Array.isArray(data.challenges) ? data.challenges : [],
      supportSystem: Array.isArray(data.supportSystem)
        ? data.supportSystem
        : [],
      educationLevel: data.educationLevel || 'basic',
      educationField: data.educationField || '',
      educationSpecialization: data.educationSpecialization || '',
      academicPerformance: data.academicPerformance || 'average',
      educationGaps: Array.isArray(data.educationGaps)
        ? data.educationGaps
        : [],
      monthlyIncome: data.monthlyIncome || 0,
      incomeSources: Array.isArray(data.incomeSources)
        ? data.incomeSources
        : [],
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
      longTermGoals: Array.isArray(data.longTermGoals)
        ? data.longTermGoals
        : [],
      shortTermGoals: Array.isArray(data.shortTermGoals)
        ? data.shortTermGoals
        : [],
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
    const d1 = date1 instanceof Date ? date1 : new Date(date1);
    const d2 = date2 instanceof Date ? date2 : new Date(date2);
    let years = d2.getFullYear() - d1.getFullYear();
    const monthDiff = d2.getMonth() - d1.getMonth();
    const dayDiff = d2.getDate() - d1.getDate();
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      years--;
    }
    return Math.max(0, years);
  }

  applyTheme(themeId: string): void {
    const theme = this.themes.find((t) => t.id === themeId);
    if (!theme) return;
    const themeClasses = [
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
    ];
    themeClasses.forEach((cls) => {
      document.documentElement.classList.remove(cls);
    });
    if (themeId !== 'light') {
      document.documentElement.classList.add(theme.cssClass);
    }
    localStorage.setItem('lm_theme', themeId);
  }

  private calculateXpAcademy(education: any, academicPerformance: any): number {
    let xp: number = 0;
    if (education === 'basic') {
      xp = xp + 5;
      switch (academicPerformance) {
        case 'average':
          return (xp = xp + 10);
        case 'high':
          return (xp = xp + 15);
        case 'excellent':
          return (xp = xp + 20);
        default:
          return xp;
      }
    } else return 0;
  }

  setFormationForms(tipe: string): any {
    let education: any[] = [];
    switch (tipe) {
      case 'high_school':
        education.push(this.mapperEducation(HIGH_SCHOOL));
        return education;
      case 'vocational_training':
        education.push(this.mapperEducation(FORMACION_PROFESIONAL));
        return education;
      default:
        return;
    }
  }

  private mapperEducation(formation: any): Education {
    return {
      id: 0,
      characterId: 0,
      trainingId: formation.id,
      trainingName: formation.name,
      trainingType: formation.type,
      trainingDifficulty: formation.difficulty,
      status: formation.locked ? 'AVAILABLE' : 'AVAILABLE',
      progress: 0,
      investedHours: 0,
      startedAt: formation.lastPracticed ?? null,
      finishedAt: null,
      academicXpGained: formation.xp,
      applied: false,
    };
  }

  fullLines: { plain: string }[] = [];
  bubbleMinHeight = '120px';
  displayedLines: string[] = [];
  currentLineText: string | null = null;
  isTypingComplete = false;
  private currentLineIndex = 0;
  private typingSpeed = 40;
  private linePause = 800;

  typeLine() {
    if (this.currentLineIndex >= this.fullLines.length) {
      this.isTypingComplete = true;
      this.currentLineText = null;
      return;
    }
    const line = this.fullLines[this.currentLineIndex];
    const plainText = line.plain;
    let charIndex = 0;
    this.currentLineText = '';
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
    }
    this.typingInterval = setInterval(() => {
      if (charIndex < plainText.length) {
        this.currentLineText = plainText.substring(0, charIndex + 1);
        charIndex++;
      } else {
        clearInterval(this.typingInterval);
        this.displayedLines.push(line.plain);
        this.currentLineText = null;
        this.currentLineIndex++;
        setTimeout(() => this.typeLine(), this.linePause);
      }
    }, this.typingSpeed);
  }

  changeAvatar(): void {
    const currentIndex = this.avatars.indexOf(this.selectedAvatar!);
    const nextIndex = (currentIndex + 1) % this.avatars.length;
    this.selectedAvatar = this.avatars[nextIndex];
  }
}
