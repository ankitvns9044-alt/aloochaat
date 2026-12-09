import { EXCAVATOR_LIMITS, GAME_STATES, MISSIONS } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';
import { AURA_STATES } from './AuraExpressions';
import { AURA_INTENTS } from './AuraIntentEngine';
import { auraSpeech } from './AuraSpeech';
import { auraLiveChannel, useAuraStore } from './auraStore';

/**
 * Safely compute target loads whether mission defines targetLoads or targetSoilUnits.
 */
function getMissionTargetLoads(mission) {
  if (!mission) return 4;
  if (typeof mission.targetLoads === 'number' && mission.targetLoads > 0) {
    return mission.targetLoads;
  }
  if (typeof mission.targetSoilUnits === 'number' && mission.targetSoilUnits > 0) {
    return Math.max(1, Math.round(mission.targetSoilUnits / 100));
  }
  return 4;
}

const DIG_YAW = Math.atan2(-3.15, 2.2); // -0.96 rad -> left soil pit
const UNLOAD_YAW = Math.atan2(3.15, 2.2); // +0.96 rad -> right dump truck
let activeSequenceToken = 0;

function setTimedMotion(motion, durationMs = 650) {
  auraLiveChannel.activeMotion = {
    ...motion,
    expiresAt: performance.now() + durationMs,
  };
}

function clearActiveMotion() {
  activeSequenceToken++;
  auraLiveChannel.activeMotion = null;
}

/**
 * Executes validated intents against the existing gameStore and ExcavatorController.
 */
