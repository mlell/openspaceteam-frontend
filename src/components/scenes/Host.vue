<template>
  <div id="host" class="menu-pane">
    <div>
      <h1 class="space-font pacchiano">{{ $t('hostGame') }}</h1>
      <div id="host-form" class="separated-container" v-if="!loading">
         {{ $t('gameName') }}
        <input class="input-field fluid separated" :class="{ 'error shake-animation': error }" v-model="name">
        <push-button @click="changeGameType()" :class="{ green: pub, orange: !pub }">
          <span><icon :name="gameTypeIcon"></icon></span>
           {{ $t('gameType', { type: gameTypeReadable }) }}
        </push-button>
        <push-button bold @click="submit()">
          <span><icon name="gamepad"></icon></span>
           <span>{{ $t('createGame') }}</span>
        </push-button>
        <push-button @click="$router.push('/')">
          <span><icon name="chevron-left"></icon></span>
           <span>{{ $t('back') }}</span>
        </push-button>
      </div>
      <div v-else>
        <div>
          <icon name="circle-o-notch" spin scale="3"></icon>
        </div>
         {{ $t('creatingGame') }}
      </div>
    </div>
  </div>
</template>

<script>
  import { i18n } from '../../i18n'

  export default {
    data () {
      return {
        loading: false,
        name: '',
        pub: true,
        error: false
      }
    },
    methods: {
      submit () {
        if (this.name.length === 0) {
          this.error = true
        } else {
          this.error = false
          this.loading = true
          this.$io.emit('create_game', {
            name: this.name,
            'public': this.pub,
            locale: i18n.locale
          })
        }
      },
      changeGameType () {
        this.pub = !this.pub
      }
    },
    computed: {
      gameTypeIcon () {
        return this.pub ? 'unlock' : 'lock'
      },
      gameTypeReadable () {
         return this.pub ? this.$t('publicGame') : this.$t('privateGame')
      }
    }
  }
</script>

<style>
</style>
