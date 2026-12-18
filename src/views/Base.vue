<template>
  <v-container>
    <v-row>
      <v-col class="d-flex justify-center text-center">
        <v-card variant="elevated" width="600">
          <div class="pa-5">
            <v-img style="margin: 0 auto;" :src="logo" alt="Logo" aspect-ratio="1/1" width="200"/>
          </div>
          <v-card-title>N-Tac</v-card-title>
          <v-card-text class="d-flex flex-column">
            <span class="mb-5">Play Tic Tac Toe with up to {{getMaxPlayers}} players!</span>
            <span class="font-italic">This can go far beyond 20 players<br>but you have to ask :P</span>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col class="d-flex flex-row justify-center">
        <h2>
          How do you want to play?
        </h2>
      </v-col>
    </v-row>
    <v-row>
      <v-col class="d-flex flex-row justify-center">
        <v-card class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="setMode(`online`)" color="primary">
          <p class="pa-5">Online</p>
        </v-card>
        <v-card class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="setMode(`offline`)" color="warning">
          <p class="pa-5">Offline</p>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import {mapGetters, mapMutations} from "vuex";
import logo from "@/assets/logo.png"
export default {
  data(){
    return {
      logo: logo
    }
  },
  created(){
    this.setTitle()
  },
  computed: {
    ...mapGetters(['getMaxPlayers'])
  },
  methods: {
    ...mapMutations(['setSessionType', 'setTitle']),
    setMode(mode){
      this.setSessionType(mode);
      this.$router.push(`/${mode}`)
    }
  }
}
</script>
