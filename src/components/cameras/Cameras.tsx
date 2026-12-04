import type { HassEntity } from 'home-assistant-js-websocket';
import { useState } from 'react';
import { useStillImageRefresh } from '../../hooks/useStillImageRefresh';
import { configuredCameras, stillImageUrl } from '../../lib/cameras';
import { haptic } from '../../lib/haptic';
import type { HomeAssistant } from '../../types/hass';
import { CameraSheet } from './CameraSheet';
import { StillImage } from './StillImage';

interface Props {
  hass: HomeAssistant;
}

/**
 * The Camera's page (docs/design/cameras; on Thuis until 4 December): every camera as a large
 * 16:9 tile, one under the other. Fixed order, still images
 * refreshed every 10 s. Tapping a tile opens the live sheet on that camera.
 */
export function Cameras({ hass }: Props) {
  const cameras = configuredCameras(hass.states);
  const [openedCameraNumber, setOpenedCameraNumber] = useState<number | null>(null);
  const isSheetOpen = openedCameraNumber !== null;
  const refreshStamp = useStillImageRefresh(isSheetOpen);

  if (cameras.length === 0) return null;

  return (
    <section className="cameras-page">
      <div className="camera-grid">
        {cameras.map((camera, cameraNumber) => (
          <CameraTile
            key={camera.entity}
            cameraEntity={hass.states[camera.entity]}
            hass={hass}
            refreshStamp={refreshStamp}
            onOpen={() => {
              haptic('light');
              setOpenedCameraNumber(cameraNumber);
            }}
          />
        ))}
      </div>
      {isSheetOpen && (
        <CameraSheet hass={hass} cameras={cameras} openedCameraNumber={openedCameraNumber} onClose={() => setOpenedCameraNumber(null)} />
      )}
    </section>
  );
}

interface CameraTileProps {
  cameraEntity: HassEntity;
  hass: HomeAssistant;
  refreshStamp: number;
  onOpen(): void;
}

function CameraTile({ cameraEntity, hass, refreshStamp, onOpen }: CameraTileProps) {
  const imageUrl = stillImageUrl(hass, cameraEntity, refreshStamp);

  return (
    <button type="button" className="camera-tile" onClick={onOpen}>
      {imageUrl && <StillImage url={imageUrl} />}
    </button>
  );
}
