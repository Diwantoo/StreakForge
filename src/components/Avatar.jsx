import * as db from "../services/localDB";
import { getTierInfo } from "./LevelUpModal";
import { getItemById } from "../utils/shopItems";

function Avatar({ level, xp, userId }) {
  const tierInfo = getTierInfo(level);
  const nextLevelXP = level * 100;
  const currentLevelXP = (level - 1) * 100;
  const progress = Math.min(100, Math.round(((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100));

  // Load equipped cosmetics
  const equipped = userId ? db.getEquipped(userId) : {};
  const auraItem = equipped.aura ? getItemById(equipped.aura) : null;
  const frameItem = equipped.frame ? getItemById(equipped.frame) : null;
  const badgeItem = equipped.badge ? getItemById(equipped.badge) : null;
  const nameItem = equipped.nameEffect ? getItemById(equipped.nameEffect) : null;

  // Build dynamic avatar icon style
  const iconStyle = { background: tierInfo.gradient };
  if (auraItem?.css) {
    iconStyle.boxShadow = auraItem.css.boxShadow;
    iconStyle.borderColor = auraItem.css.borderColor;
    iconStyle.border = `2px solid ${auraItem.css.borderColor}`;
  }
  if (frameItem?.css) {
    iconStyle.border = frameItem.css.border;
    iconStyle.background = frameItem.css.background;
  }

  // Name style
  const nameStyle = nameItem?.nameStyle || {};

  return (
    <div className="avatar-card-v2">
      <div className="avatar-header">
        <div className={`avatar-icon-v2 ${auraItem ? "avatar-has-aura" : ""}`} style={iconStyle}>
          {frameItem ? (
            <span className="avatar-frame-emoji">{frameItem.icon}</span>
          ) : (
            tierInfo.svgIcon
          )}
        </div>
        <div>
          <p className="avatar-tier" style={{ color: tierInfo.color, ...nameStyle }}>
            {badgeItem?.badgeEmoji && <span className="avatar-badge-emoji">{badgeItem.badgeEmoji} </span>}
            {tierInfo.name}
          </p>
          <p className="avatar-level-text">Level {level}</p>
        </div>
      </div>
      <div className="avatar-progress-wrap">
        <div className="avatar-progress-bar">
          <div
            className="avatar-progress-fill"
            style={{ width: `${progress}%`, background: tierInfo.gradient }}
          />
        </div>
        <p className="avatar-progress-label">{xp} / {nextLevelXP} XP</p>
      </div>
    </div>
  );
}

export default Avatar;
