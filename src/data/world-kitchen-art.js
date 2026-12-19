export const KITCHEN_HEAT_STAGES = ['pale', 'golden', 'overdone', 'burnt'];

export function kitchenHeat(tags = [], prefix = '') {
    return KITCHEN_HEAT_STAGES.find(stage => tags.includes(prefix + stage)) ?? 'golden';
}

export function tacoCrustSuffix(stage) {
    return stage === 'golden' ? '' : `.${stage}`;
}

export function tacoFillingHeat(tags, fallback) {
    return tags?.some(tag => tag.startsWith('taco_filling_')) ? kitchenHeat(tags, 'taco_filling_') : fallback;
}
