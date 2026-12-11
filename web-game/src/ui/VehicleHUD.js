export class VehicleHUD {
 constructor(root){this.root=root;this.panel=root.querySelector('#vehicle-panel');this.controlsPanel=root.querySelector('#vehicle-controls');this.speedLabel=root.querySelector('#vehicle-speed');this.gearLabel=root.querySelector('#vehicle-gear');this.modeLabel=root.querySelector('#vehicle-mode');this.enterButton=root.querySelector('#interaction-button');this.controls=['accelerate','reverse','left','right','brake'].map(id=>root.querySelector('#vehicle-'+id));}
 setDriving(active,mode='Awtoulag'){this.panel.hidden=!active;this.controlsPanel.hidden=!active;this.controls.forEach(c=>{if(c)c.hidden=!active;});if(this.modeLabel)this.modeLabel.textContent=mode;const joystick=document.querySelector('#joystick-zone'),actions=document.querySelector('#actions');if(joystick)joystick.hidden=active;if(actions)actions.hidden=active;}
 setPassenger(active){this.panel.hidden=!active;this.controlsPanel.hidden=true;if(this.modeLabel)this.modeLabel.textContent='AWTOBUSDA ÝOLAGÇY';if(this.speedLabel)this.speedLabel.textContent='Şäheri synla';const joystick=document.querySelector('#joystick-zone'),actions=document.querySelector('#actions');if(joystick)joystick.hidden=active;if(actions)actions.hidden=active;}
 setInteraction(label,visible){if(!this.enterButton)return;this.enterButton.hidden=!visible;this.enterButton.textContent=label??'HEREKET';}
 updateSpeed(speed){if(this.speedLabel)this.speedLabel.textContent=Math.round(Math.abs(speed)*3.6)+' km/sag';}
 updateGear(speed){if(this.gearLabel)this.gearLabel.textContent=Math.abs(speed)<.15?'N':speed<0?'R':'D';}
}
