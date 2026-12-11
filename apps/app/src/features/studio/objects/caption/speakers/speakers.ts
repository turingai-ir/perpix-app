import {
  MAX_ROLES,
  MAX_SPEAKER_ROLES,
  speakerRole,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";

/** The colours the first speakers are given, apart enough to tell two people at a glance. */
export const SPEAKER_COLORS = ["#00e5ff", "#ff4d6d", "#7dff9b", "#ffd24a"];

/** The speakers of the words, each once, in the order they first speak. */
export const speakersOf = (words: readonly CaptionWord[]): string[] => {
  const speakers: string[] = [];
  for (const { speaker } of words) {
    if (speaker !== undefined && !speakers.includes(speaker)) {
      speakers.push(speaker);
    }
  }
  return speakers;
};

/**
 * The template with a role, and a colour, for each of the first speakers, so their words are told apart. One
 * speaker needs no telling apart; a role the template already has is kept; the template is never filled past
 * the roles it can hold.
 */
export const withSpeakerRoles = (
  template: CaptionTemplate,
  words: readonly CaptionWord[],
): CaptionTemplate => {
  const speakers = speakersOf(words).slice(0, MAX_SPEAKER_ROLES);
  if (speakers.length < 2) return template;
  const roles = { ...template.roles };
  speakers.forEach((speaker, index) => {
    const name = speakerRole(speaker);
    if (name in roles || Object.keys(roles).length >= MAX_ROLES) return;
    roles[name] = { color: SPEAKER_COLORS[index % SPEAKER_COLORS.length] };
  });
  return { ...template, roles };
};

/** The colour a speaker's words are drawn in, or undefined when the template gives them none. */
export const speakerColor = (
  template: CaptionTemplate,
  speaker: string,
): string | undefined => template.roles[speakerRole(speaker)]?.color;

/** The template with a speaker's words drawn in `color`. */
export const withSpeakerColor = (
  template: CaptionTemplate,
  speaker: string,
  color: string,
): CaptionTemplate => {
  const name = speakerRole(speaker);
  return {
    ...template,
    roles: { ...template.roles, [name]: { ...template.roles[name], color } },
  };
};

/**
 * The words with the whole turn of the word at `index` (the words around it said by the same speaker, without
 * another speaker between) said by `speaker`. A wrong speaker is nearly always a whole turn, not one word.
 */
export const withTurnSpeaker = (
  words: readonly CaptionWord[],
  index: number,
  speaker: string,
): CaptionWord[] => {
  const was = words[index]?.speaker;
  let from = index;
  let to = index;
  while (from > 0 && words[from - 1]?.speaker === was) from -= 1;
  while (to < words.length - 1 && words[to + 1]?.speaker === was) to += 1;
  return words.map((word, position) =>
    position >= from && position <= to ? { ...word, speaker } : word,
  );
};
