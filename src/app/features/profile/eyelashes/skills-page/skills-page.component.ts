import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

@Component({
  selector: 'app-skills-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss'
})
export class SkillsPageComponent {
  @Input() character!: Character;

  constructor(private i18nService: I18nService) {}

  getSkillsArray() {
    return Object.values(this.character.skills);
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
      languages: 'translate',
    };
    return icons[skillKey] || 'psychology';
  }
  getSkillLabel(skillKey: string | null | undefined): string {
  if (!skillKey) {
    return '—';
  }

  const labels: { [key: string]: string } = {
    // TECHNOLOGY
    basic_programming: this.i18nService.translate('profile.skills.basic_programming'),
    logic_thinking: this.i18nService.translate('profile.skills.logic_thinking'),
    web_design: this.i18nService.translate('profile.skills.web_design'),
    frontend_development: this.i18nService.translate('profile.skills.frontend_development'),
    data_analysis: this.i18nService.translate('profile.skills.data_analysis'),
    statistics: this.i18nService.translate('profile.skills.statistics'),
    python_basics: this.i18nService.translate('profile.skills.python_basics'),
    cybersecurity_basics: this.i18nService.translate('profile.skills.cybersecurity_basics'),
    network_safety: this.i18nService.translate('profile.skills.network_safety'),
    react: this.i18nService.translate('profile.skills.react'),
    angular: this.i18nService.translate('profile.skills.angular'),
    devops_basics: this.i18nService.translate('profile.skills.devops_basics'),
    ci_cd: this.i18nService.translate('profile.skills.ci_cd'),
    automation: this.i18nService.translate('profile.skills.automation'),
    cloud_basics: this.i18nService.translate('profile.skills.cloud_basics'),
    aws: this.i18nService.translate('profile.skills.aws'),
    azure: this.i18nService.translate('profile.skills.azure'),
    google_cloud: this.i18nService.translate('profile.skills.google_cloud'),
    ai_basics: this.i18nService.translate('profile.skills.ai_basics'),
    machine_learning: this.i18nService.translate('profile.skills.machine_learning'),
    python_advanced: this.i18nService.translate('profile.skills.python_advanced'),
    java_advanced: this.i18nService.translate('profile.skills.java_advanced'),
    object_oriented_design: this.i18nService.translate('profile.skills.object_oriented_design'),
    web_security: this.i18nService.translate('profile.skills.web_security'),
    big_data: this.i18nService.translate('profile.skills.big_data'),
    sql: this.i18nService.translate('profile.skills.sql'),
    mobile_development: this.i18nService.translate('profile.skills.mobile_development'),
    react_native: this.i18nService.translate('profile.skills.react_native'),
    flutter: this.i18nService.translate('profile.skills.flutter'),
    robotics: this.i18nService.translate('profile.skills.robotics'),
    physics_applied: this.i18nService.translate('profile.skills.physics_applied'),

    // HEALTH
    public_health_basics: this.i18nService.translate('profile.skills.public_health_basics'),
    health_awareness: this.i18nService.translate('profile.skills.health_awareness'),
    nutrition_basics: this.i18nService.translate('profile.skills.nutrition_basics'),
    diet_planning: this.i18nService.translate('profile.skills.diet_planning'),
    first_aid: this.i18nService.translate('profile.skills.first_aid'),
    emergency_response: this.i18nService.translate('profile.skills.emergency_response'),
    human_anatomy: this.i18nService.translate('profile.skills.human_anatomy'),
    physiology_basics: this.i18nService.translate('profile.skills.physiology_basics'),
    physiotherapy_basics: this.i18nService.translate('profile.skills.physiotherapy_basics'),
    rehabilitation: this.i18nService.translate('profile.skills.rehabilitation'),
    mental_health_awareness: this.i18nService.translate('profile.skills.mental_health_awareness'),
    stress_management: this.i18nService.translate('profile.skills.stress_management'),
    pharmacology_basics: this.i18nService.translate('profile.skills.pharmacology_basics'),
    medication_management: this.i18nService.translate('profile.skills.medication_management'),
    medical_diagnostics: this.i18nService.translate('profile.skills.medical_diagnostics'),
    clinical_procedures: this.i18nService.translate('profile.skills.clinical_procedures'),
    nursing_basics: this.i18nService.translate('profile.skills.nursing_basics'),
    patient_care: this.i18nService.translate('profile.skills.patient_care'),
    biomedicine: this.i18nService.translate('profile.skills.biomedicine'),
    lab_techniques: this.i18nService.translate('profile.skills.lab_techniques'),
    medical_research: this.i18nService.translate('profile.skills.medical_research'),

    // CONSTRUCTION
    construction_basics: this.i18nService.translate('profile.skills.construction_basics'),
    material_handling: this.i18nService.translate('profile.skills.material_handling'),
    masonry: this.i18nService.translate('profile.skills.masonry'),
    structural_basics: this.i18nService.translate('profile.skills.structural_basics'),
    plumbing: this.i18nService.translate('profile.skills.plumbing'),
    water_systems: this.i18nService.translate('profile.skills.water_systems'),
    electrical_installation: this.i18nService.translate('profile.skills.electrical_installation'),
    wiring: this.i18nService.translate('profile.skills.wiring'),
    carpentry_basics: this.i18nService.translate('profile.skills.carpentry_basics'),
    woodwork: this.i18nService.translate('profile.skills.woodwork'),
    construction_safety: this.i18nService.translate('profile.skills.construction_safety'),
    risk_management: this.i18nService.translate('profile.skills.risk_management'),
    blueprint_reading: this.i18nService.translate('profile.skills.blueprint_reading'),
    technical_drawing: this.i18nService.translate('profile.skills.technical_drawing'),
    concrete_technology: this.i18nService.translate('profile.skills.concrete_technology'),
    structural_analysis: this.i18nService.translate('profile.skills.structural_analysis'),
    hvac_installation: this.i18nService.translate('profile.skills.hvac_installation'),
    ventilation_systems: this.i18nService.translate('profile.skills.ventilation_systems'),
    project_management: this.i18nService.translate('profile.skills.project_management'),
    construction_coordination: this.i18nService.translate('profile.skills.construction_coordination'),

    // BUSINESS
    BASIC_management: this.i18nService.translate('profile.skills.basic_management'),
    digital_marketing: this.i18nService.translate('profile.skills.digital_marketing'),
    financial_other: this.i18nService.translate('profile.skills.financial_other'),
    team_leadership: this.i18nService.translate('profile.skills.team_leadership'),
    business_planning: this.i18nService.translate('profile.skills.business_planning'),
    startup_other: this.i18nService.translate('profile.skills.startup_other'),
    economic_fundamentals: this.i18nService.translate('profile.skills.economic_fundamentals'),
    project_other: this.i18nService.translate('profile.skills.project_other'),
    sales_skills: this.i18nService.translate('profile.skills.sales_skills'),
    negotiation: this.i18nService.translate('profile.skills.negotiation'),
    conflict_resolution: this.i18nService.translate('profile.skills.conflict_resolution'),
    business_strategy: this.i18nService.translate('profile.skills.business_strategy'),

    // CREATIVE
    basic_graphic_design: this.i18nService.translate('profile.skills.basic_graphic_design'),
    basic_photography: this.i18nService.translate('profile.skills.basic_photography'),
    digital_illustration: this.i18nService.translate('profile.skills.digital_illustration'),
    uiux_design: this.i18nService.translate('profile.skills.uiux_design'),
    basic_music_theory: this.i18nService.translate('profile.skills.basic_music_theory'),
    advanced_photography: this.i18nService.translate('profile.skills.advanced_photography'),
    video_editing: this.i18nService.translate('profile.skills.video_editing'),
    creative_writing: this.i18nService.translate('profile.skills.creative_writing'),
    digital_animation: this.i18nService.translate('profile.skills.digital_animation'),
    music_production: this.i18nService.translate('profile.skills.music_production'),
    social_media_management: this.i18nService.translate('profile.skills.social_media_management'),
    interior_design: this.i18nService.translate('profile.skills.interior_design'),
    fashion_design: this.i18nService.translate('profile.skills.fashion_design'),
    game_design: this.i18nService.translate('profile.skills.game_design'),
    game_mechanics: this.i18nService.translate('profile.skills.game_mechanics'),

    // SOCIAL
    basic_teaching: this.i18nService.translate('profile.skills.basic_teaching'),
    child_psychology_basic: this.i18nService.translate('profile.skills.child_psychology_basic'),
    community_work_basic: this.i18nService.translate('profile.skills.community_work_basic'),
    advanced_psychology: this.i18nService.translate('profile.skills.advanced_psychology'),
    edtech_tools: this.i18nService.translate('profile.skills.edtech_tools'),
    counseling_skills: this.i18nService.translate('profile.skills.counseling_skills'),
    special_education: this.i18nService.translate('profile.skills.special_education'),
    social_policy_analysis: this.i18nService.translate('profile.skills.social_policy_analysis'),
    advanced_counseling: this.i18nService.translate('profile.skills.advanced_counseling'),
    youth_programs: this.i18nService.translate('profile.skills.youth_programs'),
    community_development: this.i18nService.translate('profile.skills.community_development'),
    education_policy_analysis: this.i18nService.translate('profile.skills.education_policy_analysis'),
    community_psychology: this.i18nService.translate('profile.skills.community_psychology'),

    // SCIENCE
    basic_biology: this.i18nService.translate('profile.skills.basic_biology'),
    basic_chemistry: this.i18nService.translate('profile.skills.basic_chemistry'),
    basic_physics: this.i18nService.translate('profile.skills.basic_physics'),
    genetics_basics: this.i18nService.translate('profile.skills.genetics_basics'),
    microbiology: this.i18nService.translate('profile.skills.microbiology'),
    organic_chemistry: this.i18nService.translate('profile.skills.organic_chemistry'),
    biochemistry: this.i18nService.translate('profile.skills.biochemistry'),
    environmental_science: this.i18nService.translate('profile.skills.environmental_science'),
    research_methods: this.i18nService.translate('profile.skills.research_methods'),
    genetic_engineering: this.i18nService.translate('profile.skills.genetic_engineering'),
    chemical_analysis: this.i18nService.translate('profile.skills.chemical_analysis'),
    ecology_basics: this.i18nService.translate('profile.skills.ecology_basics'),
    lab_safety: this.i18nService.translate('profile.skills.lab_safety'),

    // HOSPITALITY
    basic_cooking: this.i18nService.translate('profile.skills.basic_cooking'),
    basic_pastry: this.i18nService.translate('profile.skills.basic_pastry'),
    intermediate_cooking: this.i18nService.translate('profile.skills.intermediate_cooking'),
    food_safety: this.i18nService.translate('profile.skills.food_safety'),
    international_cuisine: this.i18nService.translate('profile.skills.international_cuisine'),
    restaurant_management: this.i18nService.translate('profile.skills.restaurant_management'),
    barista_skills: this.i18nService.translate('profile.skills.barista_skills'),
    event_planning: this.i18nService.translate('profile.skills.event_planning'),
    tourism_management: this.i18nService.translate('profile.skills.tourism_management'),
    food_presentation: this.i18nService.translate('profile.skills.food_presentation'),
    hotel_operations: this.i18nService.translate('profile.skills.hotel_operations'),
    food_cost_control: this.i18nService.translate('profile.skills.food_cost_control'),
    customer_service: this.i18nService.translate('profile.skills.customer_service'),
    cocktail_preparation: this.i18nService.translate('profile.skills.cocktail_preparation'),

    // EDUCATION
    basic_skills: this.i18nService.translate('profile.skills.basic_skills'),
    reading: this.i18nService.translate('profile.skills.reading'),
    writing: this.i18nService.translate('profile.skills.writing'),
    basic_math: this.i18nService.translate('profile.skills.basic_math'),
    communication: this.i18nService.translate('profile.skills.communication'),

    math_logic: this.i18nService.translate('profile.mathLogic'),
      creativity: this.i18nService.translate('profile.creativity'),
      responsibility: this.i18nService.translate('profile.responsibility'),
      basic_computer: this.i18nService.translate('profile.basicComputer'),
      verbal_communication: this.i18nService.translate('profile.verbalCommunication'),
      teamwork: this.i18nService.translate('profile.teamwork'),
      adaptability: this.i18nService.translate('profile.adaptability'),
      leadership: this.i18nService.translate('profile.leadership'),
      problem_solving: this.i18nService.translate('profile.problemSolving'),
      office: this.i18nService.translate('profile.office'),
      graphic_design: this.i18nService.translate('profile.graphicDesign'),
      mechanics: this.i18nService.translate('profile.mechanics'),
      electricity: this.i18nService.translate('profile.electricity'),
      cooking: this.i18nService.translate('profile.cooking'),
      languages: this.i18nService.translate('profile.languages'),
  };

  return labels[skillKey] || skillKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}
}
