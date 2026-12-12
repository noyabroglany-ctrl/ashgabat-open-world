import {SaveMigration} from './SaveMigration.js';
import {SaveValidator} from './SaveValidator.js';
export class LoadManager{
 constructor(saveManager){this.saveManager=saveManager;}
 async load(id){const record=id?await this.saveManager.load(id):await this.saveManager.loadLatest();if(!record)return{ok:false,reason:'missing'};const snapshot=SaveMigration.migrate(record.snapshot);if(!snapshot||!SaveValidator.validateSnapshot(snapshot))return{ok:false,reason:'invalid'};return{ok:true,snapshot,metadata:record.metadata,recovered:record.recovered};}
}
