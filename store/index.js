import { createStore } from 'vuex';

export default createStore({
  state() {
    return {
      username: '',
	  server: '',
	  warehouse: '',
	  fullWarehouse: '',
	  sessionId: '',
	  AllLocation: [],
	  AllBox: [],
	  AllWarehouse: []
    };
  },
  mutations: {
    setUserName(state, username) {
      state.username = username;
    },
	setServer(state, server) {
		state.server = server;
	},
	setWarehouse(state, warehouse) {
		state.warehouse = warehouse;
	},
	setFullWarehouse(state, fullWarehouse) {
		state.fullWarehouse = fullWarehouse;
	},
	setSessionId(state, sessionId) {
		state.sessionId = sessionId;
	},
	setAllLocation(state, AllLocation) {
		state.AllLocation = AllLocation;
	},
	setAllBox(state, AllBox) {
		state.AllBox = AllBox;
	},
	setAllWarehouse(state, AllWarehouse) {
		state.AllWarehouse = AllWarehouse;
	},
    clear(state) {
      state.username = '';
	  state.server = '';
	  state.warehouse = '';
	  state.fullWarehouse = '';
	  state.sessionId = '';
	  state.AllLocation = [];
	  state.AllBox = [];
	  state.AllWarehouse = [];
    }
  },
  actions: {
    login({ commit }, { username, warehouse, fullWarehouse, sessionId, wmsCode, server }) {
      commit('setUserName', username);
	  commit('setServer', server);
	  commit('setWarehouse', warehouse);
	  commit('setFullWarehouse', fullWarehouse);
	  commit('setSessionId', sessionId);
    },
    logout({ commit }) {
      commit('clear');
    },
	commitAllLocation({ commit }, { AllLocation }) {
		commit('setAllLocation', AllLocation);
	},
	commitAllBox({ commit }, { AllBox }) {
		commit('setAllBox', AllBox);
	},
	commitAllWarehouse({ commit }, { AllWarehouse }) {
		commit('setAllWarehouse', AllWarehouse);
	},
  },
  getters: {
    getUsername: state => state.username,
	getServer: state => state.server,
	getWarehouse: state => state.warehouse,
	getFullWarehouse: state => state.fullWarehouse,
	getSessionId: state => state.sessionId,
	getAllLocation: state => state.AllLocation,
	getAllBox: state => state.AllBox,
	getAllWarehouse: state => state.AllWarehouse
  }
});