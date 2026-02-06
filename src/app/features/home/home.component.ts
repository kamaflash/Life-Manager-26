import { Component } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { HeaderComponent } from '../../shared/header/header.component'

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `

    <main class="max-w-6xl mx-auto px-4 py-16">
      <section class="bg-gradient-to-b from-white/5 to-transparent rounded-xl p-10 shadow-lg text-center">
        <h1 class="text-4xl md:text-5xl font-extrabold text-white">Life Manager</h1>
        <p class="mt-4 text-lg text-slate-200 max-w-2xl mx-auto">
          Shape a character's life — learn skills, build a career, manage relationships and balance well-being.
          Make choices, face tradeoffs, and watch your character evolve.
        </p>

        <div class="mt-8 flex justify-center gap-4">
          <a routerLink="/simulator" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-md font-semibold shadow">Start playing</a>
          <a routerLink="/simulator" class="inline-flex items-center gap-2 border border-white/10 text-white px-5 py-3 rounded-md hover:bg-white/5">Demo simulator</a>
        </div>
      </section>

      <section class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 bg-white/3 rounded-lg">
          <h3 class="font-semibold text-lg">Skill progression</h3>
          <p class="mt-2 text-sm text-slate-200">Train skills through actions, with multipliers from education and interests.</p>
        </div>
        <div class="p-6 bg-white/3 rounded-lg">
          <h3 class="font-semibold text-lg">Balance & Tradeoffs</h3>
          <p class="mt-2 text-sm text-slate-200">Every action has benefits and costs — manage energy, stress, and resources wisely.</p>
        </div>
        <div class="p-6 bg-white/3 rounded-lg">
          <h3 class="font-semibold text-lg">Persistence & Achievements</h3>
          <p class="mt-2 text-sm text-slate-200">Save progress, earn achievements, and unlock long-term goals.</p>
        </div>
      </section>

      <footer class="mt-12 text-sm text-slate-400 text-center">
        <p>Made with ❤️ — Prototype build. Preferences & balance subject to tuning.</p>
      </footer>
    </main>
  `,
})
export class HomeComponent {}
