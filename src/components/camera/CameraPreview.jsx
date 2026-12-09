import { Camera, CameraOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCamera } from '../../hooks/useCamera';
import { useHandTracking } from '../../hooks/useHandTracking';
import { HandTrackingOverlay } from './HandTrackingOverlay';

export function CameraPreview({ compact = false }) {
  const {
    videoRef,
    canvasRef,
    cameraActive,
    cameraLoading,
    cameraError,
    startCamera,
    stopCamera,
    retryCamera,
  } = useCamera();
  const {
    isTracking,
    hadTrackingOnce,
    handTooFar,
    isPinching,
    isOpenPalm,
    confidence,
    modelLoaded,
    modelError,
  } = useHandTracking();

  const activeError = cameraError || modelError;
  const trackingHealthy = cameraActive && isTracking && !handTooFar;
  const trackingUnstable = cameraActive && (!isTracking || handTooFar);

  const getTrackingMessage = () => {
    if (modelError) return `AI ERR: ${modelError}`;
    if (!modelLoaded) return 'LOADING MEDIAPIPE...';
    if (!isTracking) {
      return hadTrackingOnce ? 'UNSTABLE — SHOW HAND' : 'SHOW HAND TO CAM';
    }
    if (handTooFar) return 'MOVE HAND CLOSER';
    if (isPinching) return compact ? 'PINCH (CLOSED)' : `PINCH CLOSED • ${Math.round(confidence * 100)}%`;
    if (isOpenPalm) return compact ? 'PALM HOLD' : `OPEN PALM HOLD • ${Math.round(confidence * 100)}%`;
    return compact ? 'TRACKING OK' : `TRACKING LOCKED • ${Math.round(confidence * 100)}%`;
  };

  return (
    <div
      className={`flex flex-col bg-gradient-to-b from-[#754326] to-[#50301F] border-[4px] border-[#241A16] shadow-[0_6px_0_#241A16] ${
        compact ? 'w-52 sm:w-60 p-1.5' : 'w-full p-2.5 sm:p-3'
      }`}
    >
      {/* Top Chunky Arcade Monitor Bezel Bar with Bright Green / Warning Indicator */}
      <div className="flex items-center justify-between gap-2 pb-1.5 px-1 text-[10px] font-arcade font-bold">
        <div
          className={`flex items-center gap-1.5 px-2 py-0.5 border-2 border-[#241A16] ${
            trackingHealthy
              ? 'bg-[#64B947] text-[#241A16]'
              : trackingUnstable
              ? 'bg-[#FFC928] text-[#241A16]'
              : 'bg-[#FF8A00] text-[#241A16]'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 border border-[#241A16] ${
              trackingHealthy
                ? 'bg-[#22C55E] shadow-[0_0_8px_#4ADE80] animate-pulse'
                : trackingUnstable
                ? 'bg-[#FF8A00] animate-pulse'
                : 'bg-[#EF4444]'
            }`}
          />
          <span>
            {!cameraActive
              ? 'CAM OFF'
              : trackingHealthy
              ? 'TRACKING OK'
              : handTooFar
              ? 'TOO FAR'
              : 'SEARCHING'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {cameraActive && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#3E2315] border border-[#241A16] text-[9px] text-[#86EFAC]">
              <ShieldCheck className="w-3 h-3" />
              <span>LOCAL</span>
            </span>
          )}
          {cameraActive && !modelError && (
            <button
              type="button"
              onClick={stopCamera}
              title="Turn off camera"
              className="px-1.5 py-0.5 bg-[#EF4444] hover:bg-[#F87171] border-2 border-[#241A16] text-[#FFF0C5] flex items-center gap-1 cursor-pointer"
            >
              <Camera className="w-3 h-3" />
              {!compact && <span>OFF</span>}
            </button>
          )}
        </div>
      </div>

      {/* Clear, Unobstructed Webcam Feed + Hand Landmark Canvas */}
      <div
        className={`relative overflow-hidden border-[3px] bg-[#1D120C] ${
          trackingHealthy
            ? 'border-[#64B947]'
            : trackingUnstable
            ? 'border-[#FFC928]'
            : 'border-[#241A16]'
        } ${compact ? 'h-32 sm:h-36' : 'w-full aspect-[4/3]'}`}
      >
        {/* Mirrored Webcam Video — NO decorative filters or overlays */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover scale-x-[-1] ${
            cameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* 21-Landmark Overlay — Completely Clear */}
        <HandTrackingOverlay
          videoRef={videoRef}
          canvasRef={canvasRef}
          cameraActive={cameraActive && modelLoaded && !modelError}
        />

        {/* Inactive / Loading / Error State */}
        {(!cameraActive || modelError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-[#50301F]">
            <div className="p-2.5 bg-[#3E2315] border-2 border-[#241A16] mb-2">
              <CameraOff className="w-6 h-6 text-[#FFC928]" />
            </div>
            <p className="font-readable font-bold text-xs text-[#FFF0C5] mb-3 max-w-xs leading-snug">
              {cameraLoading
                ? 'INITIALIZING WEBCAM & MEDIAPIPE...'
                : activeError || 'WEBCAM IS CURRENTLY OFF'}
            </p>
            {!cameraLoading && (
              <button
                type="button"
                onClick={activeError ? retryCamera : startCamera}
                className="pixel-btn px-4 py-2 bg-gradient-to-b from-[#FFE055] to-[#FF9B00] text-[#241A16] font-arcade font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {activeError && <RefreshCw className="w-3.5 h-3.5" />}
                <span>{activeError ? 'RETRY CAM' : 'ENABLE CAMERA'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Bezel Gesture Readout Bar */}
      <div className="mt-1.5 px-2 py-1 wood-inset flex items-center justify-between gap-2 text-[10px] font-arcade font-bold">
        <span
          className={
            isPinching
              ? 'text-[#86EFAC]'
              : isOpenPalm
              ? 'text-[#39A9F5]'
              : trackingHealthy
              ? 'text-[#FFC928]'
              : 'text-[#FF8A00]'
          }
        >
          {cameraActive ? getTrackingMessage() : 'CLICK ENABLE CAMERA TO START'}
        </span>
        {!compact && (
          <span className="text-[#FFF0C5]/70 hidden sm:inline">CAM-01</span>
        )}
      </div>
    </div>
  );
}
