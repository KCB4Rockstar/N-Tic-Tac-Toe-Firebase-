<template>
  <span>
    <router-view v-if="init"/>
    <v-container v-else class="w-100 h-screen">
      <v-row class="fill-height">
        <v-col class="d-flex flex-row justify-center align-center">
          <v-progress-circular color="primary" indeterminate size="x-large"/>
        </v-col>
      </v-row>
    </v-container>
  </span>
</template>

<script>

import {signInAnonymously, onAuthStateChanged} from "firebase/auth"
import {auth} from "./plugins/firebase";
import {useTheme} from "vuetify";
import {mapGetters, mapMutations} from "vuex";

export default {
  setup () {
    const theme = useTheme()

    return {
      theme,
      toggleTheme: (t) => theme.global.name.value = t
    }
  },
  data(){
    return{
      init: false
    }
  },
  async created() {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        await signInAnonymously(auth)
      }
      this.init = true
    });

    if (localStorage.getItem('darkMode')) {
      const cookieValue = localStorage.getItem('darkMode') === 'true'
      this.setDarkMode(cookieValue)
    } else {
      this.handleDarkMode()
    }
  },
  async mounted() {
    this.setTitle()
  },
  watch: {
    getDarkMode: {
      handler(){
        this.handleDarkMode()
      }
    }
  },
  computed: {
    ...mapGetters(["getDarkMode"]),
  },
  methods: {
    ...mapMutations(["setDarkMode", "setTitle"]),
    handleDarkMode () {
      if (this.getDarkMode === true) {
        this.toggleTheme("dark")
        localStorage.setItem('darkMode', true)
      } else if (this.getDarkMode === false) {
        this.toggleTheme("light")
        localStorage.setItem('darkMode', false)
      }
    }
  }
}
</script>
