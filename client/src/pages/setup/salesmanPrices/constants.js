import { formatRate } from '../../../utils/format';
export const ITEMS_PER_PAGE = 10;

export const GLOBAL_ID = 'global';

export const formatPrice = (v) =>
  v > 0
    ? formatRate(v)
    : '—';
