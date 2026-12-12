import { EconomyValidator } from './EconomyValidator.js';
export class Wallet {
  constructor(balance=250) { this._balance=EconomyValidator.balance(balance)?balance:0; }
  get balance(){return this._balance;}
  canCredit(n){return EconomyValidator.amount(n)&&this._balance+n<=1_000_000_000;}
  canDebit(n){return EconomyValidator.amount(n)&&this._balance>=n;}
  setBalance(n){if(!EconomyValidator.balance(n))return false;this._balance=n;return true;}
  credit(n){if(!this.canCredit(n))return false;this._balance+=n;return true;}
  debit(n){if(!this.canDebit(n))return false;this._balance-=n;return true;}
  snapshot(){return {balance:this._balance};}
  restore(d){return Boolean(d&&this.setBalance(d.balance));}
}
