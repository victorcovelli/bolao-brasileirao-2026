import fs from 'node:fs';

const source = fs.readFileSync('data/palpites-historicos.txt', 'utf8');
const rounds = [...source.matchAll(/RODADA (\d{2})\n\nJOGOS:\n([\s\S]*?)\n\nPALPITES:/g)].map(([, number, games]) => {
  const roundNumber = Number(number);
  return {
  number: roundNumber,
  games: [...games.matchAll(/^\d+\.\s+(.+?)\s+x\s+(.+)$/gm)].map(([, home, away], index) => ({
    id: `r${String(roundNumber).padStart(2, '0')}-g${index + 1}`,
    order: index + 1,
    home,
    away,
    status: roundNumber === 4 && index >= 7 ? 'postponed' : 'scheduled',
    originalRound: roundNumber,
  })),
};
});

rounds.push({ number: 19, games: [
  ['Fluminense', 'Bragantino'], ['Botafogo', 'Santos'], ['São Paulo', 'Athletico'], ['Corinthians', 'Remo'], ['Mirassol', 'Grêmio'],
  ['Atlético-MG', 'Bahia'], ['Internacional', 'Cruzeiro'], ['Coritiba', 'Palmeiras'], ['Vitória', 'Vasco'], ['Chapecoense', 'Flamengo'],
].map(([home, away], index) => ({ id: `r19-g${index + 1}`, order: index + 1, home, away, status: 'scheduled', originalRound: 19 })) });

const returnRounds = rounds.map((round) => ({
  number: round.number + 19,
  isReturn: true,
  games: round.games.map((game) => ({
    id: `r${round.number + 19}-g${game.order}`,
    order: game.order,
    home: game.away,
    away: game.home,
    status: 'scheduled',
    originalRound: round.number + 19,
    returnOf: game.id,
  })),
}));

fs.writeFileSync('data/initial-schedule.json', JSON.stringify({ generatedAt: new Date().toISOString(), rounds: [...rounds, ...returnRounds] }, null, 2) + '\n');
