import { EconomyValidator } from './EconomyValidator.js';
export class TransactionManager {
  constructor({limit=200,clock=()=>Date.now()}={}){this.limit=Math.max(1,Math.floor(limit));this.clock=clock;this.history=[];this.sequence=0;this.ids=new Set();}
  create(type,amount,before,after,description,id=null){return {transactionId:id??'tx-'+(++this.sequence)+'-'+this.clock(),transactionType:type,amount,balanceBefore:before,balanceAfter:after,timestamp:this.clock(),description:String(description??'').slice(0,240)};}
  canRecord(tx){return EconomyValidator.transaction(tx)&&!this.ids.has(tx.transactionId);}
  record(tx){if(!this.canRecord(tx))return false;this.history.push({...tx});this.ids.add(tx.transactionId);while(this.history.length>this.limit){this.ids.delete(this.history.shift().transactionId);}return true;}
  snapshot(){return {history:this.history.map(x=>({...x})),sequence:this.sequence};}
  restore(d){if(!d||!Array.isArray(d.history)||d.history.length>this.limit||!Number.isSafeInteger(d.sequence)||d.sequence<0)return false;const ids=new Set();for(const tx of d.history){if(!EconomyValidator.transaction(tx)||ids.has(tx.transactionId))return false;ids.add(tx.transactionId);}this.history=d.history.map(x=>({...x}));this.ids=ids;this.sequence=d.sequence;return true;}
}
