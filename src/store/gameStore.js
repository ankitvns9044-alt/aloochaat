import { create } from 'zustand';
import { soundEngine } from '../audio/SoundEngine';
import {
  BUCKET_BITE_PCT,
  CONTROL_MODES,
  GAME_STATES,
  MISSIONS,
  SCORING,
} from '../game/gameplay/GameConstants';

const STORAGE_KEY = 'jcb_digger_arcade_save_v1';

function loadSaveData() {
  const fallback = {
    unlockedMissions: ['first-dig'],
    bestScores: {},
    missionStars: {},
    unlockedAchievements: [],
    soundEnabled: true,
    crtEnabled: true,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      unlockedMissions: Array.isArray(parsed.unlockedMissions) && parsed.unlockedMissions.length
        ? parsed.unlockedMissions
        : fallback.unlockedMissions,
      bestScores: parsed.bestScores || {},
      missionStars: parsed.missionStars || {},
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      soundEnabled: parsed.soundEnabled !== undefined ? Boolean(parsed.soundEnabled) : true,
      crtEnabled: parsed.crtEnabled !== undefined ? Boolean(parsed.crtEnabled) : true,
    };
  } catch {
    return fallback;
  }
}

function persistSaveData(data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * High-frequency mutable buffer for 60fps 3D particles & camera shake impulses
 * without causing React re-renders.
 */
export const liveEffectsBuffer = {
  particleQueue: [],
  cameraShake: 0,
  lastObstacleHitAt: 0,
};

const initialSave = loadSaveData();
soundEngine.setEnabled(initialSave.soundEnabled);

export const useGameStore = create((set, get) => ({
  gameState: GAME_STATES.HOME,
  previousActiveState: GAME_STATES.PLAYING,
  controlMode: CONTROL_MODES.WEBCAM,

  selectedMissionId: MISSIONS[0].id,
  mission: MISSIONS[0],
  missionRunId: 1, // Increments on start/restart so SoilVoxelSystem resets cleanly

  // Gameplay telemetry
  bucketFill: 0, // 0 to 100 (%)
  dumperFill: 0, // 0 to mission.targetSoilUnits
  soilRemainingRatio: 1,
  score: 0,
  totalMaterialTransported: 0,
  successfulDigs: 0,
  successfulUnloads: 0,
  accurateDumps: 0,
  spillsCount: 0,
  obstacleHits: 0,
  combo: 0,
  maxCombo: 0,
  elapsedTime: 0,
  missionTimedOut: false,

  // Results & scoring breakdown
  scoreBreakdown: null,
  lastStarsEarned: 0,
  newlyUnlockedAchievements: [],

  // Zone & HUD feedback
  inDigZone: false,
  inUnloadZone: false,
  isAccurateZone: false,
  lastFeedback: null,
  floatingPopups: [],

  // Persistent arcade save state
  unlockedMissions: initialSave.unlockedMissions,
  bestScores: initialSave.bestScores,
  missionStars: initialSave.missionStars,
  unlockedAchievements: initialSave.unlockedAchievements,
  soundEnabled: initialSave.soundEnabled,
  crtEnabled: initialSave.crtEnabled,

  setControlMode: (controlMode) => set({ controlMode }),

  toggleSound: () =>
    set((state) => {
      const next = !state.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      persistSaveData({
        unlockedMissions: state.unlockedMissions,
        bestScores: state.bestScores,
        missionStars: state.missionStars,
        unlockedAchievements: state.unlockedAchievements,
        soundEnabled: next,
        crtEnabled: state.crtEnabled,
      });
      return { soundEnabled: next };
    }),

  toggleCrt: () =>
    set((state) => {
      const next = !state.crtEnabled;
      soundEngine.playClick();
      persistSaveData({
        unlockedMissions: state.unlockedMissions,
        bestScores: state.bestScores,
        missionStars: state.missionStars,
        unlockedAchievements: state.unlockedAchievements,
        soundEnabled: state.soundEnabled,
        crtEnabled: next,
      });
      return { crtEnabled: next };
    }),

  setGameState: (nextState) =>
    set((state) => ({
      gameState: nextState,
      previousActiveState:
        state.gameState === GAME_STATES.PLAYING || state.gameState === GAME_STATES.PAUSED
          ? state.gameState
          : state.previousActiveState,
    })),

  selectMission: (missionId) => {
    const found = MISSIONS.find((m) => m.id === missionId) || MISSIONS[0];
    set({ selectedMissionId: found.id, mission: found });
  },

  unlockAllMissions: () =>
    set((state) => {
      const allIds = MISSIONS.map((m) => m.id);
      persistSaveData({
        unlockedMissions: allIds,
        bestScores: state.bestScores,
        missionStars: state.missionStars,
        unlockedAchievements: state.unlockedAchievements,
        soundEnabled: state.soundEnabled,
        crtEnabled: state.crtEnabled,
      });
      return { unlockedMissions: allIds };
    }),

  pushFloatingPopup: (text, color = 'yellow') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      floatingPopups: [...state.floatingPopups.slice(-4), { id, text, color }],
    }));
    setTimeout(() => {
      set((state) => ({
        floatingPopups: state.floatingPopups.filter((p) => p.id !== id),
      }));
    }, 1300);
  },

  startMission: (missionId = null, mode = null) => {
    const state = get();
    const chosenId = missionId || state.selectedMissionId;
    const mission = MISSIONS.find((m) => m.id === chosenId) || MISSIONS[0];
    const nextMode = mode || state.controlMode;

    liveEffectsBuffer.particleQueue.length = 0;
    liveEffectsBuffer.cameraShake = 0;
    soundEngine.playMissionStart();

    set({
      gameState: GAME_STATES.PLAYING,
      controlMode: nextMode,
      selectedMissionId: mission.id,
      mission,
      missionRunId: state.missionRunId + 1,
      bucketFill: 0,
      dumperFill: 0,
      soilRemainingRatio: 1,
      score: 0,
      totalMaterialTransported: 0,
      successfulDigs: 0,
      successfulUnloads: 0,
      accurateDumps: 0,
      spillsCount: 0,
      obstacleHits: 0,
      combo: 0,
      maxCombo: 0,
      elapsedTime: 0,
      missionTimedOut: false,
      scoreBreakdown: null,
      lastStarsEarned: 0,
      newlyUnlockedAchievements: [],
      inDigZone: false,
      inUnloadZone: false,
      isAccurateZone: false,
      floatingPopups: [],
      lastFeedback: {
        id: Date.now(),
        text: `MISSION ${mission.number}: ${mission.title.toUpperCase()} — DIG SOIL!`,
        type: 'info',
      },
    });
  },

  pauseGame: () =>
    set((state) =>
      state.gameState === GAME_STATES.PLAYING ? { gameState: GAME_STATES.PAUSED } : state
    ),

  resumeGame: () =>
    set((state) =>
      state.gameState === GAME_STATES.PAUSED || state.gameState === GAME_STATES.TRACKING_LOST
        ? { gameState: GAME_STATES.PLAYING }
        : state
    ),

  handleTrackingLost: () =>
    set((state) => {
      if (state.controlMode !== CONTROL_MODES.WEBCAM) return state;
      return state.gameState === GAME_STATES.PLAYING
        ? { gameState: GAME_STATES.TRACKING_LOST }
        : state;
    }),

  setZoneStatus: (inDigZone, inUnloadZone, isAccurateZone = false) =>
    set({ inDigZone, inUnloadZone, isAccurateZone }),

  setSoilRemainingRatio: (ratio) => set({ soilRemainingRatio: ratio }),

  recordDigBite: (worldPos, biteAmount = BUCKET_BITE_PCT) => {
    const state = get();
    if (state.bucketFill >= 100) return false;

    const added = Math.min(biteAmount, 100 - state.bucketFill);
    const nextBucket = state.bucketFill + added;
    const isNowFull = nextBucket >= 100;

    if (worldPos) {
      liveEffectsBuffer.particleQueue.push({
        type: 'dig',
        position: [worldPos.x, worldPos.y, worldPos.z],
        count: 14,
      });
    }
    liveEffectsBuffer.cameraShake = Math.max(liveEffectsBuffer.cameraShake, 0.22);

    if (isNowFull) {
      soundEngine.playBucketFull();
    } else {
      soundEngine.playDig();
    }

    const nextAchievements = [...state.unlockedAchievements];
    const newlyUnlocked = [...state.newlyUnlockedAchievements];
    if (!nextAchievements.includes('first-dig')) {
      nextAchievements.push('first-dig');
      newlyUnlocked.push('first-dig');
      persistSaveData({
        unlockedMissions: state.unlockedMissions,
        bestScores: state.bestScores,
        missionStars: state.missionStars,
        unlockedAchievements: nextAchievements,
        soundEnabled: state.soundEnabled,
        crtEnabled: state.crtEnabled,
      });
    }

    set({
      bucketFill: nextBucket,
      score: state.score + SCORING.DIG_BITE,
      successfulDigs: state.successfulDigs + 1,
      unlockedAchievements: nextAchievements,
      newlyUnlockedAchievements: newlyUnlocked,
      lastFeedback: {
        id: Date.now(),
        text: isNowFull
          ? 'BUCKET 100% FULL — MOVE TO DUMPER TRUCK!'
          : `+${SCORING.DIG_BITE} DIG! BUCKET AT ${nextBucket}%`,
        type: 'dig',
      },
    });
    get().pushFloatingPopup(
      isNowFull ? `+${SCORING.DIG_BITE} FULL!` : `+${SCORING.DIG_BITE} DIG`,
      isNowFull ? 'emerald' : 'yellow'
    );
    return true;
  },

  recordUnload: (worldPos, accurate = false) => {
    const state = get();
    if (state.bucketFill <= 0) return false;

    const delivered = state.bucketFill;
    const nextDumper = Math.min(state.mission.targetSoilUnits, state.dumperFill + delivered);
    const nextCombo = state.combo + 1;
    const nextMaxCombo = Math.max(state.maxCombo, nextCombo);

    const unloadScore =
      SCORING.UNLOAD_BASE +
      (accurate ? SCORING.ACCURATE_DUMP : 0) +
      (nextCombo > 1 ? SCORING.COMBO_BONUS * Math.min(nextCombo - 1, 4) : 0);

    if (worldPos) {
      liveEffectsBuffer.particleQueue.push({
        type: 'unload',
        position: [worldPos.x, worldPos.y - 0.15, worldPos.z],
        count: 20,
      });
    }

    const completed = nextDumper >= state.mission.targetSoilUnits;

    if (!completed) {
      soundEngine.playUnload(accurate);
      set({
        bucketFill: 0,
        dumperFill: nextDumper,
        totalMaterialTransported: state.totalMaterialTransported + delivered,
        successfulUnloads: state.successfulUnloads + 1,
        accurateDumps: state.accurateDumps + (accurate ? 1 : 0),
        combo: nextCombo,
        maxCombo: nextMaxCombo,
        score: state.score + unloadScore,
        lastFeedback: {
          id: Date.now(),
          text: accurate
            ? `+${unloadScore} PTS — BULLSEYE DUMP! (${nextCombo}x COMBO)`
            : `+${unloadScore} PTS — DUMPER LOADED!`,
          type: 'unload',
        },
      });
      get().pushFloatingPopup(
        accurate ? `+${unloadScore} BULLSEYE!` : `+${unloadScore} DUMP`,
        accurate ? 'sky' : 'emerald'
      );
      return true;
    }

    // Mission completed! Compute bonuses, stars, unlocks, achievements
    soundEngine.playMissionComplete();
    const baseRunningScore = state.score + unloadScore;
    const noSpillBonus = state.spillsCount === 0 ? SCORING.NO_SPILL_BONUS : 0;
    const damageFreeBonus = state.obstacleHits === 0 ? SCORING.DAMAGE_FREE_BONUS : 0;
    const remainingSec = state.mission.timeLimit
      ? Math.max(0, Math.round(state.mission.timeLimit - state.elapsedTime))
      : Math.max(0, Math.round(state.mission.parTime - state.elapsedTime));
    const timeBonus = remainingSec * SCORING.TIME_BONUS_PER_SEC;
    const finalScore =
      baseRunningScore + SCORING.MISSION_COMPLETE + noSpillBonus + damageFreeBonus + timeBonus;

    const { one, two, three } = state.mission.starThresholds;
    const stars = finalScore >= three ? 3 : finalScore >= two ? 2 : finalScore >= one ? 1 : 1;

    // Unlock next mission
    const unlockedMissions = [...state.unlockedMissions];
    const missionIndex = MISSIONS.findIndex((m) => m.id === state.mission.id);
    if (missionIndex >= 0 && missionIndex + 1 < MISSIONS.length) {
      const nextMissionId = MISSIONS[missionIndex + 1].id;
      if (!unlockedMissions.includes(nextMissionId)) {
        unlockedMissions.push(nextMissionId);
      }
    }

    const bestScores = {
      ...state.bestScores,
      [state.mission.id]: Math.max(state.bestScores[state.mission.id] || 0, finalScore),
    };
    const missionStars = {
      ...state.missionStars,
      [state.mission.id]: Math.max(state.missionStars[state.mission.id] || 0, stars),
    };

    // Evaluate achievements
    const unlockedAchievements = [...state.unlockedAchievements];
    const newlyUnlocked = [...state.newlyUnlockedAchievements];
    const grantAch = (id) => {
      if (!unlockedAchievements.includes(id)) {
        unlockedAchievements.push(id);
        newlyUnlocked.push(id);
      }
    };

    if (state.mission.id === 'first-dig') grantAch('mission-rookie');
    if (state.spillsCount === 0) grantAch('no-spill');
    if (nextMaxCombo >= 3 && state.accurateDumps + (accurate ? 1 : 0) >= 3) {
      grantAch('perfect-loader');
    }
    if (state.elapsedTime <= 75) grantAch('speed-digger');
    if (state.mission.id === 'precision-excavation' && state.obstacleHits === 0) {
      grantAch('damage-free');
    }
    if (MISSIONS.every((m) => (missionStars[m.id] || 0) >= 3)) {
      grantAch('excavation-expert');
    }

    persistSaveData({
      unlockedMissions,
      bestScores,
      missionStars,
      unlockedAchievements,
      soundEnabled: state.soundEnabled,
      crtEnabled: state.crtEnabled,
    });

    set({
      bucketFill: 0,
      dumperFill: nextDumper,
      totalMaterialTransported: state.totalMaterialTransported + delivered,
      successfulUnloads: state.successfulUnloads + 1,
      accurateDumps: state.accurateDumps + (accurate ? 1 : 0),
      combo: nextCombo,
      maxCombo: nextMaxCombo,
      score: finalScore,
      gameState: GAME_STATES.MISSION_COMPLETED,
      lastStarsEarned: stars,
      unlockedMissions,
      bestScores,
      missionStars,
      unlockedAchievements,
      newlyUnlockedAchievements: newlyUnlocked,
      scoreBreakdown: {
        workScore: baseRunningScore,
        missionBonus: SCORING.MISSION_COMPLETE,
        noSpillBonus,
        damageFreeBonus,
        timeBonus,
        finalScore,
        stars,
      },
      lastFeedback: {
        id: Date.now(),
        text: `MISSION COMPLETE! +${finalScore} PTS`,
        type: 'complete',
      },
    });
    return true;
  },

  recordSpill: (worldPos) => {
    const state = get();
    if (state.bucketFill <= 0) return false;

    if (worldPos) {
      liveEffectsBuffer.particleQueue.push({
        type: 'spill',
        position: [worldPos.x, worldPos.y, worldPos.z],
        count: 14,
      });
    }
    soundEngine.playSpill();

    set({
      bucketFill: 0,
      spillsCount: state.spillsCount + 1,
      combo: 0,
      lastFeedback: {
        id: Date.now(),
        text: 'SOIL SPILLED! RELEASE ONLY ABOVE THE DUMPER',
        type: 'warn',
      },
    });
    get().pushFloatingPopup('SPILLED!', 'red');
    return true;
  },

  recordObstacleHit: (label = 'Obstacle') => {
    const now = performance.now();
    if (now - liveEffectsBuffer.lastObstacleHitAt < 950) return;
    liveEffectsBuffer.lastObstacleHitAt = now;
    liveEffectsBuffer.cameraShake = Math.max(liveEffectsBuffer.cameraShake, 0.35);
    soundEngine.playObstacleHit();

    set((state) => ({
      obstacleHits: state.obstacleHits + 1,
      combo: 0,
      lastFeedback: {
        id: Date.now(),
        text: `COLLISION: ${label.toUpperCase()} — DAMAGE-FREE BONUS AT RISK`,
        type: 'warn',
      },
    }));
    get().pushFloatingPopup('HIT!', 'red');
  },

  tickTimer: (delta) =>
    set((state) => {
      if (state.gameState !== GAME_STATES.PLAYING) return state;
      const nextTime = state.elapsedTime + delta;
      if (state.mission.timeLimit && nextTime >= state.mission.timeLimit) {
        soundEngine.playSpill();
        return {
          elapsedTime: state.mission.timeLimit,
          missionTimedOut: true,
          gameState: GAME_STATES.RESULTS,
          lastStarsEarned: 0,
          scoreBreakdown: {
            workScore: state.score,
            missionBonus: 0,
            noSpillBonus: 0,
            damageFreeBonus: 0,
            timeBonus: 0,
            finalScore: state.score,
            stars: 0,
          },
        };
      }
      return { elapsedTime: nextTime };
    }),

  goToResults: () => set({ gameState: GAME_STATES.RESULTS }),
}));
