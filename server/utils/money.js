// @ts-check
const { Decimal } = require('decimal.js');

/**
 * Exact decimal arithmetic for rupees and quantities. Plain JavaScript numbers are binary floating
 * point (0.1 + 0.2 !== 0.3), so every money calculation goes through here. Values may be numbers,
 * strings or Prisma decimals; null and undefined count as 0. Results are plain numbers.
 */

/** @typedef {number | string | { toString(): string } | null | undefined} Numeric */

/** @typedef {InstanceType<typeof Decimal>} Exact */

/** @param {Numeric} value */
const decimal = (value) => new Decimal(String(value ?? 0));

/** @param {...Numeric} values */
const add = (...values) =>
  values
    .reduce((/** @type {Exact} */ total, v) => total.plus(decimal(v)), new Decimal(0))
    .toNumber();

/**
 * @param {Numeric} from
 * @param {...Numeric} values
 */
const subtract = (from, ...values) =>
  values
    .reduce((/** @type {Exact} */ total, v) => total.minus(decimal(v)), decimal(from))
    .toNumber();

/** @param {...Numeric} values */
const multiply = (...values) =>
  values
    .reduce((/** @type {Exact} */ total, v) => total.times(decimal(v)), new Decimal(1))
    .toNumber();

/**
 * @template T
 * @param {T[]} rows
 * @param {(row: T) => Numeric} pick
 */
const sumBy = (rows, pick) => add(...rows.map(pick));

/**
 * @param {Numeric} value
 * @param {number} [places]
 */
const round = (value, places = 2) =>
  decimal(value).toDecimalPlaces(places, Decimal.ROUND_HALF_UP).toNumber();

module.exports = { add, subtract, multiply, sumBy, round };
