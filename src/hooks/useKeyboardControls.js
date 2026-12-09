import { useEffect } from 'react';
import { CONTROL_MODES, GAME_STATES } from '../game/gameplay/GameConstants';
import { liveControlBuffer, useControlStore } from '../store/controlStore';
import { useGameStore } from '../store/gameStore';

/**
 * Keyboard fallback and pause listener.
 * Controls:
 * - A / D or ArrowLeft / ArrowRight : Swing Turret
 * - W / S or ArrowUp / ArrowDown     : Raise / Lower Boom
 * - Q / E                            : Retract / Extend Dipper
 * - Space                            : Toggle Bucket Pinch (Close/Open)
 * - R                                : Hold Bucket Closed while held (alternative)
 * - P / Escape                       : Pause / Resume
 */
export function useKeyboardControls() {
  useEffect(() => {
    const pressed = new Set();

    const syncAxes = () => {
      const left = pressed.has('KeyA') || pressed.has('ArrowLeft');
      const right = pressed.has('KeyD') || pressed.has('ArrowRight');
      const up = pressed.has('KeyW') || pressed.has('ArrowUp');
      const down = pressed.has('KeyS') || pressed.has('ArrowDown');
      const retract = pressed.has('KeyQ');
      const extend = pressed.has('KeyE');

      liveControlBuffer.keyboard.turret = (right ? 1 : 0) - (left ? 1 : 0);
      liveControlBuffer.keyboard.boom = (up ? 1 : 0) - (down ? 1 : 0);
      liveControlBuffer.keyboard.dipper = (extend ? 1 : 0) - (retract ? 1 : 0);
      liveControlBuffer.keyboard.active =
        pressed.size > 0 ||
        liveControlBuffer.keyboard.bucketClosed;
    };

    const onKeyDown = (e) => {
      const targetTag = e.target?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

      const store = useGameStore.getState();
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (store.gameState === GAME_STATES.PLAYING) {
          store.pauseGame();
        } else if (store.gameState === GAME_STATES.PAUSED) {
          store.resumeGame();
        }
        return;
      }

      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
        ].includes(e.code)
      ) {
        if (store.gameState === GAME_STATES.PLAYING || store.gameState === GAME_STATES.CALIBRATION) {
          e.preventDefault();
        }
      }

      if (e.code === 'Space' && !e.repeat) {
        liveControlBuffer.keyboard.bucketClosed = !liveControlBuffer.keyboard.bucketClosed;
        useControlStore
          .getState()
          .setKeyboardBucketClosed(liveControlBuffer.keyboard.bucketClosed);
        if (store.gameState === GAME_STATES.PLAYING && store.controlMode === CONTROL_MODES.KEYBOARD) {
          liveControlBuffer.keyboard.active = true;
        }
        syncAxes();
        return;
      }

      pressed.add(e.code);
      syncAxes();
    };

    const onKeyUp = (e) => {
      pressed.delete(e.code);
      syncAxes();
    };

    const onBlur = () => {
      pressed.clear();
      liveControlBuffer.keyboard.turret = 0;
      liveControlBuffer.keyboard.boom = 0;
      liveControlBuffer.keyboard.dipper = 0;
      liveControlBuffer.keyboard.active = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      onBlur();
    };
  }, []);
}
