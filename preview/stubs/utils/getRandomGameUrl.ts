export const getRandomGameUrl = (url: string, games: { id: number }[]): string | null =>
  url && games.length ? `${url}${games[Math.floor(Math.random() * games.length)].id}` : null;
