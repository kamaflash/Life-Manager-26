import { Injectable } from '@angular/core';
import { SAMPLE_CHAR_ALEX, SAMPLE_CHAR_BETH } from '../data/sample-characters';
import { Character } from '../entities/character.entity';

@Injectable({
  providedIn: 'root',
})
export class CharacterService {
  private characters: Character[] = [SAMPLE_CHAR_ALEX, SAMPLE_CHAR_BETH];
  private currentIdx = 0;

  getAll() {
    // return deep copy to avoid external mutation
    return this.characters.map((c) =>
      JSON.parse(JSON.stringify(c)),
    ) as Character[];
  }

  getCurrent() {
    return JSON.parse(
      JSON.stringify(this.characters[this.currentIdx]),
    ) as Character;
  }

  setCurrentById(id: string) {
    const idx = this.characters.findIndex((c: any) => c.id === id);
    if (idx >= 0) this.currentIdx = idx;
  }

  addCharacter(c: Character) {
    this.characters.push(c);
  }
}
