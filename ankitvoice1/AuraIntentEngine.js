/**
 * Local Natural Language Intent Engine for AURA 2.0.
 * Zero external APIs or cloud LLMs: uses text normalization, canonical synonyms,
 * phrase/keyword scoring, conservative Levenshtein fuzzy matching, and ambiguity checks.
 */

export const AURA_INTENTS = {
  // Excavator movement
  RAISE_BOOM: 'RAISE_BOOM',
  LOWER_BOOM: 'LOWER_BOOM',
  EXTEND_DIPPER: 'EXTEND_DIPPER',
  RETRACT_DIPPER: 'RETRACT_DIPPER',
  SWING_LEFT: 'SWING_LEFT',
  SWING_RIGHT: 'SWING_RIGHT',
  OPEN_BUCKET: 'OPEN_BUCKET',
  CLOSE_BUCKET: 'CLOSE_BUCKET',

  // Digging operations
  START_DIGGING: 'START_DIGGING',
  COLLECT_SOIL: 'COLLECT_SOIL',
  UNLOAD_SOIL: 'UNLOAD_SOIL',
  FILL_TRUCK: 'FILL_TRUCK',

  // Mission management
  START_GAME: 'START_GAME',
  START_MISSION: 'START_MISSION',
  NEXT_MISSION: 'NEXT_MISSION',
  PAUSE_GAME: 'PAUSE_GAME',
  RESUME_GAME: 'RESUME_GAME',
  RESTART_MISSION: 'RESTART_MISSION',
  STOP_OPERATION: 'STOP_OPERATION',

  // AURA interaction
  GREET_AURA: 'GREET_AURA',
  CHECK_PRESENCE: 'CHECK_PRESENCE',
  HELP_COMMANDS: 'HELP_COMMANDS',
  STATUS_REPORT: 'STATUS_REPORT',
  SOIL_COUNT: 'SOIL_COUNT',
  STOP_LISTENING: 'STOP_LISTENING',
};

const WAKE_PHRASES = ['hey aura', 'hi aura', 'hello aura', 'ok aura', 'okay aura', 'aura'];

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'please',
  'can',
  'you',
  'could',
  'would',
  'for',
  'me',
  'now',
  'just',
  'to',
  'some',
  'my',
  'have',
  'we',
  'is',
  'it',
  'of',
]);

