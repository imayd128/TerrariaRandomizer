import weapons from "../../data/json/weapons.json";
import accessories from "../../data/json/accessories.json";
import helmets from "../../data/json/helmets.json";
import chestplates from "../../data/json/chestplates.json";
import leggings from "../../data/json/leggings.json";
import traversalEquipment from "../../data/json/traversal_equipment.json";

export const DEFAULT_SETTINGS = {
  1: { weapons: 2, accessories: 5, traversal: 2 },
  2: { weapons: 2, accessories: 5, traversal: 2 },
  3: { weapons: 2, accessories: 5, traversal: 2 },
  4: { weapons: 2, accessories: 5, traversal: 2 },
  5: { weapons: 2, accessories: 5, traversal: 2 },
  6: { weapons: 2, accessories: 5, traversal: 2 },
};

function shuffleItems(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i]
    ];
  }

  return shuffled;
}

function selectRandomItems(items, count) {
  return shuffleItems(items).slice(0, count);
}

function selectAccessories(items, count) {
  const shuffled = shuffleItems(items);

  const selected = [];
  let wingsSelected = false;

  for (const item of shuffled) {
    const isWings =
      item.subtype?.trim().toLowerCase() === "wings";

    if (isWings && wingsSelected) {
      continue;
    }

    selected.push(item);

    if (isWings) {
      wingsSelected = true;
    }

    if (selected.length >= count) {
      break;
    }
  }

  return selected;
}

function getItemsForTier(items, tier) {
  return items.filter(item => item.tier === tier);
}

export function generateLoadout(tier, settings = DEFAULT_SETTINGS) {
  const tierSettings = settings[tier];

  if (!tierSettings) {
    throw new Error(`Invalid progression tier: ${tier}`);
  }

  const tierWeapons = getItemsForTier(weapons, tier);
  const tierAccessories = getItemsForTier(accessories, tier);
  const tierHelmets = getItemsForTier(helmets, tier);
  const tierChestplates = getItemsForTier(chestplates, tier);
  const tierLeggings = getItemsForTier(leggings, tier);
  const tierTraversal = getItemsForTier(traversalEquipment, tier);

  const selectedWeapons = selectRandomItems(
    tierWeapons,
    tierSettings.weapons
  );

  const selectedAccessories = selectAccessories(
    tierAccessories,
    tierSettings.accessories
  );

  const selectedTraversal = selectRandomItems(
    tierTraversal,
    tierSettings.traversal
  );

  const selectedHelmet = selectRandomItems(tierHelmets, 1)[0] ?? null;
  const selectedChestplate = selectRandomItems(tierChestplates, 1)[0] ?? null;
  const selectedLeggings = selectRandomItems(tierLeggings, 1)[0] ?? null;

  const warnings = [];

  if (selectedWeapons.length < tierSettings.weapons) {
    warnings.push(
      `Only ${selectedWeapons.length} weapons available; ${tierSettings.weapons} requested.`
    );
  }

  if (selectedAccessories.length < tierSettings.accessories) {
    warnings.push(
      `Only ${selectedAccessories.length} accessories available; ${tierSettings.accessories} requested.`
    );
  }

  if (selectedTraversal.length < tierSettings.traversal) {
    warnings.push(
      `Only ${selectedTraversal.length} traversal items available; ${tierSettings.traversal} requested.`
    );
  }

  if (!selectedHelmet) warnings.push("No helmet available.");
  if (!selectedChestplate) warnings.push("No chestplate available.");
  if (!selectedLeggings) warnings.push("No pants available.");

  return {
    tier,
    weapons: selectedWeapons,
    accessories: selectedAccessories,
    helmet: selectedHelmet,
    chestplate: selectedChestplate,
    leggings: selectedLeggings,
    traversalEquipment: selectedTraversal,
    warnings,
  };
}