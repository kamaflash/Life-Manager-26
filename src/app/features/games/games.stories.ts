import GamesComponent from "./games.component";

export default {
  title: "Features/Games",
  component: GamesComponent,
};

export const Default = {
  render: () => ({
    template: `<app-games></app-games>`,
  }),
};
