import * as db from "../services/localDB";
import { getItemById } from "../utils/shopItems";

/**
 * CSS-based 3D Character component.
 * Renders a chibi-style character with customizable hat, outfit, face, and accessory.
 */
function Character({ userId, size = "md" }) {
  const equipped = userId ? db.getEquipped(userId) : {};

  const hat = equipped.hat ? getItemById(equipped.hat) : null;
  const outfit = equipped.outfit ? getItemById(equipped.outfit) : null;
  const face = equipped.face ? getItemById(equipped.face) : null;
  const accessory = equipped.accessory ? getItemById(equipped.accessory) : null;

  const bodyColor = outfit?.color || "#e4542f";
  const bodyGradient = outfit?.gradient || "linear-gradient(135deg, #e4542f, #ff8a5c)";
  const faceEmoji = face?.emoji || "😊";
  const sizeClass = `char-${size}`;

  return (
    <div className={`char-wrap ${sizeClass}`}>
      {/* Background glow */}
      {accessory?.glow && (
        <div className="char-glow" style={{ background: accessory.glow }} />
      )}

      {/* Character body */}
      <div className="char-body">
        {/* Hat */}
        {hat && (
          <div className="char-hat">
            <span className="char-hat-emoji">{hat.emoji}</span>
          </div>
        )}

        {/* Head */}
        <div className="char-head" style={{ background: bodyGradient }}>
          {/* Face */}
          <div className="char-face">
            <span className="char-face-emoji">{faceEmoji}</span>
          </div>
        </div>

        {/* Torso */}
        <div className="char-torso" style={{ background: bodyGradient }}>
          <div className="char-torso-inner" />
        </div>

        {/* Arms */}
        <div className="char-arm char-arm-left" style={{ background: bodyColor }} />
        <div className="char-arm char-arm-right" style={{ background: bodyColor }} />

        {/* Accessory overlay */}
        {accessory?.overlay && (
          <div className="char-accessory">
            <span>{accessory.overlay}</span>
          </div>
        )}
      </div>

      {/* Shadow */}
      <div className="char-shadow" />
    </div>
  );
}

export default Character;
