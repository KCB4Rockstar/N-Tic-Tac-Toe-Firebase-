<template>
  <v-main>
    <v-app-bar density="compact" v-if="utils.isMobile()" class="d-flex justify-end" :elevation="1">
      <span>
        <v-app-bar-title style="cursor: pointer" @click="$router.push('/')" class="py-5 pl-5">{{getTitle}}</v-app-bar-title>
      </span>
      <template v-slot:append>
<!--        <span>-->
<!--          <v-btn @click="toggleSessionType" color="primary" :icon="getSessionType==='online'?'mdi-check-network':'mdi-close-network'"/>-->
<!--        </span>-->
        <v-btn color="info" @click="toggleSound" class="mr-2" :icon="allowSound?'mdi-volume-high':'mdi-volume-off'"/>
        <v-btn color="primary" @click="toggleDarkMode" class="mr-2" icon="mdi-brightness-4"/>
      </template>
    </v-app-bar>
    <v-app-bar v-else class="d-flex justify-end" :elevation="1">
      <span>
        <v-app-bar-title style="cursor: pointer" @click="$router.push('/')" class="py-5 pl-5">{{getTitle}}</v-app-bar-title>
      </span>
      <template v-slot:append>
<!--        <span>-->
<!--          <v-btn @click="setSessionType('online')" v-if="getSessionType==='offline'" class="mr-5" color="primary">Go Online</v-btn>-->
<!--          <v-btn @click="setSessionType('offline')" v-else class="mr-5" color="primary">Go Offline</v-btn>-->
<!--        </span>-->
        <v-btn v-if="shown" @click="installPWA" variant="tonal" class="mr-2">Install</v-btn>
        <v-icon class="mr-2">{{allowSound?'mdi-volume-high':'mdi-volume-off'}}</v-icon>
        <v-switch class="mr-5 pt-5" v-model="$store.state.allowSound" color="info" />
        <v-icon class="mr-2">mdi-brightness-4</v-icon>
        <v-switch class="mr-5 pt-5" v-model="$store.state.darkMode" color="primary" />
      </template>
    </v-app-bar>
    <router-view />

    <v-snackbar style="position: absolute;" :timeout="getSnack.timeout" :color="getSnack.color" v-model="getSnack.isOpen">
      <span :style="getSnack.textColor?`color: ${getSnack.textColor}`:''"><v-icon class="pl-2 pr-5" v-if="getSnack.icon" :icon="getSnack.icon"/></span><span :style="getSnack.textColor?`color: ${getSnack.textColor}`:''">{{getSnack.text}}</span>
      <template v-slot:actions>
        <v-btn
          :style="getSnack.textColor?`color: ${getSnack.textColor}`:''"
          variant="text"
          @click="snack({isOpen: false})"
          icon="mdi-close"
        />
      </template>
    </v-snackbar>
  </v-main>
</template>

<script>

import {mapGetters, mapMutations} from "vuex";
import utils from "@/plugins/utils";

export default {
  data() {
    return {
      shown: false,
      installEvent: null
    }
  },
  created() {
    this.setTitle()
  },
  beforeMount() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      this.installEvent = e
      this.shown = true
    })
  },
  async mounted() {
    if (this.$route.params?.mode && Array.isArray(this.$route.params.mode) && this.$route.params.mode.length === 1) {
      let mode = this.$route.params.mode[0];
      if (!this.isValidMode(mode)) {
        await this.$router.push("/")
      }
      this.setSessionType(mode);
    }
  },
  computed: {
    utils() {
      return utils
    },
    ...mapGetters(["getTitle", "getSnack", "getSessionType", "getUser", "allowSound"])
  },
  methods: {
    ...mapMutations(["toggleDarkMode", "toggleSessionType", "setSessionType", "snack", "isValidMode", "setTitle", "toggleSound"]),
    installPWA() {
      this.installEvent.prompt()
      this.installEvent.userChoice.then((choice) => {
        if (choice.outcome === 'accepted') {
          this.snack({text: "Thank you for installing!"})
        }
      })
    },
    dismissPrompt() {
      this.shown = false
    },
  }
}
</script>
