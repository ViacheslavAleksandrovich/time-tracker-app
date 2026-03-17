const PROJECT_COLORS = [
  '#4E916B',
  '#5B8DD9',
  '#D97B5B',
  '#9B59D9',
  '#D9B95B',
  '#D95B8D',
  '#5BD9C4',
  '#D95B5B',
  '#8DD95B',
  '#5B9BD9',
];

export function getProjectColor(index: number): string {
  return PROJECT_COLORS[index % PROJECT_COLORS.length];
}
