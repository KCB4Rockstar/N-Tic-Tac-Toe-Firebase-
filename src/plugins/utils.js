import store from "@/plugins/store";

import ding from "@/assets/sfx/ding.wav"
import ding2 from "@/assets/sfx/ding2.wav"
import win from "@/assets/sfx/win.wav"
import error from "@/assets/sfx/error.wav"
import ui from "@/assets/sfx/ui.wav"
import draw from "@/assets/sfx/draw.wav"
import msg from "@/assets/sfx/msg.wav"
import leave from "@/assets/sfx/leave.wav"
import alert from "@/assets/sfx/alertchime.wav"

let audio = {
  ding: ding,
  ding2: ding2,
  win: win,
  error: error,
  ui: ui,
  draw: draw,
  msg: msg,
  leave: leave,
  alert: alert
}

export default {
  colors: ["#d3d3d3", "#2f4f4f", "#2e8b57", "#800000", "#191970", "#808000", "#ff0000", "#ffa500", "#ffff00", "#0000cd", "#00ff00", "#00fa9a", "#00ffff", "#00bfff", "#ff00ff", "#f0e68c", "#fa8072", "#dda0dd", "#ff1493", "#7b68ee"],
  excludedServerSounds: ["SERVER-STARTGAME", "SERVER-RESTARTGAME"],
  isMobile() {
    return (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
  },
  generateRandomHexColor() {
    const randomColor =
      "#" + Math.floor(Math.random() * 16777215).toString(16);
    if (randomColor.length !== 7) {
      return this.generateRandomHexColor();
    } else {
      return randomColor;
    }
  },
  getColor(i) {
    if(i>this.colors.length-1 || i<0) return this.generateRandomHexColor()
    return this.colors[i];
  },
  getElementDimensions(el){
    let positionInfo = el.getBoundingClientRect();
    return {
      height: positionInfo.height,
      width: positionInfo.width
    }
  },
  generateCode(length=5){
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const charactersLength = characters.length;
    let counter = 0;
    while (counter < length) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
      counter += 1;
    }
    return result;
  },
  async playAudio(s){
    try{
      if(!store.state.allowSound) return;
      if(!s) return;
      if(!audio[s]) return;

      let sound = new Audio(audio[s])
      if(s==='msg') sound.volume = 0.2;
      if(s==='error') sound.volume = 0.3;
      if(s==='draw') sound.volume = 0.6;
      if(s==='win') sound.volume = 0.8;
      if(s==='ding2') sound.volume = 0.5;
      await sound.play();
    }
    catch{
      //do nothing
    }
  }
}
