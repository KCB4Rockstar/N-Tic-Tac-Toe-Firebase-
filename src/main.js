/**
 * main.js
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'

// Plugins
import { registerPlugins } from '@/plugins'

const app = createApp(App)

// Install the store instance as a plugin
import store from "./plugins/store";
app.use(store)

// Error Handler
import utils from "@/plugins/utils";

import './registerServiceWorker'
app.config.errorHandler = async (err) => {
  if(process.env.NODE_ENV === "development"){
    console.error("ERROR SERVICE: ", err);
  }
  store.commit('snack',{text: err, color: "error", icon: "mdi-alert"});

  await utils.playAudio("error")
};

registerPlugins(app)

app.mount('#app')
