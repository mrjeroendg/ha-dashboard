import type { HassEntities, HassEntity } from 'home-assistant-js-websocket';
import { useState, type CSSProperties } from 'react';
import { FAVORITES, type Favorite, type FavoriteEntity } from '../config/favorites';
import { useRunAction } from '../hooks/useRunAction';
import { haptic } from '../lib/haptic';
import { lightFeatures, resolveRows, rowDetail, rowModel, turnOnLight, type RowModel, type Row } from '../lib/rooms';
import type { HomeAssistant } from '../types/hass';
import { AircoSheet } from './AircoSheet';
import { BottomSheet } from './BottomSheet';
import { ConfirmSheet } from './ConfirmSheet';
import { EntityControl } from './EntityControl';
import { Icon, type IconName } from './Icon';
import { LightSheet } from './LightSheet';

interface Props {
  hass: HomeAssistant;
}

/** A favourite whose entities exist in HA: one entity, or a sheet with the ones that exist. */
type ResolvedFavorite =
  | { kind: 'entity'; key: string; row: Row; color: string; stateEntity?: HassEntity; confirm?: FavoriteEntity['confirm'] }
  | { kind: 'sheet'; key: string; name: string; icon: IconName; color: string; rows: Row[] };

/** The favourite with its entities from HA, or nothing when none of them exist. */
function resolveFavorite(favorite: Favorite, states: HassEntities): ResolvedFavorite | undefined {
  if ('sheet' in favorite) {
    const sheetRows = resolveRows(favorite.sheet, states);
    const hasAnyEntity = sheetRows.length > 0;

    return hasAnyEntity
      ? { kind: 'sheet', key: favorite.name, name: favorite.name, icon: favorite.icon, color: favorite.color, rows: sheetRows }
      : undefined;
  }
  const [entityRow] = resolveRows([favorite], states);
  const stateEntity = favorite.state ? states[favorite.state] : undefined;

  return (
    entityRow && {
      kind: 'entity',
      key: entityRow.entity.entity_id,
      row: entityRow,
      color: favorite.color,
      stateEntity,
      confirm: favorite.confirm,
    }
  );
}

/**
 * "Favorieten" on Thuis (docs/design/favorieten, G3 with D5): every favourite
 * in src/config/favorites.ts as a coloured tile, two per row; more go down.
 * What a tap does and the state line follow from the entity's kind.
 */
export function Favorites({ hass }: Props) {
  const favorites = FAVORITES.map((favorite) => resolveFavorite(favorite, hass.states)).filter(
    (favorite) => favorite !== undefined,
  );
  if (favorites.length === 0) return null;

  return (
    <section>
      <h2 className="section-title">Favorieten</h2>
      <div className="favorites">
        {favorites.map((favorite) =>
          favorite.kind === 'sheet' ? (
            <SheetFavorite key={favorite.key} hass={hass} favorite={favorite} />
          ) : (
            <EntityFavorite key={favorite.key} hass={hass} favorite={favorite} />
          ),
        )}
      </div>
    </section>
  );
}

/** What a tap on an entity favourite does (the rules in docs/design/favorieten). */
type FavoriteBehaviour = 'run' | 'toggle' | 'light-sheet' | 'airco-sheet' | 'control-sheet' | 'offline' | 'unsupported';

const RUN_DOMAINS = ['scene', 'script', 'button', 'input_button'];
const TOGGLE_DOMAINS = ['switch', 'input_boolean', 'fan'];

function behaviourOf(row: Row, model: RowModel): FavoriteBehaviour {
  const [domain] = row.entity.entity_id.split('.');
  // A button's state is when it was last pressed, or 'unknown' if never: it can still be pressed.
  const isButton = domain === 'button' || domain === 'input_button';
  if (model.isUnavailable && !isButton) return 'offline';
  if (RUN_DOMAINS.includes(domain)) return 'run';
  if (TOGGLE_DOMAINS.includes(domain)) return 'toggle';
  if (domain === 'cover') return 'control-sheet';
  if (domain === 'climate') return row.setpoint ? 'control-sheet' : 'airco-sheet';
  if (domain === 'light') {
    const features = lightFeatures(row.entity);
    const hasMoreThanOnOff = !row.simple && (features.brightness || features.color || features.colorTemp);

    return hasMoreThanOnOff ? 'light-sheet' : 'toggle';
  }
  return 'unsupported';
}

/** The state line from another entity, e.g. the garage door's "Open" / "Dicht". */
function readableState(stateEntity: HassEntity): string {
  const readableStates: Record<string, string> = {
    open: 'Open',
    opening: 'Gaat open',
    closed: 'Dicht',
    closing: 'Gaat dicht',
    on: 'Aan',
    off: 'Uit',
    unavailable: 'Offline',
    unknown: 'Onbekend',
  };
  const rawState = stateEntity.state;
  const capitalisedState = rawState.charAt(0).toUpperCase() + rawState.slice(1);

  return readableStates[rawState] ?? capitalisedState;
}

const COLOR_MODES = ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'];

