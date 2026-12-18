<template>
  <span class="d-block fill-height" :style="`${!getDarkMode?'background: #aaa':''}`">
    <v-row v-if="loading" class="fill-height">
      <v-col class="d-flex flex-row justify-center align-center">
        <v-progress-circular color="primary" indeterminate size="x-large"/>
      </v-col>
    </v-row>
    <span>
      <v-row v-if="game && !failedToFind && !loading">
<!--        Player List-->
        <v-navigation-drawer :style="`${!getDarkMode?'background: #eee':''}`">
          <div style="display: flex; flex-flow: column; height: 100%">
            <div style="flex: 0 1 auto;">
              <span>
                <v-card class="ma-2" variant="flat" color="info" @click="copyInviteLink">
                  <v-card-title class="d-flex flex-row align-center justify-space-around">
                    <span>{{game.code}}</span>
                    <v-icon>mdi-content-copy</v-icon>
                  </v-card-title>
                  <v-card-subtitle>Click to copy Invite</v-card-subtitle>
                </v-card>
              </span>
              <span v-if="!auth.currentUser?.displayName">
                <v-card :disabled="game.state!==0" class="ma-2" variant="flat" color="warning" @click="openJoinGameDialog">
                  <v-card-title class="d-flex flex-row align-center justify-space-around">
                    <span>Join Game</span>
                  </v-card-title>
                  <v-card-subtitle v-if="game.state!==0">You cannot join while a game is in progress.</v-card-subtitle>
                </v-card>
              </span>
              <span style="font-size: 12px;" class="d-flex flex-row justify-center">Players ({{game.numPlayers}}/{{game.maxPlayers}}) - {{auth.currentUser.displayName || "SPECTATOR"}}</span>
              <span v-if="getSessionType==='online'">
                <v-list-item class="text-center" v-if="game.players.length<2" :subtitle="`You need at least 2 players to begin.`"/>
              </span>
              <span v-else>
                <v-list-item v-if="game.numPlayers>=2" class="text-center" :subtitle="`Click Begin Game to load the players.`"/>
                <v-list-item v-else class="text-center" :subtitle="`You need at least 2 players to start the game.`"/>
              </span>
            </div>
            <div class="customScroll" style="overflow-y: auto; flex: 1 1 auto; height: 100%; padding-top: 20px;" >
              <span class="d-flex flex-row my-1" :style="`${(game.currentPlayer && game.currentPlayer!==player.id)?'':((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?getPlayerStyle(player):''}`" v-for="(player, i) of game.players" :key="i">
                <span class="d-flex flex-column justify-center">
                  <v-avatar :style="`${(game.currentPlayer && game.currentPlayer!==player.id)?'':((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?getPlayerAvatarStyle(player):''}`" class="playerAvatar ma-2" :color="player.color">
                    <span style="font-size: 28px;" class="outlineBlackWhite">{{player.symbol}}</span>
                  </v-avatar>
                  <span class="d-flex flex-row align-center justify-center">
                    <v-icon
                      v-if="game.winner && game.winner.id===player.id"
                      color="yellow"
                      icon="mdi-star"
                    />
                  </span>
                </span>
                <span>
                  <span>
                    <span class="playerTitle" :style="`${((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?'text-shadow: 0px 0px 10px white;':''} overflow-wrap: anywhere; font-size: 20px;`">
                      <v-icon
                        v-if="game.createdBy===player.id"
                        color="info"
                        icon="mdi-account"
                        size="x-small"
                      />
                      {{player.name}}
                    </span>
                  </span>
                  <span class="d-flex flex-row">
                    <span style="font-size: 18px;"><span class="text-green">{{player.wins}}</span> / <span class="text-blue">{{player.draws}}</span> / <span class="text-red">{{player.losses}}</span></span>
                  </span>
                </span>
              </span>
            </div>
            <span style="flex: 0 1 auto; border-top: 2px solid #eee" class="d-flex flex-column align-center">
              <span v-if="auth.currentUser.uid===this.game.createdBy" class="d-flex flex-row justify-space-around py-5">
                <v-btn @click="generateNewColors" color="primary">Randomize Colors</v-btn>
              </span>
              <span style="border-top: 1px solid #ccc" class="d-flex flex-column w-100 py-2">
                <h5 class="text-center">About</h5>
                <span class="text-center">Made by: <b>fella_guy</b></span>
                <span class="text-center" style="font-size: 12px;">Report bugs on Discord: fella_guy#2236</span>
              </span>
            </span>
          </div>
        </v-navigation-drawer>

