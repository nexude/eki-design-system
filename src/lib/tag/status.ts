// The fixed status icons (Figma Tag, Status ≠ None). Not swappable.
import alertOctagon from '../icons/alert-octagon.js';
import alertTriangle from '../icons/alert-triangle.js';
import circleCheck from '../icons/circle-check.js';
import type { EdsIcon } from '../icon/types.js';
import type { TagStatus } from './types.js';

export const statusIcons: Record<TagStatus, EdsIcon> = {
  success: circleCheck,
  warning: alertTriangle,
  danger: alertOctagon
};
