
import { useState } from "react";
import "./App.css";

import {
  generateLoadout,
  DEFAULT_SETTINGS,
} from "./engine/loadoutGenerator";

const TIERS = {
  1: "Early Pre-Hardmode",
  2: "Pre-Skeletron",
  3: "Pre-Wall of Flesh",
  4: "Early Hardmode",
  5: "Pre-Plantera",
  6: "Endgame",
};

const TIER_COLORS = {
  1: "tier-green",
  2: "tier-blue",
  3: "tier-purple",
  4: "tier-teal",
  5: "tier-rose",
  6: "tier-gold",
};

function getSpritePath(item) {
  return `${import.meta.env.BASE_URL}Sprites/Item_${item.id}.png`;
}

function App() {
  const [selectedTier, setSelectedTier] = useState("1");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loadouts, setLoadouts] = useState({});
  const [generationMode, setGenerationMode] = useState("single");

  function updateSetting(tier, setting, value) {
    const number = Math.max(0, Math.floor(Number(value) || 0));

    setSettings(previous => ({
      ...previous,
      [tier]: {
        ...previous[tier],
        [setting]: number,
      },
    }));
  }

  function handleGenerateTier() {
    const tier = Number(selectedTier);
    const result = generateLoadout(tier, settings);

    setLoadouts(previous => ({
      ...previous,
      [tier]: result,
    }));

    setGenerationMode("single");
  }

  function handleGenerateAll() {
    const allLoadouts = {};

    Object.keys(TIERS).forEach(tier => {
      allLoadouts[tier] = generateLoadout(
        Number(tier),
        settings
      );
    });

    setLoadouts(allLoadouts);
    setGenerationMode("all");
  }

  function renderItem(item) {
    if (!item) {
      return (
        <div className="empty-slot">
          <span>No item available</span>
        </div>
      );
    }

    return (
      <div className="item-slot" title={item.name}>
        <div className="item-sprite-container">
          <img
            src={getSpritePath(item)}
            alt=""
            className="item-sprite"
            loading="lazy"
            onError={event => {
              event.currentTarget.style.display = "none";
            }}
          />
        </div>

        <span className="item-name">{item.name}</span>
      </div>
    );
  }

  function renderItemGrid(items, emptyMessage) {
    if (!items || items.length === 0) {
      return <p className="empty-message">{emptyMessage}</p>;
    }

    return (
      <div className="item-grid">
        {items.map(item => (
          <div key={item.id}>
            {renderItem(item)}
          </div>
        ))}
      </div>
    );
  }

  function renderLoadout(loadout) {
    return (
      <>
        <div className="loadout-content">

          {/* Weapons */}
          <section className="equipment-section">
            <div className="equipment-heading">
              <h4>Weapons</h4>
              <span className="item-count">
                {loadout.weapons.length}
              </span>
            </div>

            {renderItemGrid(
              loadout.weapons,
              "No eligible weapons available."
            )}
          </section>

          {/* Armor */}
          <section className="equipment-section">
            <div className="equipment-heading">
              <h4>Armor</h4>
            </div>

            <div className="item-grid armor-grid">
              <div>
                <div className="slot-label">Helmet</div>
                {renderItem(loadout.helmet)}
              </div>

              <div>
                <div className="slot-label">Chestplate</div>
                {renderItem(loadout.chestplate)}
              </div>

              <div>
                <div className="slot-label">Pants</div>
                {renderItem(loadout.leggings)}
              </div>
            </div>
          </section>

          {/* Accessories */}
          <section className="equipment-section">
            <div className="equipment-heading">
              <h4>Accessories</h4>
              <span className="item-count">
                {loadout.accessories.length}
              </span>
            </div>

            {renderItemGrid(
              loadout.accessories,
              "No eligible accessories available."
            )}
          </section>

          {/* Traversal Equipment */}
          <section className="equipment-section">
            <div className="equipment-heading">
              <h4>Traversal Equipment</h4>
              <span className="item-count">
                {loadout.traversalEquipment.length}
              </span>
            </div>

            {renderItemGrid(
              loadout.traversalEquipment,
              "No eligible traversal equipment available."
            )}
          </section>

        </div>

        {/* Warnings */}
        {loadout.warnings.length > 0 && (
          <div className="warnings">
            <strong>Some equipment couldn't be generated</strong>

            <ul>
              {loadout.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </div>
        )}
      </>
    );
  }

  const visibleTiers =
    generationMode === "all"
      ? Object.keys(TIERS)
      : [selectedTier];

  return (
    <main className="app-shell">

      {/* Header */}
      <header className="hero">
        <div className="hero-label">
          <span className="hero-dot" />
          TERRARIA 1.4.4 RANDOMIZER
        </div>

        <h1>Random Loadout</h1>
      </header>

      {/* Generation Controls */}
      <section className="control-panel">
        <div className="section-heading">
          <h2>Generation Controls</h2>
          <span className="version-tag">VERSION 1.4.4</span>
        </div>

        <div className="generation-controls">
          <div className="tier-selector">
            <label htmlFor="tier-select">
              Progression Tier
            </label>

            <select
              id="tier-select"
              value={selectedTier}
              onChange={event => {
                setSelectedTier(event.target.value);
                setGenerationMode("single");
              }}
            >
              {Object.entries(TIERS).map(([tier, name]) => (
                <option key={tier} value={tier}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="generation-buttons">
            <button
              className="primary-button"
              onClick={handleGenerateTier}
            >
              Generate Tier
            </button>

            <button
              className="secondary-button"
              onClick={handleGenerateAll}
            >
              Generate Complete Loadout
            </button>
          </div>
        </div>
      </section>

      {/* Loadout Settings */}
      <section className="control-panel settings-panel">
        <div className="section-heading">
          <h2>Loadout Settings</h2>
        </div>

        <p className="section-description">
          Choose how many weapons, accessories, and traversal
          items each progression tier should receive.
          Armor is generated automatically.
        </p>

        <div className="settings-table">
          <div className="settings-row settings-header">
            <span>Progression Tier</span>
            <span>Weapons</span>
            <span>Accessories</span>
            <span>Traversal</span>
          </div>

          {Object.entries(TIERS).map(([tier, name]) => (
            <div className="settings-row" key={tier}>
              <span className="settings-tier">
                <span
                  className={`tier-indicator ${TIER_COLORS[tier]}`}
                />
                {name}
              </span>

              <input
                aria-label={`${name} weapon count`}
                type="number"
                min="0"
                step="1"
                value={settings[tier].weapons}
                onChange={event =>
                  updateSetting(tier, "weapons", event.target.value)
                }
              />

              <input
                aria-label={`${name} accessory count`}
                type="number"
                min="0"
                step="1"
                value={settings[tier].accessories}
                onChange={event =>
                  updateSetting(tier, "accessories", event.target.value)
                }
              />

              <input
                aria-label={`${name} traversal equipment count`}
                type="number"
                min="0"
                step="1"
                value={settings[tier].traversal}
                onChange={event =>
                  updateSetting(tier, "traversal", event.target.value)
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* Results */}
      {Object.keys(loadouts).length > 0 && (
        <section className="results-section">
          <div className="results-heading">
            <h2>
              {generationMode === "all"
                ? "Full Loadout"
                : "Your Randomized Loadout"}
            </h2>

            <span className="results-count">
              {generationMode === "all"
                ? "6 TIERS GENERATED"
                : "1 TIER GENERATED"}
            </span>
          </div>

          <div className="tier-results-grid">
            {visibleTiers.map(tier => {
              const loadout = loadouts[tier];

              if (!loadout) return null;

              return (
                <article className="tier-result" key={tier}>
                  <div
                    className={`tier-banner ${TIER_COLORS[tier]}`}
                  >
                    <span className="tier-number">
                      TIER {tier}
                    </span>

                    <h3>{TIERS[tier]}</h3>
                  </div>

                  {renderLoadout(loadout)}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer>
        <span>TERRARIA RANDOMIZER</span>
        <span>Morsa's Goons were here.</span>
      </footer>

    </main>
  );
}

export default App;