const INTENT_DEFINITIONS = [
  // Excavator movement
  {
    intent: AURA_INTENTS.RAISE_BOOM,
    label: 'Raise Boom',
    aliases: [
      'raise arm',
      'lift the arm',
      'lift arm',
      'move arm up',
      'move the boom up',
      'raise boom',
      'lift boom',
      'boom up',
      'arm up',
      'raise the arm',
      'move boom up',
    ],
    keywords: [['raise', 'lift', 'up', 'higher'], ['arm', 'boom']],
  },
  {
    intent: AURA_INTENTS.LOWER_BOOM,
    label: 'Lower Boom',
    aliases: [
      'lower arm',
      'bring arm down',
      'move arm down',
      'lower the arm',
      'lower boom',
      'bring boom down',
      'move boom down',
      'boom down',
      'arm down',
      'drop arm',
    ],
    keywords: [['lower', 'down', 'bring', 'drop'], ['arm', 'boom']],
  },
  {
    intent: AURA_INTENTS.EXTEND_DIPPER,
    label: 'Extend Dipper',
    aliases: [
      'extend arm',
      'reach forward',
      'extend dipper',
      'reach out',
      'stretch arm',
      'push arm forward',
      'dipper out',
      'extend the arm',
    ],
    keywords: [['extend', 'reach', 'stretch', 'forward'], ['arm', 'dipper']],
  },
  {
    intent: AURA_INTENTS.RETRACT_DIPPER,
    label: 'Retract Dipper',
    aliases: [
      'retract arm',
      'pull arm back',
      'pull back',
      'retract dipper',
      'bring arm back',
      'dipper in',
      'retract the arm',
    ],
    keywords: [['retract', 'pull', 'back'], ['arm', 'dipper']],
  },
  {
    intent: AURA_INTENTS.SWING_LEFT,
    label: 'Swing Left',
    aliases: [
      'swing left',
      'turn left',
      'rotate left',
      'go left',
      'face soil',
      'swing to dig zone',
    ],
    keywords: [['swing', 'turn', 'rotate', 'go'], ['left']],
  },
  {
    intent: AURA_INTENTS.SWING_RIGHT,
    label: 'Swing Right',
    aliases: [
      'swing right',
      'turn right',
      'rotate right',
      'go right',
      'face truck',
      'swing to dump truck',
    ],
    keywords: [['swing', 'turn', 'rotate', 'go'], ['right']],
  },
  {
    intent: AURA_INTENTS.OPEN_BUCKET,
    label: 'Open Bucket',
    aliases: [
      'open bucket',
      'release bucket',
      'open the bucket',
      'open claw',
      'release claw',
      'open scoop',
    ],
    keywords: [['open', 'release'], ['bucket', 'claw', 'scoop']],
  },
  {
    intent: AURA_INTENTS.CLOSE_BUCKET,
    label: 'Close Bucket',
    aliases: [
      'close bucket',
      'grab the soil',
      'grab soil',
      'close the bucket',
      'close claw',
      'pinch bucket',
      'close scoop',
    ],
    keywords: [['close', 'grab', 'pinch', 'shut'], ['bucket', 'claw', 'soil', 'scoop']],
  },

  // Digging operations
  {
    intent: AURA_INTENTS.START_DIGGING,
    label: 'Start Digging',
    aliases: [
      'start digging',
      'dig here',
      'activate digging',
      'begin digging',
      'dig soil',
      'dig dirt',
      'excavate',
    ],
    keywords: [['dig', 'digging', 'excavate']],
  },
  {
    intent: AURA_INTENTS.COLLECT_SOIL,
    label: 'Collect Soil',
    aliases: [
      'collect soil',
      'grab some dirt',
      'scoop soil',
      'scoop dirt',
      'collect dirt',
      'pick up soil',
      'get soil',
      'collect material',
    ],
    keywords: [['collect', 'scoop', 'get'], ['soil', 'dirt', 'material']],
  },
  {
    intent: AURA_INTENTS.UNLOAD_SOIL,
    label: 'Unload Soil',
    aliases: [
      'unload soil',
      'empty the bucket',
      'empty bucket',
      'unload the soil',
      'dump soil',
      'dump dirt',
      'unload material',
    ],
    keywords: [['unload', 'empty', 'dump'], ['soil', 'dirt', 'bucket', 'material']],
  },
  {
    intent: AURA_INTENTS.FILL_TRUCK,
    label: 'Fill the Truck',
    aliases: [
      'fill the truck',
      'fill truck',
      'load the truck',
      'load truck',
      'fill dumper',
      'load dump truck',
    ],
    keywords: [['fill', 'load'], ['truck', 'dumper']],
  },

  // Mission management
  {
    intent: AURA_INTENTS.START_GAME,
    label: 'Start Game',
    aliases: ['start game', 'begin game', 'play game', 'start the game'],
    keywords: [['start', 'begin', 'play'], ['game']],
  },
  {
    intent: AURA_INTENTS.START_MISSION,
    label: 'Start Mission',
    aliases: ['start mission', 'begin mission', 'activate mission', 'start current mission'],
    keywords: [['start', 'begin', 'activate'], ['mission']],
  },
  {
    intent: AURA_INTENTS.NEXT_MISSION,
    label: 'Next Mission',
    aliases: ['next mission', 'start next mission', 'load next mission', 'switch mission'],
    keywords: [['next'], ['mission']],
  },
  {
    intent: AURA_INTENTS.PAUSE_GAME,
    label: 'Pause Game',
    aliases: ['pause game', 'pause', 'pause mission', 'hold on', 'freeze'],
    keywords: [['pause', 'freeze']],
  },
  {
    intent: AURA_INTENTS.RESUME_GAME,
    label: 'Resume Game',
    aliases: ['resume game', 'resume', 'continue game', 'unpause', 'resume mission'],
    keywords: [['resume', 'continue', 'unpause']],
  },
  {
    intent: AURA_INTENTS.RESTART_MISSION,
    label: 'Restart Mission',
    aliases: ['restart mission', 'reset mission', 'restart game', 'replay mission', 'try again'],
    keywords: [['restart', 'reset', 'replay'], ['mission', 'game']],
  },
  {
    intent: AURA_INTENTS.STOP_OPERATION,
    label: 'Stop Operation',
    aliases: ['stop operation', 'stop', 'halt', 'cancel operation', 'abort'],
    keywords: [['stop', 'halt', 'abort', 'cancel']],
  },

  // AURA interaction
  {
    intent: AURA_INTENTS.CHECK_PRESENCE,
    label: 'Check Presence',
    aliases: ['are you there', 'aura are you there', 'you there', 'wake up'],
    keywords: [['there', 'awake', 'listening']],
  },
  {
    intent: AURA_INTENTS.HELP_COMMANDS,
    label: 'Help / Command Guide',
    aliases: [
      'what can you do',
      'help me',
      'help',
      'show commands',
      'list commands',
      'command guide',
    ],
    keywords: [['help', 'commands']],
  },
  {
    intent: AURA_INTENTS.STATUS_REPORT,
    label: 'Status Report',
    aliases: [
      'status report',
      'mission status',
      'what is our status',
      'progress report',
      'how are we doing',
    ],
    keywords: [['status', 'progress', 'report']],
  },
  {
    intent: AURA_INTENTS.SOIL_COUNT,
    label: 'Soil Quantity',
    aliases: [
      'how much soil collected',
      'how much soil have we collected',
      'how much soil',
      'how much dirt',
      'soil count',
      'bucket status',
    ],
    keywords: [['much', 'count', 'quantity'], ['soil', 'dirt', 'material']],
  },
  {
    intent: AURA_INTENTS.STOP_LISTENING,
    label: 'Stop Listening',
    aliases: [
      'stop listening',
      'turn off mic',
      'turn off microphone',
      'disable voice',
      'mute mic',
    ],
    keywords: [['stop', 'off', 'disable', 'mute'], ['listening', 'mic', 'microphone', 'voice']],
  },
];

