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
            <span v-if="$route.params.mode" class="pt-2">
              <v-btn class="my-2" color="info" variant="text" @click="$router.go(-1)"><v-icon icon="mdi-arrow-left"/> Go Back</v-btn>
              <div class="d-flex flex-row justify-center">
                <v-card class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="openNewGameDialog" color="primary">
                  <p class="pa-5">New Game</p>
                </v-card>
                <v-card v-if="getSessionType==='online'" class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="openJoinGameDialog" color="warning">
                  <p class="pa-5">Join Game</p>
                </v-card>
              </div>
            </span>
            <span v-else>
              <h2 class="my-5">How do you want to play?</h2>
              <div class="d-flex flex-row justify-center">
                <v-card class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="setMode(`online`)" color="primary">
                  <p class="pa-5">Online</p>
                </v-card>
                <v-card class="cardButtonText d-flex flex-row justify-center align-center mx-2 pa-10" @click="setMode(`offline`)" color="warning">
                  <p class="pa-5">Offline</p>
                </v-card>
              </div>
            </span>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="newGameDialog.isOpen" width="600">
      <v-card>
        <v-card-title>New Game</v-card-title>
        <v-card-text>
          <v-form v-model="newGameDialog.isValid">
            <v-text-field v-if="getSessionType==='online'" :rules="nameRulesLength" counter v-model="newGameDialog.userName" label="Username"/>
            <v-text-field v-if="getSessionType==='offline'" v-model="newGameDialog.numPlayers" :hint="`Must be between 2-${getMaxPlayers} players`" persistent-hint label="# of Players" type="number" :min="2" :max="getMaxPlayers"/>
            <!--              <v-checkbox v-model="newGameDialog.fixedColors" label="Use Fixed Color Palette or Randomly Generated Colors?"/>-->
            <!--              <h5>Fixed Color Palette</h5>-->
            <!--              <span style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr; grid-gap: 0px;">-->
            <!--                <v-avatar v-for="(color, i) of utils.colors" :key="i" class="playerAvatar ma-2" :color="color">-->
            <!--                  <span style="font-size: 28px;" class="outlineBlackWhite">{{i+1}}</span>-->
            <!--                </v-avatar>-->
            <!--              </span>-->
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn color="success" :disabled="((!newGameDialog.userName || newGameDialog.userName.length>20) && getSessionType==='online') || !(newGameDialog.numPlayers>=2 && newGameDialog.numPlayers<=getMaxPlayers)" @click="createNewGame">Create</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="joinGameDialog.isOpen" width="600">
      <v-card>
        <v-card-title>Join Game</v-card-title>
        <v-card-text>
          <v-text-field v-model="joinGameDialog.userName" :rules="nameRulesLength" counter label="Username"/>
          <v-text-field @input="joinGameDialog.lobbyCode=joinGameDialog.lobbyCode.toUpperCase()" v-model="joinGameDialog.lobbyCode" counter label="Lobby Code"/>
        </v-card-text>
        <v-card-actions>
          <v-btn color="success" :disabled="!joinGameDialog.userName || !joinGameDialog.lobbyCode || joinGameDialog.userName.length>20" @click="joinGame">Join</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
</template>
<style>
.cardButtonText{
  filter: grayscale(75%);
}
.cardButtonText p{
  font-size: 2em;
}
.cardButtonText:hover{
  filter: invert(80%);
  filter: grayscale(0%);
  animation: fade 0.2s ease-in;
}
.cardButtonText:hover p{
  transform: scale(1.5);
  -ms-transform: scale(1.5);
  -webkit-transform: scale(1.5);
  animation: scale 0.1s ease-in;
}

@keyframes fade {
  from {
    filter: invert(0%);
    filter: grayscale(75%);
  }
  to {
    filter: invert(80%);
    filter: grayscale(0%);
  }
}

