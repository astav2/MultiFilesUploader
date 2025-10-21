/**
 * Dynamics 365 entity utility functions
 */

/**
 * Convert entity logical name to collection name for Web API
 * Handles special pluralization cases for Dynamics 365 entities
 */
export function getCollectionNameFromLogicalName(entityLogicalName: string): string {
  // Handle special pluralization cases for Dynamics 365 entities
  const specialCases: Record<string, string> = {
    'activity': 'activities',
    'opportunity': 'opportunities',
    'territory': 'territories'
  };

  // Check for special cases first
  if (specialCases[entityLogicalName.toLowerCase()]) {
    return specialCases[entityLogicalName.toLowerCase()];
  }

  // Standard pluralization rules
  const lastChar = entityLogicalName[entityLogicalName.length - 1];
  const lastTwoChars = entityLogicalName.slice(-2);

  if (lastChar === 's' || lastChar === 'x' || lastChar === 'z' || lastTwoChars === 'ch' || lastTwoChars === 'sh') {
    return `${entityLogicalName}es`;
  } else if (lastChar === 'y' && !['a', 'e', 'i', 'o', 'u'].includes(entityLogicalName[entityLogicalName.length - 2])) {
    return `${entityLogicalName.slice(0, -1)}ies`;
  } else {
    return `${entityLogicalName}s`;
  }
}