<!--        Chat-->
        <v-navigation-drawer location="right" width="300" :style="`${!getDarkMode?'background: #eee':''}`">
          <div style="display: flex; flex-flow: column; height: 100%">
            <div style="flex: 0 1 auto;" class="d-flex flex-row justify-center">
              <h3>Chat</h3>
            </div>
            <div class="customScroll" style="overflow-y: auto; flex: 1 1 auto; width: 100%; height: 100%;" id="chatContainer">
              <span v-for="(msg, i) of game.chat" :key="i" class="d-flex flex-column px-3">
                <span class="my-1 d-flex flex-row justify-center" v-if="msg.uid && msg.uid.startsWith('SERVER')" style="font-size: 12px; font-style: italic; text-align: center;">{{msg.value}}</span>
                <span v-else-if="msg.uid===auth.currentUser.uid">
                  <v-card :color="getDarkMode?'info':'light-blue-darken-3'" class="my-1" :variant="getDarkMode?'tonal':'elevated'" style="border-radius: 15px; border-top-right-radius: 0; float: right; font-size: 14px; max-width: 95%; height: auto">
                    <div class="px-2 py-1">
<!--                      <b>{{msg.user}}</b>-->
                      <p>{{msg.value}}</p>
                    </div>
                  </v-card>
                </span>
                <span v-else>
                  <v-card class="my-1" :color="getDarkMode?'secondary':'white'" :variant="getDarkMode?'tonal':'elevated'" style="border-radius: 15px; border-top-left-radius: 0; float: left; max-width: 95%; height: auto">
                    <div class="px-2 py-1">
                      <b>{{msg.user}}</b>
                      <p>{{msg.value}}</p>
                    </div>
                  </v-card>
                </span>
              </span>
            </div>
            <div style="flex: 0 1 auto;" class="d-flex flex-column">
              <span class="d-flex flex-row justify-space-between pr-5">
                <v-text-field counter="100" @keydown.enter="sendMessage" :rules="textRulesLength" label="Send Message" density="comfortable" class="mr-1 hide-text-scroll" variant="outlined" v-model="chatBox"/>
<!--                <span class="d-flex flex-column mt-5">-->
<!--                  <v-btn class="my-1 mr-1" @click="scrollToBottom" size="small" fab color="grey" icon="mdi-arrow-collapse-down"/>-->
<!--                  <v-btn class="my-1 mr-1" :disabled="!chatBox || chatBox.trim().length===0 || chatBox.trim().length>100" @click="sendMessage" size="small" fab color="primary" icon="mdi-send"/>-->
<!--                </span>-->
              </span>
            </div>
          </div>
        </v-navigation-drawer>

