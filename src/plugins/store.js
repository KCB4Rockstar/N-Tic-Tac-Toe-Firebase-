// Store
import { createStore } from 'vuex'

// Create a new store instance.
const store = createStore({
  state () {
    return {
      darkMode: true,
      defaultTitle: 'N-Tac',
      navTitle: 'N-Tac',
      mode: 'offline',
      maxPlayers: 20,
      allowSound: true,

      validModes: ["offline", "online"],

      snack: {
        text: "",
        icon: "",
        color: "primary",
        isOpen: false,
        timeout: 4000
      },

      offline: {
        players: 2
      }
    }
  },
  getters: {
    getTitle(state){
      return state.navTitle
    },
    getDarkMode(state){
      return state.darkMode
    },
    getSnack(state){
      return state.snack
    },
    getSessionType(state){
      return state.mode
    },
    getPlayers(state){
      return state.offline.players
    },
    getMaxPlayers(state){
      return state.maxPlayers
    },
    allowSound(state){
      return state.allowSound
    }
  },
  mutations: {
    setTitle(state, data=""){
      state.navTitle = state.defaultTitle+data;
    },
    setDarkMode(state, data){
      state.darkMode = data;
    },
    toggleDarkMode(state){
      state.darkMode = !state.darkMode;
    },
    snack(state, data){
      if(state.snack.isOpen){
        state.snack.isOpen = false;
        setTimeout(()=>{}, 1000)
      }
      state.snack = {isOpen: true, text: '', color: state.snack.color||'primary', icon: "", timeout: 4000, ...data}
    },
    setSessionType(state, data){
      let str = data;
      if(data!=='online' && data!=='offline') str = 'offline';
      state.mode = str;
    },
    toggleSessionType(state){
      state.mode = state.mode==="online"?"offline":"online"
    },
    setOfflineData(state, data){
      state.offline = {...data}
    },
    isValidMode(state, data){
      return state.validModes.includes(data)
    },
    toggleSound(state){
      state.allowSound = !state.allowSound;
    },
  }
})

export default store;
