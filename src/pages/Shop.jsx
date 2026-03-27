import { useState } from "react";
import * as db from "../services/localDB";
import { SHOP_ITEMS, getItemById } from "../utils/shopItems";
import Character from "../components/Character";

function Shop({ auth }) {
  const { user, stats, refreshStats } = auth;
  const [inventory, setInventory] = useState(() => user ? db.getInventory(user.id) : []);
  const [equipped, setEquipped] = useState(() => user ? db.getEquipped(user.id) : {});
  const [activeCategory, setActiveCategory] = useState("All");
  const [toast, setToast] = useState(null);
  const [, forceUpdate] = useState(0);

  const categories = ["All", ...new Set(SHOP_ITEMS.map((i) => i.category))];

  const filtered = activeCategory === "All"
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter((i) => i.category === activeCategory);

  const handleBuy = (item) => {
    if (inventory.includes(item.id)) return;
    const ok = db.spendCoins(user.id, item.price);
    if (!ok) {
      setToast({ type: "error", text: "Not enough coins! 🪙" });
      setTimeout(() => setToast(null), 2000);
      return;
    }
    db.addToInventory(user.id, item.id);
    setInventory(db.getInventory(user.id));
    refreshStats();
    setToast({ type: "success", text: `${item.icon} ${item.name} purchased!` });
    setTimeout(() => setToast(null), 2500);
  };

  const handleEquip = (item) => {
    const isEquipped = equipped[item.slot] === item.id;
    if (isEquipped) {
      db.setEquipped(user.id, item.slot, null);
    } else {
      db.setEquipped(user.id, item.slot, item.id);
    }
    setEquipped(db.getEquipped(user.id));
    forceUpdate((n) => n + 1);
  };

  const equippedItems = Object.values(equipped).filter(Boolean).map(getItemById).filter(Boolean);

  return (
    <section className="shop-layout">
      {/* Header */}
      <div className="shop-header">
        <div className="shop-header-left">
          <h1 className="shop-title">
            <span className="shop-title-icon">🛒</span>
            Character Shop
          </h1>
          <p className="shop-subtitle">Customize your 3D character with cosmetics</p>
        </div>
        <div className="shop-coin-display">
          <span className="shop-coin-icon">🪙</span>
          <span className="shop-coin-amount">{stats.coins || 0}</span>
          <span className="shop-coin-label">coins</span>
        </div>
      </div>

      {/* Preview Section: Character + Equipped */}
      <div className="shop-preview-section">
        <div className="shop-preview-card">
          <h3 className="shop-preview-title">YOUR CHARACTER</h3>
          <div className="shop-char-preview">
            <Character userId={user?.id} size="lg" />
          </div>
        </div>

        <div className="shop-equipped-card">
          <h3 className="shop-preview-title">EQUIPPED ITEMS</h3>
          {equippedItems.length > 0 ? (
            <div className="shop-equipped-list">
              {equippedItems.map((item) => (
                <div key={item.id} className="shop-equipped-item">
                  <span className="shop-equipped-icon">{item.icon}</span>
                  <div className="shop-equipped-detail">
                    <span className="shop-equipped-name">{item.name}</span>
                    <span className="shop-equipped-slot">{item.slot}</span>
                  </div>
                  <button className="shop-equipped-remove" onClick={() => handleEquip(item)} title="Unequip">✕</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="shop-equipped-empty">
              <span>🎭</span>
              <p>No items equipped<br /><small>Buy & equip items below!</small></p>
            </div>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="shop-categories">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`shop-cat-btn ${activeCategory === cat ? "shop-cat-active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div className="shop-grid">
        {filtered.map((item) => {
          const owned = inventory.includes(item.id);
          const isEquipped = equipped[item.slot] === item.id;
          const canAfford = (stats.coins || 0) >= item.price;

          return (
            <div key={item.id} className={`shop-item ${owned ? "shop-item-owned" : ""} ${isEquipped ? "shop-item-equipped" : ""}`}>
              <div className="shop-item-preview" style={getPreviewBg(item)}>
                <span className="shop-item-big-icon">{item.icon}</span>
              </div>

              <div className="shop-item-badges">
                {isEquipped && <span className="shop-badge-equipped">✓ EQUIPPED</span>}
                {owned && !isEquipped && <span className="shop-badge-owned">OWNED</span>}
              </div>

              <h4 className="shop-item-name">{item.name}</h4>
              <p className="shop-item-desc">{item.desc}</p>
              <div className="shop-item-footer">
                {!owned ? (
                  item.price === 0 ? (
                    <button className="shop-equip-btn" onClick={() => { db.addToInventory(user.id, item.id); setInventory(db.getInventory(user.id)); handleEquip(item); }}>
                      Free — Claim
                    </button>
                  ) : (
                    <button
                      className={`shop-buy-btn ${!canAfford ? "shop-buy-disabled" : ""}`}
                      disabled={!canAfford}
                      onClick={() => handleBuy(item)}
                    >
                      🪙 {item.price}
                    </button>
                  )
                ) : (
                  <button
                    className={`shop-equip-btn ${isEquipped ? "shop-unequip-btn" : ""}`}
                    onClick={() => handleEquip(item)}
                  >
                    {isEquipped ? "✕ Unequip" : "⚡ Equip Now"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Toast */}
      {toast && (
        <div className={`shop-toast ${toast.type}`}>
          {toast.text}
        </div>
      )}
    </section>
  );
}

function getPreviewBg(item) {
  if (item.slot === "outfit") {
    return { background: item.gradient, borderRadius: "12px" };
  }
  if (item.slot === "accessory" && item.glow) {
    return { background: item.glow };
  }
  return {};
}

export default Shop;