<!--        Main Area/Board-->
        <v-col class="d-flex flex-row justify-space-around">
          <v-card class="noSelect" width="60vh" elevation="10">
            <v-card-title style="z-index: 200;">{{boardTitle}}</v-card-title>
            <v-card-text>
              <div :style="`display: grid; grid-template-columns: ${colStyle}; grid-gap: 5px;`">
                <div @click="cellClicked(cell)" :class="`cell ${cell.additionalClasses}`" :style="`background: ${cell.color}`" v-for="(cell, i) of game.cells" :key="i">
                  <span :style="`font-size: ${cellFontSize}`" class="d-flex flex-row justify-space-evenly fill-height align-center outlineGrey" v-if="game.state!==0 && cell.value">{{cell.value}}</span>
                </div>
              </div>
              <div v-if="game.createdBy===auth.currentUser.uid" class="pt-5">
                <v-btn :disabled="game.numPlayers<2" v-if="game.state===0" @click="beginGame" size="large" block color="primary">Begin Game</v-btn>
                <v-btn v-else @click="restartGame" size="large" block color="primary">Restart Game</v-btn>
              </div>
              <div v-else class="pt-5">
                <v-btn disabled v-if="game.state===0" size="large" block color="primary">Waiting for host...</v-btn>
                <v-btn disabled v-else-if="game.state===2" size="large" block color="primary">Game Over</v-btn>
                <v-btn disabled v-else size="large" block color="primary">Game in progress...</v-btn>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-row v-if="game && !failedToFind && !loading">
        <v-col>
          <div>
            <p class="text-center pa-4" v-if="isMobile">Swipe from the left to<br>View Players and Invite Code</p>
            <p class="text-center pa-4" v-if="isMobile">Swipe from the right to View Chat</p>
          </div>
        </v-col>
      </v-row>

      <v-row v-if="failedToFind">
        <v-col class="d-flex flex-column align-center">
          <v-card>
            <v-card-title>Lobby Not Found</v-card-title>
            <v-card-text>
              <span>The game you are seeking does not exist.</span>
            </v-card-text>
            <v-card-actions>
              <v-btn color="warning" @click="$router.push(`/online`)">Return to Home</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </span>

    <v-dialog persistent v-model="joinGameDialog.isOpen" width="600">
      <v-card>
        <v-card-title>Join Game</v-card-title>
        <v-card-text>
          <v-text-field v-model="joinGameDialog.userName" :rules="nameRulesLength" counter label="Username"/>
        </v-card-text>
        <v-card-actions>
          <v-btn :disabled="!joinGameDialog.userName || joinGameDialog.userName.length>20" color="success" @click="joinGame">Join</v-btn>
          <v-btn color="warning" @click="closeJoinGameDialog('spectate')">Spectate</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </span>
</template>
<style>
.cell{
  color: white;
  aspect-ratio: 1;
  cursor: pointer;
}
.cell:hover{
  border: 1px solid #ddd;
}
.darkenCell75{
  filter: brightness(60%);
  border: none !important;
}
.darkenCell25{
  filter: brightness(20%);
  border: none !important;
}
.highlightCell{
  border: 0px solid #ffea00 !important;
  z-index: 100;
  animation: pulse 1s ease-in-out infinite alternate;
}

