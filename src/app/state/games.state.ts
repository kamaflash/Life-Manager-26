import { createAction, createReducer, on } from "@ngrx/store";

export interface GamesState {
  loaded: boolean;
}

export const initialState: GamesState = {
  loaded: false,
};

export const loadGames = createAction("[Games] Load Games");

export const gamesReducer = createReducer(
  initialState,
  on(loadGames, (state) => ({ ...state, loaded: true })),
);
