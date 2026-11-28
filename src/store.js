import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

// Browsers reject an audio context created during page load. Keep it lazy so
// the first pointer or keyboard interaction provides the autoplay permission.
let audioContext = null
if (typeof window !== 'undefined') {
  const initializeAudioContext = () => {
    if (audioContext === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (AudioContext) {
        audioContext = new AudioContext()
      }
    }
    if (audioContext !== null && audioContext.state === 'suspended') {
      audioContext.resume()
    }
  }
  window.addEventListener('pointerdown', initializeAudioContext, { once: true })
  window.addEventListener('keydown', initializeAudioContext, { once: true })
}

export default new Vuex.Store({
  state: {
    menuMusicInitialized: false,
    audioContext: null,
    socket: {
      connected: false,
      connecting: true
    },
    uid: -1,
    inGame: false,
    gameGrid: null
  },
  getters: {
    menuMusicInitialized (state) {
      return state.menuMusicInitialized
    },
    isConnecting (state) {
      return state.socket.connecting
    },
    isConnected (state) {
      return state.socket.connected
    },
    uid (state) {
      return state.uid
    },
    audioContext () {
      return audioContext
    },
    inGame (state) {
      return state.inGame
    },
    gameGrid (state) {
      return state.gameGrid
    }
  },
  mutations: {
    menuMusicInitialized (state) {
      state.menuMusicInitialized = true
    },
    connected (state, uid) {
      state.socket.connecting = false
      state.socket.connected = true
      state.uid = uid
      console.log(state.uid)
    },
    connectionFailed (state) {
      state.socket.connecting = false
      state.socket.connected = false
    },
    inGame (state, newInGameStatus) {
      state.inGame = newInGameStatus
    },
    gameGrid (state, gameGrid) {
      state.gameGrid = gameGrid
    }
  }
})