export function processAuraIntent(recognitionResult, { onStopListening } = {}) {
  const auraStore = useAuraStore.getState();
  const gameStore = useGameStore.getState();

  const respond = (text, nextState = AURA_STATES.SUCCESS, operation = null, zone = null) => {
    auraStore.setLastResponse(text);
    auraStore.setAuraState(nextState);
    auraStore.setCurrentOperation(operation);
    if (zone) {
      auraLiveChannel.targetZone = zone;
    }
    auraSpeech.speak(text);

    // Return to IDLE after brief feedback unless actively executing or mission complete
    if (nextState === AURA_STATES.SUCCESS || nextState === AURA_STATES.ERROR) {
      setTimeout(() => {
        const current = useAuraStore.getState().auraState;
        if (current === nextState) {
          useAuraStore.getState().setAuraState(AURA_STATES.IDLE);
          useAuraStore.getState().setCurrentOperation(null);
          if (useGameStore.getState().gameState !== GAME_STATES.MISSION_COMPLETED) {
            auraLiveChannel.targetZone = 'IDLE';
          }
        }
      }, 2600);
    }

    return { ok: nextState !== AURA_STATES.ERROR, text };
  };

  if (!recognitionResult || recognitionResult.status === 'UNKNOWN') {
    auraStore.setStatusMessage('Could not recognize command.');
    return respond(
      recognitionResult?.message || 'Sorry, operator. Could you repeat that?',
      AURA_STATES.ERROR
    );
  }

  if (recognitionResult.status === 'AMBIGUOUS') {
    auraStore.setStatusMessage('Command ambiguous — please clarify.');
    return respond(recognitionResult.message, AURA_STATES.ERROR);
  }

  const { intent, label } = recognitionResult;
  auraStore.setLastIntent(label);
  auraStore.setStatusMessage(`Executing: ${label}`);

  const isPlaying = gameStore.gameState === GAME_STATES.PLAYING;
  const requirePlaying = () => {
    if (!isPlaying) {
      return respond(
        "The simulation isn't active right now. Say 'Start mission' or 'Resume game' first.",
        AURA_STATES.ERROR
      );
    }
    return null;
  };

  switch (intent) {
    // --- AURA Interaction ---
    case AURA_INTENTS.GREET_AURA:
      return respond('Hey operator! Ready for some construction?', AURA_STATES.SUCCESS, null, 'EXCAVATOR');

    case AURA_INTENTS.CHECK_PRESENCE:
      return respond('Always here, operator!', AURA_STATES.SUCCESS, null, 'EXCAVATOR');

    case AURA_INTENTS.HELP_COMMANDS:
      auraStore.setShowCommandGuide(true);
      return respond(
        'You can say raise arm, lower arm, extend arm, open or close bucket, start digging, unload soil, status report, or pause game.',
        AURA_STATES.SUCCESS
      );

    case AURA_INTENTS.STATUS_REPORT: {
      const target = getMissionTargetLoads(gameStore.mission);
      const pct = Math.min(100, Math.round((gameStore.missionProgress / target) * 100));
      const bucketText = gameStore.bucketLoad > 0 ? 'loaded with soil' : 'empty';
      return respond(
        `Mission ${gameStore.mission?.title || 'Active'}: ${gameStore.missionProgress} of ${target} loads complete, ${pct} percent. Bucket is ${bucketText}. Score is ${gameStore.score}.`,
        AURA_STATES.SUCCESS
      );
    }

    case AURA_INTENTS.SOIL_COUNT: {
      const target = getMissionTargetLoads(gameStore.mission);
      const pct = Math.min(100, Math.round((gameStore.missionProgress / target) * 100));
      return respond(
        `We have collected ${pct} percent of the required material, with ${gameStore.missionProgress} of ${target} loads delivered.`,
        AURA_STATES.SUCCESS
      );
    }

    case AURA_INTENTS.STOP_LISTENING:
      if (typeof onStopListening === 'function') {
        onStopListening();
      }
      return respond('Voice listening disabled. Click Mic anytime to wake me up.', AURA_STATES.IDLE);

    // --- Mission Management ---
    case AURA_INTENTS.START_GAME:
    case AURA_INTENTS.START_MISSION:
      if (isPlaying) {
        return respond(
          'A mission is already running! Say Restart mission or Next mission if you want to switch.',
          AURA_STATES.ERROR
        );
      }
      gameStore.startMission();
      return respond('Mission started! Moving to oversee the dig zone.', AURA_STATES.SUCCESS, 'Start Mission', 'DIG_ZONE');

    case AURA_INTENTS.NEXT_MISSION: {
      const currentIdx = MISSIONS.findIndex((m) => m.id === gameStore.mission?.id);
      const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % MISSIONS.length : 0;
      const nextMission = MISSIONS[nextIdx];
      useGameStore.setState({
        gameState: GAME_STATES.PLAYING,
        mission: nextMission,
        missionProgress: 0,
        bucketLoad: 0,
        score: 0,
        totalMaterialTransported: 0,
        successfulDigs: 0,
        successfulUnloads: 0,
        elapsedTime: 0,
        inDigZone: false,
        inUnloadZone: false,
        lastFeedback: {
          id: Date.now(),
          text: `MISSION ${nextMission.number}: ${nextMission.title.toUpperCase()}`,
          type: 'info',
        },
      });
      return respond(
        `Great work! Preparing your next challenge: ${nextMission.title}.`,
        AURA_STATES.SUCCESS,
        'Next Mission',
        'EXCAVATOR'
      );
    }

    case AURA_INTENTS.PAUSE_GAME:
      if (!isPlaying) {
        return respond('The game is already paused or not started.', AURA_STATES.ERROR);
      }
      clearActiveMotion();
      gameStore.pauseGame();
      return respond('Simulation paused. Hydraulics locked.', AURA_STATES.SUCCESS);

    case AURA_INTENTS.RESUME_GAME:
      if (
        gameStore.gameState !== GAME_STATES.PAUSED &&
        gameStore.gameState !== GAME_STATES.TRACKING_LOST
      ) {
        return respond('The simulation is not paused right now.', AURA_STATES.ERROR);
      }
      gameStore.resumeGame();
      return respond('Resuming operation! Ready at the controls.', AURA_STATES.SUCCESS);

    case AURA_INTENTS.RESTART_MISSION:
      clearActiveMotion();
      gameStore.startMission();
      return respond('Restarting current mission. Back to the dig zone!', AURA_STATES.SUCCESS, 'Restart', 'DIG_ZONE');

    case AURA_INTENTS.STOP_OPERATION:
      clearActiveMotion();
      return respond('Operation stopped. Holding position.', AURA_STATES.SUCCESS, null, 'IDLE');

    // --- Excavator Movement ---
    case AURA_INTENTS.RAISE_BOOM: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: 0.9, dipperInput: 0 }, 650);
      return respond('Lifting the boom!', AURA_STATES.EXECUTING, 'Raise Boom', 'EXCAVATOR');
    }

    case AURA_INTENTS.LOWER_BOOM: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: -0.9, dipperInput: 0 }, 650);
      return respond('Lowering the boom!', AURA_STATES.EXECUTING, 'Lower Boom', 'EXCAVATOR');
    }

    case AURA_INTENTS.EXTEND_DIPPER: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: 0, dipperInput: 0.95 }, 650);
      return respond('Extending the dipper arm!', AURA_STATES.EXECUTING, 'Extend Dipper', 'EXCAVATOR');
    }

    case AURA_INTENTS.RETRACT_DIPPER: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: 0, dipperInput: -0.95 }, 650);
      return respond('Retracting the dipper arm!', AURA_STATES.EXECUTING, 'Retract Dipper', 'EXCAVATOR');
    }

    case AURA_INTENTS.SWING_LEFT: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: -1.0, boomInput: 0, dipperInput: 0 }, 700);
      return respond('Swinging turret left!', AURA_STATES.EXECUTING, 'Swing Left', 'DIG_ZONE');
    }

    case AURA_INTENTS.SWING_RIGHT: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 1.0, boomInput: 0, dipperInput: 0 }, 700);
      return respond('Swinging turret right!', AURA_STATES.EXECUTING, 'Swing Right', 'DUMP_TRUCK');
    }

    case AURA_INTENTS.OPEN_BUCKET: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: 0, dipperInput: 0, bucketClosed: false }, 550);
      return respond('Opening bucket!', AURA_STATES.EXECUTING, 'Open Bucket', 'EXCAVATOR');
    }

    case AURA_INTENTS.CLOSE_BUCKET: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      setTimedMotion({ turretInput: 0, boomInput: 0, dipperInput: 0, bucketClosed: true }, 650);
      return respond('Bucket engaged! Soil collection started.', AURA_STATES.EXECUTING, 'Close Bucket', 'DIG_ZONE');
    }

    // --- Digging Operations ---
    case AURA_INTENTS.START_DIGGING:
    case AURA_INTENTS.COLLECT_SOIL: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      if (gameStore.bucketLoad > 0) {
        return respond(
          'Bucket is already full of soil! Swing over the dump truck to unload.',
          AURA_STATES.ERROR,
          null,
          'DUMP_TRUCK'
        );
      }
      // Guide excavator toward left dig pit & curl bucket inside limits
      setTimedMotion(
        {
          targetTurretYaw: DIG_YAW,
          targetBoomPitch: 0.14,
          targetDipperPitch: -0.35,
          bucketClosed: true,
        },
        1800
      );
      return respond(
        'Roger that! Moving to the digging zone.',
        AURA_STATES.EXECUTING,
        'Digging Operation',
        'DIG_ZONE'
      );
    }

    case AURA_INTENTS.UNLOAD_SOIL: {
      const blocked = requirePlaying();
      if (blocked) return blocked;
      if (gameStore.bucketLoad <= 0) {
        return respond(
          'Bucket is empty, operator! Scoop some soil from the pit first.',
          AURA_STATES.ERROR,
          null,
          'DIG_ZONE'
        );
      }
      setTimedMotion(
        {
          targetTurretYaw: UNLOAD_YAW,
          targetBoomPitch: -0.35,
          targetDipperPitch: -0.25,
          bucketClosed: false,
        },
        1800
      );
      return respond(
        'Moving towards the unloading zone!',
        AURA_STATES.EXECUTING,
        'Unloading Soil',
        'DUMP_TRUCK'
      );
    }

    case AURA_INTENTS.FILL_TRUCK: {
      const blocked = requirePlaying();
      if (blocked) return blocked;

      const token = ++activeSequenceToken;
      if (gameStore.bucketLoad > 0) {
        setTimedMotion(
          {
            targetTurretYaw: UNLOAD_YAW,
            targetBoomPitch: -0.35,
            targetDipperPitch: -0.25,
            bucketClosed: false,
          },
          1800
        );
        return respond(
          'On my way, operator! Unloading into the truck.',
          AURA_STATES.EXECUTING,
          'Fill Truck',
          'DUMP_TRUCK'
        );
      }

      // Guided 2-step cycle: scoop at dig zone, then swing & dump into truck
      setTimedMotion(
        {
          targetTurretYaw: DIG_YAW,
          targetBoomPitch: 0.14,
          targetDipperPitch: -0.35,
          bucketClosed: true,
        },
        1500
      );

      setTimeout(() => {
        if (
          token !== activeSequenceToken ||
          useGameStore.getState().gameState !== GAME_STATES.PLAYING
        ) {
          return;
        }
        auraLiveChannel.targetZone = 'DUMP_TRUCK';
        useAuraStore.getState().setCurrentOperation('Unloading at Truck');
        setTimedMotion(
          {
            targetTurretYaw: UNLOAD_YAW,
            targetBoomPitch: -0.35,
            targetDipperPitch: -0.25,
            bucketClosed: false,
          },
          1800
        );
      }, 1550);

      return respond(
        'On my way, operator!',
        AURA_STATES.EXECUTING,
        'Fill Truck',
        'DUMP_TRUCK'
      );
    }

    default:
      return respond('Sorry, operator. Could you repeat that?', AURA_STATES.ERROR);
  }
}