/** A light that's on in a real colour (not a white tone) gives the tile its colour. */
function lightColorOf(entity: HassEntity): string | undefined {
  const isLight = entity.entity_id.startsWith('light.');
  const isOnInColor = entity.state === 'on' && COLOR_MODES.includes(String(entity.attributes.color_mode));
  const rgbFromEntity = entity.attributes.rgb_color;
  if (!isLight || !isOnInColor || !Array.isArray(rgbFromEntity)) return undefined;
  const [red, green, blue] = rgbFromEntity;

  return `rgb(${red}, ${green}, ${blue})`;
}

interface EntityFavoriteProps {
  hass: HomeAssistant;
  favorite: Extract<ResolvedFavorite, { kind: 'entity' }>;
}

/** One entity as a tile: a tap runs it, switches it, or opens its sheet. */
function EntityFavorite({ hass, favorite }: EntityFavoriteProps) {
  const { row, stateEntity, confirm } = favorite;
  const model = rowModel(row.entity, { allowUnknownState: row.allowUnknownState, simple: row.simple });
  const behaviour = behaviourOf(row, model);
  const [status, run] = useRunAction();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [domain] = row.entity.entity_id.split('.');

  const runEntity = () => {
    const isButton = domain === 'button' || domain === 'input_button';
    if (isButton) return hass.callService(domain, 'press', {}, { entity_id: row.entity.entity_id });

    return model.run ? model.run(hass) : Promise.resolve();
  };

  const openSheet = () => {
    haptic('selection');
    const isLightOff = behaviour === 'light-sheet' && !model.on;
    if (!isLightOff) {
      setIsSheetOpen(true);
      return;
    }
    // Like a room's light row: an off light is turned on first, so the sheet starts from a lit lamp.
    run(async () => {
      await turnOnLight(hass, row.entity);
      setIsSheetOpen(true);
    });
  };

  const onTap = () => {
    const needsConfirmation = behaviour === 'run' && confirm !== undefined;
    if (needsConfirmation) {
      haptic('selection');
      setIsConfirmOpen(true);
      return;
    }
    if (behaviour === 'run' || behaviour === 'toggle') {
      haptic('light');
      run(runEntity);
      return;
    }
    if (behaviour === 'light-sheet' || behaviour === 'airco-sheet' || behaviour === 'control-sheet') openSheet();
  };

  const stateLineByBehaviour: Record<FavoriteBehaviour, string> = {
    run: '',
    toggle: rowDetail(model),
    'light-sheet': rowDetail(model),
    'airco-sheet': model.detail,
    'control-sheet': model.detail,
    offline: 'Offline',
    unsupported: 'Niet ondersteund',
  };
  const stateLineFromOtherEntity = stateEntity && readableState(stateEntity);
  const stateLine = status === 'error' ? 'Dat lukte niet' : (stateLineFromOtherEntity ?? stateLineByBehaviour[behaviour]);

  const isRunDone = behaviour === 'run' && status === 'done';
  const iconName = isRunDone ? 'check' : (row.icon ?? model.icon);
  const canBeOn = behaviour === 'toggle' || behaviour === 'light-sheet' || behaviour === 'airco-sheet';
  const isOn = canBeOn && model.on;
  const color = lightColorOf(row.entity) ?? favorite.color;
  // A light or airco with a sheet: the icon switches it, the rest of the tile opens the sheet.
  const hasSwitchOnIcon = behaviour === 'light-sheet' || behaviour === 'airco-sheet';
  const onIconTap = () => {
    haptic('light');
    run(runEntity);
  };

  return (
    <>
      <FavoriteTile
        name={row.name}
        icon={iconName}
        color={color}
        stateLine={stateLine}
        isOn={isOn}
        isBusy={status === 'busy'}
        isUnavailable={behaviour === 'offline' || behaviour === 'unsupported'}
        opensSheet={behaviour === 'light-sheet' || behaviour === 'airco-sheet' || behaviour === 'control-sheet'}
        isPressed={behaviour === 'toggle' ? model.on : undefined}
        asksFirst={behaviour === 'run' && confirm !== undefined}
        onTap={onTap}
        onIconTap={hasSwitchOnIcon ? onIconTap : undefined}
      />
      {isConfirmOpen && confirm && (
        <ConfirmSheet
          title={confirm.title}
          text={confirm.text}
          icon={row.icon ?? model.icon}
          color={favorite.color}
          onConfirm={() => {
            setIsConfirmOpen(false);
            haptic('light');
            run(runEntity);
          }}
          onClose={() => setIsConfirmOpen(false)}
        />
      )}
      {isSheetOpen && behaviour === 'light-sheet' && (
        <LightSheet
          hass={hass}
          name={row.name}
          members={row.members?.length ? row.members : [{ entity: row.entity, name: row.name }]}
          onClose={() => setIsSheetOpen(false)}
        />
      )}
      {isSheetOpen && behaviour === 'airco-sheet' && (
        <AircoSheet hass={hass} airco={row.entity} name={row.name} onClose={() => setIsSheetOpen(false)} />
      )}
      {isSheetOpen && behaviour === 'control-sheet' && (
        <ControlsSheet hass={hass} name={row.name} rows={[row]} onClose={() => setIsSheetOpen(false)} />
      )}
    </>
  );
}