@keyframes scale {
  from {
    transform: scale(1);
    -ms-transform: scale(1);
    -webkit-transform: scale(1);
  }
  to {
    transform: scale(1.5);
    -ms-transform: scale(1.5);
    -webkit-transform: scale(1.5);
  }
}
</style>
<script>
import { collection, setDoc, getDoc, doc } from "firebase/firestore"
import {onAuthStateChanged, updateProfile} from "firebase/auth"
import "@/assets/global.css"
import {db, auth} from "../plugins/firebase"
import {mapGetters, mapMutations} from "vuex";
import utils from "@/plugins/utils";
import logo from "@/assets/logo.png"
export default {
  data: () => ({
    utils: utils,
    logo: logo,

    newGameDialog: {
      isOpen: false,
      userName: '',
      numPlayers: 2,
      fixedColors: false,
    },
    joinGameDialog: {
      isOpen: false,
      userName: '',
      lobbyCode: ''
    },

    nameRulesLength: [
      value => {
        return (value.length<=20 || "Name exceeds limit. (20)")
      }
    ],
  }),
  created() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        this.newGameDialog.userName = user.displayName
        this.joinGameDialog.userName = user.displayName
      }
      this.loading = false;
    });

    this.setTitle()
  },
  watch: {
    ["$route.params"]: {
      handler(){
        let mode = this.$route.params.mode
        if(mode && mode.length>0) this.setTitle(mode[0]==='online'?" - Online":' - Offline')
        else this.setTitle()
      }
    }
  },
  computed: {
    ...mapGetters(['getSessionType', 'getMaxPlayers'])
  },
  methods: {
    ...mapMutations(["setOfflineData", "snack", "setSessionType", "setTitle"]),
    setMode(mode){
      this.setSessionType(mode);
      this.$router.push(`/${mode}`)
    },
    openNewGameDialog(){
      this.newGameDialog.isOpen=true
      this.newGameDialog.numPlayers=2;
    },
    async createNewGame(){
      try{
        if(this.newGameDialog.userName.length>20) return;

        if(this.getSessionType==='offline'){
          this.setOfflineData({players: this.newGameDialog.numPlayers, fixedColors: this.newGameDialog.fixedColors})
          await this.$router.push(`/${this.getSessionType}/play`);
        }
        else if(this.getSessionType==='online'){
          if(this.newGameDialog.userName!==auth.currentUser?.displayName) {
            await updateProfile(auth.currentUser, {
              displayName: this.newGameDialog.userName
            });
          }

          let code = utils.generateCode()

          const gamesRef = collection(db, "games");

          let lobbyRef = doc(gamesRef, code)
          let lobbySnap = await getDoc(lobbyRef)

          while(lobbySnap.exists()){
            code = utils.generateCode()
            lobbyRef = doc(gamesRef, code)
            lobbySnap = await getDoc(lobbyRef)
          }

          console.log("Available code found: ", code)

          await setDoc(doc(gamesRef, code), {
            fixedColors: this.newGameDialog.fixedColors,
            numPlayers: 0,
            cells: [],
            currentPlayer: null,
            players: [],
            state: 0,
            winner: null,
            code: code,
            createdBy: auth.currentUser.uid,
            createdAt: new Date(),
            updatedAt: new Date(),
            maxPlayers: this.getMaxPlayers,
            chat: [{user: null, uid: "SERVER-CREATEGAME", timestamp: new Date(), value: `${auth.currentUser.displayName} created a lobby.`}]
          });

          await navigator.clipboard.writeText(`Join the N-Tac! game @ ${window.location.origin}/online/play/${code} or use code: ${code}`);
          this.snack({text: "Invite link copied to clipboard!", icon: "mdi-account-multiple-plus"})

          await this.$router.push(`/${this.getSessionType}/play/${code}`);
        }
      }
      catch(e)
      {
        console.error(e)
      }
    },
    openJoinGameDialog(){
      this.joinGameDialog.isOpen=true
    },
    async joinGame(){
      try{
        if(this.joinGameDialog.userName.length>20) return;

        if(this.joinGameDialog.userName!==auth.currentUser?.displayName) {
          await updateProfile(auth.currentUser, {
            displayName: this.joinGameDialog.userName
          });
        }

        await this.$router.push(`/${this.getSessionType}/play/${this.joinGameDialog.lobbyCode}`);
      }
      catch(e)
      {
        console.error(e)
      }
    }
  }
};
</script>