@keyframes pulse {
  from {box-shadow: 0 0 5px 0 #ffea00; border: 0px solid #ffea00;}
  to {box-shadow: 0 0 20px 0 #ffea00; border: 1px solid #ffea00;}
}
</style>

<script>
import utils from "../../plugins/utils";
import "@/assets/global.css"
import {mapGetters, mapMutations} from "vuex";
import {collection, doc, getDoc, onSnapshot, updateDoc, arrayUnion, increment} from "firebase/firestore";
import {db, auth} from "@/plugins/firebase";
import {onAuthStateChanged, updateProfile} from "firebase/auth";

export default {
  data: () => ({
    utils: utils,
    auth: auth,

    defaultColor: '#444',

    loading: true,
    failedToFind: false,

    isMobile: false,
    colStyle: '1fr ',
    cellFontSize: '1fr',
    cellUnit: 5,

    boardTitle: "",

    textRulesLength: [
      value => {
        return (value.length<=100 || "Message exceeds limit. (100)")
      }
    ],
    nameRulesLength: [
      value => {
        return (value.length<=20 || "Name exceeds limit. (20)")
      }
    ],

    game: null,
    subscription: null,

    gamesRef: null,

    chatBox: "",
    chatBoxLoading: false,

    joinGameDialog: {
      isOpen: false,
      userName: ''
    }
  }),
  async created(){
    this.loading = true;

    let code = this.$route.params.code.toUpperCase();
    this.setTitle(` - Online`)

    this.gamesRef = collection(db, "games");
    let lobbyRef = doc(this.gamesRef, code)
    let lobbySnap = await getDoc(lobbyRef)

    if(!lobbySnap.exists()){
      this.failedToFind = true;
      this.loading = false
      throw "The game you are seeking does not exist."
    }

    let gameData = lobbySnap.data()
    this.game = gameData;

    onAuthStateChanged(auth, (async (user) => {
      if(!gameData) return;
      if(user && user.displayName){
        if(gameData.state===0){
          if(!gameData.numPlayers || gameData.players.length===0){ //new game. assume current user as host
            //immediately set current user as host
            gameData.symbol = 1;
            gameData.numPlayers++;

            this.calcCells(gameData)

            await updateDoc(doc(this.gamesRef, gameData.code), {
              ...gameData,
              players: arrayUnion({id: user.uid, symbol: gameData.symbol, name: user.displayName, color: utils.generateRandomHexColor(), wins: 0, losses: 0, draws: 0}),
              numPlayers: increment(1),
              chat: arrayUnion({user: null, uid: "SERVER-JOIN", timestamp: new Date(), value: `${user.displayName} joined the lobby.`})
            })
          }
          else if(!gameData.players.find(x => x.id===user.uid) && gameData.state===0 && gameData.numPlayers<gameData.maxPlayers){ //playing joining since game has not started yet
            gameData.symbol++;
            gameData.numPlayers++;

            this.calcCells(gameData)

            await updateDoc(doc(this.gamesRef, gameData.code), {
              ...gameData,
              symbol: increment(1),
              players: arrayUnion({id: user.uid, symbol: gameData.symbol, name: user.displayName, color: utils.generateRandomHexColor(), wins: 0, losses: 0, draws: 0}),
              numPlayers: increment(1),
              chat: arrayUnion({user: null, uid: "SERVER-JOIN", timestamp: new Date(), value: `${user.displayName} joined the lobby.`})
            });
          }
        }
        else if(!gameData.players.find(x => x.id===user.uid)){
          this.snack({text: "The game is currently in progress.", color: "error", icon: "mdi-alert"})
          return;
        }
      }
      else{
        if(!gameData.players.find(x => x.id===auth.currentUser.uid) && gameData.numPlayers>=gameData.maxPlayers){
          this.snack({text: "This lobby is full.", color: "error", icon: "mdi-alert"})
          return;
        }

        this.openJoinGameDialog();
      }

    }));

    this.renderGame()

    this.loading = false;
  },
  mounted() {
    this.isMobile = utils.isMobile();

    onAuthStateChanged(auth, (user) => {
      if (!user) throw "You must be authenticated to join this game."
      this.loading = false;
    });

    let code = this.$route.params.code.toUpperCase();

    //online game state changes so made ui and sound changes here accordingly
    this.subscription = onSnapshot(doc(this.gamesRef, code), async (doc) => {
      let gameData = doc.data();

      let oldLength = this.game?.chat?.length || 99999;

      if(this.game){
        if(this.game.currentPlayer!==auth.currentUser.uid && gameData.currentPlayer===auth.currentUser.uid){ //now changed to the player's turn
          await utils.playAudio("alert")
        }

        if(this.game.state===1 && gameData.state===2){ //a game just finished
          document.title="Game Over!"

          if(gameData.winner && gameData.winner.id === auth.currentUser.uid){ //finished with a winner
            this.snack({text: `${gameData.winner.name} is the winner!`, color: "#ffea00", textColor: "black", icon: "mdi-party-popper"})
            await utils.playAudio("win");
          }
          else{ //finished with a draw
            this.snack({text: `The game ended in a draw!`, color: "warning", icon: "mdi-chemical-weapon"})
            await utils.playAudio("draw");
          }
        }

        if(this.game.state!==1 && gameData.state===1){ //a game just started
          document.title="Game Started!"
          this.snack({text: "Game Started!", color: "primary", icon: "mdi-axe-battle"})
          await utils.playAudio("ui");
        }

        if(this.game.players.length>gameData.players.length){ //a player just left
          await utils.playAudio("leave");
        }

        if(this.game.players.length<gameData.players.length){ //a player just joined
          await utils.playAudio("ding2");
        }
      }

      this.game = gameData;

      this.renderGame();
      this.scrollToBottom();

      if(oldLength<gameData?.chat?.length){ //new message
        this.scrollToBottom();
        let lastId = gameData.chat[gameData.chat.length-1].uid;
        if(!(utils.excludedServerSounds.includes(lastId) && gameData.createdBy===auth.currentUser.uid) && lastId!==auth.currentUser.uid){
          await utils.playAudio("msg");
        }
      }
    });
  },
  computed: {
    ...mapGetters(["getSessionType", "getMaxPlayers", "allowSound", "getDarkMode"])
  },
  methods: {
    ...mapMutations(["snack", "setTitle"]),
    getCellColor(value){
      let p = this.game.players.find(x => x.symbol===value);
      if(!p) return '#ddd'
      return p.color;
    },
    getPlayerStyle(p){
      return `box-shadow: 0px 1px 8px ${p.color}, 0px -1px 8px ${p.color}; ${this.getDarkMode?'background: #ddd; color: black;':'background: #222; color: white;'}`
    },
    getPlayerAvatarStyle(p){
      return `border: 1px solid ${p.color}; box-shadow: 0 0 15px 0 ${p.color};`
    },
    async updateGame(obj={}){
      await updateDoc(doc(this.gamesRef, this.game.code), {
        ...this.game,
        ...obj,
        updatedAt: new Date
      })
    },
    renderGame(){
      if(!this.game) return;

      let cols = this.game.numPlayers+1;
      let str = '';
      for(let i=0; i<cols; i++){
        str+=`1fr `
      }
      this.colStyle = str;

      this.getCellFontSize();

      if(this.game.state===0){
        this.boardTitle = `Waiting for the game to start...`
      }
      else if(this.game.state===1){
        this.boardTitle = `${this.game.numPlayers} Players! (${this.getCurrentPlayer().name} is currently playing)`
      }
      else if(this.game.state===2){
        if(this.game.winner){
          this.boardTitle = `Game Over - ${this.game.winner.name} is the winner!`
        }
        else{
          this.boardTitle = `Game Over. The game ended in a draw!`
        }
      }
    },
    calcCells(game){
      if(!game) return;

      game.cells = [];
      let cols = game.numPlayers+1;
      let numCells = (cols)*(cols);

      let arr = [];
      for(let i=0; i<numCells; i++){
        arr.push({loc: i, value: 0, color: this.defaultColor, additionalClasses: ''})
      }

      game.cells = arr;
    },
    getCellFontSize(){
      let cells = document.getElementsByClassName("cell");
      if(cells.length===0){
        return;

      }

      let dims = utils.getElementDimensions(cells[0]);

      this.cellFontSize = parseInt(dims.width*(((100/this.cellUnit)*(this.cellUnit-2))/100))+'px'
    },
    getCurrentPlayer(){
      let p = this.game.players.find(x => x.id===this.game.currentPlayer);
      if(!p) throw "Could not find player.";
      return p;
    },
    isValidCell(n){
      return !(n<0 || n>=this.game.cells.length);
    },

    async cellClicked(cell){
      if(this.game.state===0){
        throw "The game has not been started yet.";
      }
      if(this.game.state===2){
        throw "The game is over.";
      }
      if(this.game.currentPlayer!==auth.currentUser.uid){
        throw "It is not your turn.";
      }
      if(cell.value!==0){
        throw "Please choose an empty block."
      }

      let p = this.getCurrentPlayer();

      cell.value = p.symbol;
      cell.color = p.color;

      let ongoing = await this.checkGameState()
      if(ongoing){
        await this.nextTurn();
      }
    },
    async nextTurn(){
      if(this.game.state!==1) throw "The game must be running."

      let i = this.game.players.findIndex(x => x.id===this.game.currentPlayer);
      if(i<0) throw "Could not find player.";

      i++;
      if(i>=this.game.players.length) i=0;

      this.game.currentPlayer = this.game.players[i].id;

      await this.updateGame()
    },
    async checkGameState(){
      let emptyCell = false;

      for(let i=0; i<this.game.cells.length; i++){
        let cell = this.game.cells[i]
        let cellCol = cell.loc%(this.game.numPlayers+1);

        if(cell.value===0){
          emptyCell = true;
          continue;
        }

        //Winning Conditions
        //n, n-1, n+1 [Cols: cellCol, cellCol-1, cellCol+1]
        //n, n-(players), n+(players) [Cols: cellCol, cellCol+1, cellCol-1]
        //n, n-(players+1), n+(players+1) [Cols: cellCol, cellCol, cellCol]
        //n, n-(players+2), n+(players+2) [Cols: cellCol, cellCol-1, cellCol+1]

        if(
          ((this.isValidCell(i-1) && this.game.cells[i-1].value===cell.value) && (this.isValidCell(i+1) && this.game.cells[i+1].value===cell.value) && (this.game.cells[i-1].loc%(this.game.numPlayers+1)===cellCol-1 && this.game.cells[i+1].loc%(this.game.numPlayers+1)===cellCol+1)) ||
          ((this.isValidCell(i-(this.game.numPlayers)) && this.game.cells[i-(this.game.numPlayers)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers)) && this.game.cells[i+(this.game.numPlayers)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers)].loc%(this.game.numPlayers+1)===cellCol+1 && this.game.cells[i+(this.game.numPlayers)].loc%(this.game.numPlayers+1)===cellCol-1)) ||
          ((this.isValidCell(i-(this.game.numPlayers+1)) && this.game.cells[i-(this.game.numPlayers+1)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers+1)) && this.game.cells[i+(this.game.numPlayers+1)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers+1)].loc%(this.game.numPlayers+1)===cellCol && this.game.cells[i+(this.game.numPlayers+1)].loc%(this.game.numPlayers+1)===cellCol)) ||
          ((this.isValidCell(i-(this.game.numPlayers+2)) && this.game.cells[i-(this.game.numPlayers+2)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers+2)) && this.game.cells[i+(this.game.numPlayers+2)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers+2)].loc%(this.game.numPlayers+1)===cellCol-1 && this.game.cells[i+(this.game.numPlayers+2)].loc%(this.game.numPlayers+1)===cellCol+1))
        ){
          let winningCells = [this.game.cells[i]];

          if((this.isValidCell(i-1) && this.game.cells[i-1].value===cell.value) && (this.isValidCell(i+1) && this.game.cells[i+1].value===cell.value) && (this.game.cells[i-1].loc%(this.game.numPlayers+1)===cellCol-1 && this.game.cells[i+1].loc%(this.game.numPlayers+1)===cellCol+1)){
            winningCells.push(this.game.cells[i-1], this.game.cells[i+1]);
          }
          if((this.isValidCell(i-(this.game.numPlayers)) && this.game.cells[i-(this.game.numPlayers)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers)) && this.game.cells[i+(this.game.numPlayers)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers)].loc%(this.game.numPlayers+1)===cellCol+1 && this.game.cells[i+(this.game.numPlayers)].loc%(this.game.numPlayers+1)===cellCol-1)){
            winningCells.push(this.game.cells[i-(this.game.numPlayers)], this.game.cells[i+(this.game.numPlayers)]);
          }
          if((this.isValidCell(i-(this.game.numPlayers+1)) && this.game.cells[i-(this.game.numPlayers+1)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers+1)) && this.game.cells[i+(this.game.numPlayers+1)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers+1)].loc%(this.game.numPlayers+1)===cellCol && this.game.cells[i+(this.game.numPlayers+1)].loc%(this.game.numPlayers+1)===cellCol)){
            winningCells.push(this.game.cells[i-(this.game.numPlayers+1)], this.game.cells[i+(this.game.numPlayers+1)]);
          }
          if((this.isValidCell(i-(this.game.numPlayers+2)) && this.game.cells[i-(this.game.numPlayers+2)].value===cell.value) && (this.isValidCell(i+(this.game.numPlayers+2)) && this.game.cells[i+(this.game.numPlayers+2)].value===cell.value) && (this.game.cells[i-(this.game.numPlayers+2)].loc%(this.game.numPlayers+1)===cellCol-1 && this.game.cells[i+(this.game.numPlayers+2)].loc%(this.game.numPlayers+1)===cellCol+1)){
            winningCells.push(this.game.cells[i-(this.game.numPlayers+2)], this.game.cells[i+(this.game.numPlayers+2)]);
          }

          let p = this.game.players.find(x => x.symbol===cell.value);
          if(!p) throw "Missing player";

          await this.gameOver(p, winningCells);
          return false;
        }
      }

      if(!emptyCell){
        await this.gameOver();
        return false
      }

      return true
    },
    async beginGame(){
      let currPlayer = Math.floor(Math.random() * this.game.players.length);

      await this.updateGame({
        state: 1,
        winner: null,
        currentPlayer: this.game.players[currPlayer].id,
        chat: arrayUnion({user: null, uid: "SERVER-STARTGAME", timestamp: new Date(), value: `${auth.currentUser.displayName} started the game.`})
      });
    },
    async gameOver(winner=null, winningCells=[]){
      let gameData = {...this.game}

      if(winner){
        winner.wins++;
      }

      // if(winner && winner.id===auth.currentUser.uid){
      //   await utils.playAudio("win");
      // }
      // else{
      //   await utils.playAudio("draw");
      // }

      for(let cell of gameData.cells){
        if(winningCells.includes(cell)){
          cell.additionalClasses='highlightCell';
        }
        else if(winner && cell.value===winner.symbol){
          cell.additionalClasses='darkenCell75';
        }
        else{
          cell.additionalClasses='darkenCell25';
        }
      }

      for(let p of gameData.players.filter(x => x.id!==winner?.id)){
        if(winner) p.losses++;
        else p.draws++;
      }

      await this.updateGame({state: 2, currentPlayer: null, winner: winner?winner:null, cells: gameData.cells, players: gameData.players})
    },
    async restartGame(){
      if(this.game.state!==2 && !confirm("This game is currently in progress. Are you sure you want to restart?")) return;

      let gameData = {...this.game}

      this.calcCells(gameData);

      this.game = gameData;

      await updateDoc(doc(this.gamesRef, this.game.code), {
        ...gameData,
        currentPlayer: null,
        state: 0,
        chat: arrayUnion({user: null, uid: "SERVER-RESTARTGAME", timestamp: new Date(), value: `${auth.currentUser.displayName} ended the game.`})
      })
    },
    async sendMessage(){
      this.chatBoxLoading = true;
      if(!this.chatBox || this.chatBox.trim().length===0 ||this.chatBox.trim().length>100) return;

      await updateDoc(doc(this.gamesRef, this.game.code), {
        chat: arrayUnion({user: auth.currentUser.displayName, uid: auth.currentUser.uid, timestamp: new Date(), value: this.chatBox.trim()})
      })

      this.chatBox = "";
      this.chatBoxLoading = false;
    },
    async copyInviteLink(){
      await navigator.clipboard.writeText(`Join the N-Tac! game @ ${window.location.origin}/online/play/${this.game.code} or use code: ${this.game.code}`);
      this.snack({text: "Invite link copied to clipboard!", icon: "mdi-account-multiple-plus", color: "primary"})
    },
    scrollToBottom(){
      let el = document.getElementById("chatContainer");
      if(el) el.scrollTo(0, el.scrollHeight);
    },
    openJoinGameDialog(){
      this.joinGameDialog.isOpen=true
    },
    async closeJoinGameDialog(mode=''){
      this.joinGameDialog.isOpen=false
      this.joinGameDialog.userName=""

      if(mode==='spectate'){
        await updateDoc(doc(this.gamesRef, this.game.code), {
          chat: arrayUnion({user: null, uid: "SERVER-JOIN", timestamp: new Date(), value: `A spectator joined the lobby.`})
        })
        await utils.playAudio("ding");
      }
    },
    async joinGame(){
      if(this.joinGameDialog.userName.length>20) return;

      if(this.joinGameDialog.userName!==auth.currentUser?.displayName) {
        await updateProfile(auth.currentUser, {
          displayName: this.joinGameDialog.userName
        });
      }

      let gameData = {...this.game}

      if(!gameData.players.find(x => x.id===auth.currentUser.uid) && gameData.numPlayers>=gameData.maxPlayers){
        throw "This lobby is full."
      }

      gameData.symbol++;
      gameData.numPlayers++;

      this.calcCells(gameData)

      await updateDoc(doc(this.gamesRef, gameData.code), {
        ...gameData,
        symbol: increment(1),
        players: arrayUnion({id: auth.currentUser.uid, symbol: gameData.symbol, name: auth.currentUser.displayName, color: utils.generateRandomHexColor(), wins: 0, losses: 0, draws: 0}),
        numPlayers: increment(1),
        chat: arrayUnion({user: null, uid: "SERVER-JOIN", timestamp: new Date(), value: `${auth.currentUser.displayName} joined the lobby.`})
      })

      await this.closeJoinGameDialog();
    },
    async generateNewColors(){
      if(this.game.state!==0 && this.game.currentPlayer!==auth.currentUser.uid) throw "You can only randomize colors during your turn."

      let gameData = {...this.game}

      for(let player of gameData.players){
        let c = utils.generateRandomHexColor();
        player.color=c;
      }

      for(let cell of gameData.cells){
        let player = gameData.players.find(x => x.symbol===cell.value)
        if(!player) continue;
        cell.color = player.color;
      }

      await updateDoc(doc(this.gamesRef, gameData.code), {
        players: gameData.players,
        cells: gameData.cells
      })
    }
  }
};
</script>