interface SheetFavoriteProps {
  hass: HomeAssistant;
  favorite: Extract<ResolvedFavorite, { kind: 'sheet' }>;
}

/** A sheet favourite: on while any of its lights, switches or aircos is on; a tap opens its sheet. */
function SheetFavorite({ hass, favorite }: SheetFavoriteProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isAnyMemberOn = favorite.rows.some((sheetRow) => {
    const memberModel = rowModel(sheetRow.entity, { allowUnknownState: sheetRow.allowUnknownState, simple: sheetRow.simple });
    const canMemberBeOn = memberModel.kind === 'toggle' || memberModel.kind === 'climate';

    return canMemberBeOn && memberModel.on;
  });

  const openSheet = () => {
    haptic('selection');
    setIsSheetOpen(true);
  };

  return (
    <>
      <FavoriteTile
        name={favorite.name}
        icon={favorite.icon}
        color={favorite.color}
        stateLine=""
        isOn={isAnyMemberOn}
        opensSheet
        onTap={openSheet}
      />
      {isSheetOpen && (
        <ControlsSheet hass={hass} name={favorite.name} rows={favorite.rows} onClose={() => setIsSheetOpen(false)} />
      )}
    </>
  );
}

interface FavoriteTileProps {
  name: string;
  icon: IconName;
  color: string;
  stateLine: string;
  isOn: boolean;
  isBusy?: boolean;
  /** Offline or not supported: dimmed, and a tap does nothing. */
  isUnavailable?: boolean;
  /** A tap opens a sheet: "›" top right (CLAUDE.md). */
  opensSheet: boolean;
  /** For a switch: read out as pressed while on. */
  isPressed?: boolean;
  /** A tap opens a sheet that asks first (`confirm`), without "›": it's a question, not more detail. */
  asksFirst?: boolean;
  onTap(): void;
  /** A light or airco with a sheet: the icon square is its on/off switch. */
  onIconTap?(): void;
}

/**
 * The tile (docs/design/favorieten, G3 with D5): its colour as a glow top
 * right, a fine grain, slightly raised. On: brighter, a bigger glow, the icon
 * square filled with its colour and the shadow in its colour.
 *
 * The whole tile is one button, except with `onIconTap`: then the icon square
 * is a switch of its own, on top of the tile's button.
 */
function FavoriteTile({
  name,
  icon,
  color,
  stateLine,
  isOn,
  isBusy,
  isUnavailable,
  opensSheet,
  isPressed,
  asksFirst,
  onTap,
  onIconTap,
}: FavoriteTileProps) {
  const classes = ['favorite-tile', isOn && 'is-on', isUnavailable && 'is-unavailable'].filter(Boolean).join(' ');
  const iconContent = isBusy ? <span className="spinner" aria-hidden /> : <Icon name={icon} />;

  return (
    <div className={classes} style={{ '--favorite-color': color } as CSSProperties}>
      <button
        type="button"
        className="favorite-tile__tap"
        aria-label={name}
        aria-pressed={isPressed}
        aria-haspopup={opensSheet || asksFirst ? 'dialog' : undefined}
        disabled={isUnavailable || isBusy}
        onClick={onTap}
      />
      <span className="favorite-tile__top">
        {onIconTap ? (
          <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={`${name} aan of uit`}
            className="favorite-tile__icon favorite-tile__icon--switch"
            disabled={isBusy}
            onClick={onIconTap}
          >
            {iconContent}
          </button>
        ) : (
          <span className="favorite-tile__icon">{iconContent}</span>
        )}
        {opensSheet && (
          <span className="favorite-tile__chevron" aria-hidden>
            <Icon name="chevron" />
          </span>
        )}
      </span>
      <span className="favorite-tile__text" aria-hidden>
        <span className="favorite-tile__name">{name}</span>
        {stateLine && <span className="favorite-tile__state">{stateLine}</span>}
      </span>
    </div>
  );
}

interface ControlsSheetProps {
  hass: HomeAssistant;
  name: string;
  rows: Row[];
  onClose(): void;
}

/** A sheet with the favourite's entities, each as the same control as in a room. */
function ControlsSheet({ hass, name, rows, onClose }: ControlsSheetProps) {
  return (
    <BottomSheet label={name} className="favorite-sheet" onClose={onClose}>
      <h2 className="favorite-sheet__title">{name}</h2>
      <div className="row-group">
        {rows.map((sheetRow) => (
          <EntityControl
            key={sheetRow.entity.entity_id}
            entity={sheetRow.entity}
            name={sheetRow.name}
            icon={sheetRow.icon}
            options={{ allowUnknownState: sheetRow.allowUnknownState, simple: sheetRow.simple }}
            myPosition={sheetRow.myPosition}
            members={sheetRow.members}
            setpoint={sheetRow.setpoint}
            hass={hass}
          />
        ))}
      </div>
    </BottomSheet>
  );
}