export function normalizeText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return { cleaned: '', strippedWake: '', hasWakeWord: false, tokens: [] };
  }

  let cleaned = rawText
    .toLowerCase()
    .replace(/['’]s\b/g, ' is')
    .replace(/['’]re\b/g, ' are')
    .replace(/['’]m\b/g, ' am')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let hasWakeWord = false;
  let strippedWake = cleaned;

  for (const wake of WAKE_PHRASES) {
    if (strippedWake === wake) {
      hasWakeWord = true;
      strippedWake = '';
      break;
    }
    if (strippedWake.startsWith(`${wake} `)) {
      hasWakeWord = true;
      strippedWake = strippedWake.slice(wake.length).trim();
      break;
    }
  }

  const tokens = strippedWake
    .split(' ')
    .filter((t) => t && !STOP_WORDS.has(t));

  return { cleaned, strippedWake, hasWakeWord, tokens };
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function similarity(a, b) {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function scoreDefinition(def, strippedWake, tokens) {
  let best = 0;

  // 1. Exact or near-exact alias match
  for (const alias of def.aliases) {
    if (strippedWake === alias) {
      return 1.0;
    }
    const sim = similarity(strippedWake, alias);
    if (sim >= 0.8) {
      best = Math.max(best, sim);
    }
  }

  // 2. Keyword group matching (requires at least one token from each group)
  if (def.keywords && tokens.length > 0) {
    let matchedGroups = 0;
    for (const group of def.keywords) {
      const groupHit = group.some((kw) =>
        tokens.some((tok) => tok === kw || (tok.length >= 4 && similarity(tok, kw) >= 0.84))
      );
      if (groupHit) matchedGroups++;
    }
    if (matchedGroups === def.keywords.length) {
      // Single-group keywords require higher specificity
      const groupScore = def.keywords.length >= 2 ? 0.88 : 0.82;
      best = Math.max(best, groupScore);
    }
  }

  return best;
}

/**
 * Classifies a raw voice transcript into a structured intent result.
 * Returns { status: 'MATCH' | 'AMBIGUOUS' | 'UNKNOWN', intent?, label?, confidence, candidates?, message? }
 */
export function recognizeIntent(rawText) {
  const { cleaned, strippedWake, hasWakeWord, tokens } = normalizeText(rawText);

  if (!cleaned) {
    return {
      status: 'UNKNOWN',
      confidence: 0,
      message: 'Sorry, operator. Could you repeat that?',
    };
  }

  // Pure wake word ("Hey AURA", "AURA")
  if (hasWakeWord && !strippedWake) {
    return {
      status: 'MATCH',
      intent: AURA_INTENTS.GREET_AURA,
      label: 'Greet AURA',
      confidence: 1.0,
      raw: rawText,
    };
  }

  const scored = INTENT_DEFINITIONS.map((def) => ({
    intent: def.intent,
    label: def.label,
    score: scoreDefinition(def, strippedWake, tokens),
  }))
    .filter((item) => item.score >= 0.78)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      status: 'UNKNOWN',
      confidence: 0,
      raw: rawText,
      message: 'Sorry, operator. Could you repeat that?',
    };
  }

  const top = scored[0];
  const second = scored[1];

  // Conservative ambiguity guard: if two distinct intents are close and not exact
  if (second && top.score < 0.98 && top.score - second.score < 0.06) {
    return {
      status: 'AMBIGUOUS',
      confidence: top.score,
      candidates: [top, second],
      raw: rawText,
      message: `Did you mean "${top.label}" or "${second.label}"?`,
    };
  }

  return {
    status: 'MATCH',
    intent: top.intent,
    label: top.label,
    confidence: top.score,
    raw: rawText,
  };
}
