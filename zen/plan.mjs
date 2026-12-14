export const tools = Object.freeze(['Calls', 'Messages', 'Maps', 'Calendar', 'Camera', 'Notes']);
const actions = Object.freeze({
  feed: 'Before scrolling, name the update you want. Leave when you find it.',
  inbox: 'Check your inbox for one reply. Close it once you have answered.',
  video: 'Pick one video before opening the app. Leave when it ends.',
});

export function buildPlan(choices, pause) {
  if (!Array.isArray(choices) || choices.some(tool => !tools.includes(tool)) ||
      choices.length > 3 || new Set(choices).size !== choices.length ||
      typeof pause !== 'string' || !Object.hasOwn(actions, pause)) throw new RangeError('Unknown plan');
  return {
    list: choices.length ? 'Keep close: ' + choices.join(' · ') + '.' : 'Select a tool to begin.',
    intention: actions[pause],
    full: choices.length === 3,
  };
}
