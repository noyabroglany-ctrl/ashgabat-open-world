import {Wallet} from './Wallet.js';
import {TransactionManager} from './TransactionManager.js';
import {EconomyValidator} from './EconomyValidator.js';
import {PriceRegistry} from './PriceRegistry.js';
export class EconomyManager {
  constructor({initialBalance=250,transactionLimit=200,clock=()=>Date.now()}={}){this.wallet=new Wallet(initialBalance);this.transactions=new TransactionManager({limit:transactionLimit,clock});this.clock=clock;this.transactionLimit=transactionLimit;this.owned=[];this.prices=new PriceRegistry();}
  get balance(){return this.wallet.balance;}
  set balance(value){if(!EconomyValidator.balance(value)||value===this.balance)return;const d=value-this.balance;this.apply('legacy_adjustment',Math.abs(d),d>0?'credit':'debit','Köne dükan ulgamynyň balans sazlamasy');}
  apply(type,amount,direction,description='',transactionId=null){if(!EconomyValidator.amount(amount))return false;const before=this.balance,after=direction==='credit'?before+amount:before-amount;if(!EconomyValidator.balance(after))return false;const tx=this.transactions.create(type,amount,before,after,description,transactionId);if(!this.transactions.canRecord(tx))return false;if(!this.wallet.setBalance(after))return false;if(!this.transactions.record(tx)){this.wallet.setBalance(before);return false;}return {...tx};}
  add(amount,description='Oýun içindäki girdeji',options={}){return this.apply(options.type??'credit',amount,'credit',description,options.transactionId??null);}
  remove(amount,description='Oýun içindäki çykdajy',options={}){return this.apply(options.type??'debit',amount,'debit',description,options.transactionId??null);}
  purchase(id,price=this.prices.get(id),options={}){if(typeof id!=='string'||!id.trim()||!Number.isSafeInteger(price)||price<=0)return false;return this.remove(price,options.description??(id+' satyn alyndy'),{...options,type:'purchase'});}
  sell(id,amount,options={}){if(typeof id!=='string'||!id.trim())return false;return this.add(amount,options.description??(id+' satyldy'),{...options,type:'sale'});}
  getBalance(){return this.balance;}
  getHistory(limit=this.transactions.limit){return this.transactions.history.slice(-Math.max(0,limit)).reverse().map(x=>({...x}));}
  serialize(){return {balance:this.balance,owned:[...this.owned]};}
  snapshot(){return {version:1,wallet:this.wallet.snapshot(),transactions:this.transactions.snapshot(),owned:[...this.owned]};}
  restore(d){if(!d||typeof d!=='object')return false;if(d.version===1&&d.wallet&&d.transactions){const w=new Wallet(0),t=new TransactionManager({limit:this.transactionLimit,clock:this.clock});if(!w.restore(d.wallet)||!t.restore(d.transactions)||!Array.isArray(d.owned)||d.owned.some(x=>typeof x!=='string'))return false;this.wallet=w;this.transactions=t;this.owned=[...new Set(d.owned)];return true;}if(!EconomyValidator.balance(d.balance)||!Array.isArray(d.owned)||d.owned.some(x=>typeof x!=='string'||!x.trim()))return false;this.wallet.setBalance(d.balance);this.transactions=new TransactionManager({limit:this.transactionLimit,clock:this.clock});this.owned=[...new Set(d.owned)];return true;}
}
