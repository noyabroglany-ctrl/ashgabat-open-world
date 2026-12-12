export const TRANSACTION_TYPES = Object.freeze(['credit','debit','purchase','sale','mission_reward','business_income','business_expense','legacy_adjustment']);
export const MAX_BALANCE = 1_000_000_000;
export class EconomyValidator {
  static amount(v) { return Number.isSafeInteger(v) && v > 0 && v <= MAX_BALANCE; }
  static balance(v) { return Number.isSafeInteger(v) && v >= 0 && v <= MAX_BALANCE; }
  static transaction(t) { return Boolean(t && typeof t.transactionId==='string' && t.transactionId && TRANSACTION_TYPES.includes(t.transactionType) && this.amount(t.amount) && this.balance(t.balanceBefore) && this.balance(t.balanceAfter) && Math.abs(t.balanceAfter-t.balanceBefore)===t.amount && Number.isFinite(t.timestamp) && t.timestamp>=0 && typeof t.description==='string' && t.description.length<=240); }
}
