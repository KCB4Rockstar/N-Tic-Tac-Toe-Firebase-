<template>
  <span>
    <v-row>
      <v-navigation-drawer>
        <v-list lines="two">
          <v-list-subheader inset>Players</v-list-subheader>
          <span v-if="getSessionType==='online'">
            <v-list-item class="text-center" v-if="game.players.length<=0" :subtitle="`No players joined. Need ${players} players.`"/>
            <v-list-item class="text-center" v-if="game.players.length<players" :subtitle="`Waiting for ${players-game.players.length} more ${(players-game.players.length)===1?'player':'players'}.`"/>
          </span>
          <span v-else>
            <v-list-item class="text-center" :subtitle="`Click Begin Game to load the players.`"/>
          </span>
          <v-list-item :style="`${(game.currentPlayer && game.currentPlayer!==player.id)?'filter: blur(2px);':((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?getPlayerStyle(player):''} `" v-for="(player, i) of game.players" :key="i">
            <template v-slot:title>
              <span class="playerTitle" :style="`${((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?'text-shadow: 0px 0px 10px white;':''} font-size: 24px;`">{{player.name}}</span>
            </template>
            <template v-slot:subtitle>
              <span style="font-size: 18px;"><span class="text-green">{{player.wins}}</span> / <span class="text-blue">{{player.draws}}</span> / <span class="text-red">{{player.losses}}</span></span>
            </template>
            <template v-slot:prepend>
              <v-avatar :style="`${(game.currentPlayer && game.currentPlayer!==player.id)?'':((game.currentPlayer && game.currentPlayer===player.id) || (game.winner && game.winner.id===player.id))?getPlayerAvatarStyle(player):''}`" class="playerAvatar" :color="player.color">
                <span style="font-size: 28px;" class="outlineBlackWhite">{{player.symbol}}</span>
              </v-avatar>
            </template>
            <template v-slot:append>
              <v-icon
                v-if="game.winner && game.winner.id===player.id"
                color="yellow"
                icon="mdi-star"
                class="outlineGrey"
                size="large"
              />
              <!--            <v-icon-->
              <!--              v-if="!game.winner && game.currentPlayer===player.id"-->
              <!--              color="#00FF13FF"-->
              <!--              size="small"-->
              <!--              icon="mdi-circle"-->
              <!--            />-->
            </template>
          </v-list-item>
        </v-list>
      </v-navigation-drawer>
      <v-col class="d-flex flex-row justify-space-around">
        <v-card class="noSelect" width="60vh" elevation="10">
          <v-card-title style="z-index: 200;">{{boardTitle}}</v-card-title>
          <v-card-text>
            <div :style="`display: grid; grid-template-columns: ${colStyle}; grid-gap: 5px;`">
              <div @click="cellClicked(cell)" :class="`cell ${cell.additionalClasses}`" :style="`background: ${cell.color}`" v-for="(cell, i) of cells" :key="i">
                <span :style="`font-size: ${cellFontSize}`" class="d-flex flex-row justify-space-evenly fill-height align-center outlineGrey" v-if="game.state!==0 && cell.value">{{cell.value}}</span>
              </div>
            </div>
            <div class="pt-5">
              <v-btn v-if="game.state===0" @click="beginGame(false)" size="large" block color="primary">Begin Game</v-btn>
              <v-btn v-else @click="restartGame" size="large" block color="primary">Restart Game</v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <div>
          <p class="text-center" v-if="isMobile">Swipe from the left to View Players</p>
        </div>
      </v-col>
    </v-row>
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
  filter: brightness(15%);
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
export default {
  data: () => ({
    utils: utils,

    defaultColor: '#444',

    isMobile: false,
    players: 2,
    cells: [],
    colStyle: '1fr ',
    cellFontSize: '1fr',
    cellUnit: 5,

    boardTitle: "Waiting for the game to start...",

    game: {
      currentPlayer: null,
      players: [],
      state: 0, //0=not started, 1=started, 2=game over
      winner: null
    }
  }),
  computed: {
    ...mapGetters(["getSessionType", "getPlayers"])
  },
  created(){
    if(this.getSessionType==='offline'){
      this.players = this.getPlayers;
    }
    this.setTitle(` - Offline`)
  },
  mounted() {
    this.isMobile = utils.isMobile();

    this.calcCells()
  },
  methods: {
    ...mapMutations(["snack", "setTitle"]),
    getCellColor(value){
      let p = this.game.players.find(x => x.symbol===value);
      if(!p) return '#ddd'
      return p.color;
    },
    getPlayerStyle(p){
      return `box-shadow: 0px 1px 8px ${p.color}, 0px -1px 8px ${p.color};`
    },
    getPlayerAvatarStyle(p){
      return `border: 1px solid ${p.color}; box-shadow: 0 0 15px 0 ${p.color};`
    },

    calcCells(){
      //if(!this.players) return;

      this.cells = [];
      this.players = parseInt(this.players)

      let cols = this.players+1;

      let str = '';
      for(let i=0; i<cols; i++){
        str+=`1fr `
      }

      this.colStyle = str;

      let numCells = (cols)*(cols);

      let arr = [];
      for(let i=0; i<numCells; i++){
        arr.push({loc: i, value: 0, color: this.defaultColor, additionalClasses: ''})
      }

      this.cells = arr;

      this.getCellFontSize();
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
      return !(n<0 || n>=this.cells.length);
    },

    cellClicked(cell){
      if(this.game.state===0){
        throw "You must start the game first.";
      }
      if(this.game.state===2){
        throw "The game is over.";
      }
      if(cell.value!==0){
        throw "Please choose an empty block."
      }

      let p = this.getCurrentPlayer();

      cell.value = p.symbol;
      cell.color = p.color;

      this.checkGameState();

      if(this.game.state===1){
        this.nextTurn();
      }
    },
    nextTurn(){
      if(this.game.state!==1) throw "The game must be running."

      let i = this.game.players.findIndex(x => x.id===this.game.currentPlayer);
      if(i<0) throw "Could not find player.";

      i++;
      if(i>=this.game.players.length) i=0;

      this.game.currentPlayer = this.game.players[i].id;

      this.boardTitle = `${this.players} Players! (${this.getCurrentPlayer().name} is currently playing)`
    },
    checkGameState(){
      let emptyCell = false;

      for(let i=0; i<this.cells.length; i++){
        let cell = this.cells[i]
        let cellCol = cell.loc%(this.players+1);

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
          ((this.isValidCell(i-1) && this.cells[i-1].value===cell.value) && (this.isValidCell(i+1) && this.cells[i+1].value===cell.value) && (this.cells[i-1].loc%(this.players+1)===cellCol-1 && this.cells[i+1].loc%(this.players+1)===cellCol+1)) ||
          ((this.isValidCell(i-(this.game.players.length)) && this.cells[i-(this.game.players.length)].value===cell.value) && (this.isValidCell(i+(this.game.players.length)) && this.cells[i+(this.game.players.length)].value===cell.value) && (this.cells[i-(this.game.players.length)].loc%(this.players+1)===cellCol+1 && this.cells[i+(this.game.players.length)].loc%(this.players+1)===cellCol-1)) ||
          ((this.isValidCell(i-(this.game.players.length+1)) && this.cells[i-(this.game.players.length+1)].value===cell.value) && (this.isValidCell(i+(this.game.players.length+1)) && this.cells[i+(this.game.players.length+1)].value===cell.value) && (this.cells[i-(this.game.players.length+1)].loc%(this.players+1)===cellCol && this.cells[i+(this.game.players.length+1)].loc%(this.players+1)===cellCol)) ||
          ((this.isValidCell(i-(this.game.players.length+2)) && this.cells[i-(this.game.players.length+2)].value===cell.value) && (this.isValidCell(i+(this.game.players.length+2)) && this.cells[i+(this.game.players.length+2)].value===cell.value) && (this.cells[i-(this.game.players.length+2)].loc%(this.players+1)===cellCol-1 && this.cells[i+(this.game.players.length+2)].loc%(this.players+1)===cellCol+1))
        ){
          let winningCells = [this.cells[i]];

          if((this.isValidCell(i-1) && this.cells[i-1].value===cell.value) && (this.isValidCell(i+1) && this.cells[i+1].value===cell.value) && (this.cells[i-1].loc%(this.players+1)===cellCol-1 && this.cells[i+1].loc%(this.players+1)===cellCol+1)){
            winningCells.push(this.cells[i-1], this.cells[i+1]);
          }
          if((this.isValidCell(i-(this.game.players.length)) && this.cells[i-(this.game.players.length)].value===cell.value) && (this.isValidCell(i+(this.game.players.length)) && this.cells[i+(this.game.players.length)].value===cell.value) && (this.cells[i-(this.game.players.length)].loc%(this.players+1)===cellCol+1 && this.cells[i+(this.game.players.length)].loc%(this.players+1)===cellCol-1)){
            winningCells.push(this.cells[i-(this.game.players.length)], this.cells[i+(this.game.players.length)]);
          }
          if((this.isValidCell(i-(this.game.players.length+1)) && this.cells[i-(this.game.players.length+1)].value===cell.value) && (this.isValidCell(i+(this.game.players.length+1)) && this.cells[i+(this.game.players.length+1)].value===cell.value) && (this.cells[i-(this.game.players.length+1)].loc%(this.players+1)===cellCol && this.cells[i+(this.game.players.length+1)].loc%(this.players+1)===cellCol)){
            winningCells.push(this.cells[i-(this.game.players.length+1)], this.cells[i+(this.game.players.length+1)]);
          }
          if((this.isValidCell(i-(this.game.players.length+2)) && this.cells[i-(this.game.players.length+2)].value===cell.value) && (this.isValidCell(i+(this.game.players.length+2)) && this.cells[i+(this.game.players.length+2)].value===cell.value) && (this.cells[i-(this.game.players.length+2)].loc%(this.players+1)===cellCol-1 && this.cells[i+(this.game.players.length+2)].loc%(this.players+1)===cellCol+1)){
            winningCells.push(this.cells[i-(this.game.players.length+2)], this.cells[i+(this.game.players.length+2)]);
          }

          let p = this.game.players.find(x => x.symbol===cell.value);
          if(!p) throw "Missing player";

          this.gameOver(p, winningCells);
          return;
        }
      }

      if(!emptyCell){
        this.gameOver();
      }
    },
    beginGame(restarted){
      document.title="Game Started!"
      this.snack({text: "Game Started!", color: "primary", icon: "mdi-axe-battle"})

      if(!restarted){
        let pls = [];
        for(let i=1; i<=this.players; i++){
          pls.push({id: i, name: "Player "+i, symbol: i, color: utils.generateRandomHexColor(), wins: 0, losses: 0, draws: 0})
        }

        this.game.players = pls;
      }

      this.game.currentPlayer = this.game.players[0].id;
      this.game.state = 1;
      this.game.winner = null;

      this.boardTitle = `${this.players} Players! (${this.getCurrentPlayer().name} is currently playing)`

      this.getCellFontSize();
    },
    gameOver(winner, winningCells=[]){
      document.title="Game Over!"

      this.game.state = 2;
      this.game.currentPlayer = null;

      if(winner){
        this.boardTitle = `Game Over - ${winner.name} is the winner!`
        this.snack({text: `${winner.name} is the winner!`, color: "#ffea00", textColor: "black", icon: "mdi-party-popper"})

        this.game.winner = winner;
        winner.wins++;
      }
      else{
        this.boardTitle = `Game Over. The game ended in a draw!`
        this.snack({text: `The game ended in a draw!`, color: "warning", icon: "mdi-chemical-weapon"})
      }

      for(let cell of this.cells){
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

      for(let p of this.game.players.filter(x => x.id!==winner?.id)){
        if(winner) p.losses++;
        else p.draws++;
      }
    },
    restartGame(){
      if(this.game.state!==2 && !confirm("This game is currently in progress. Are you sure you want to restart?")) return;

      this.calcCells();
      this.beginGame(true)
    }
  }
};
</script>
